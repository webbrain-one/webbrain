package app

import (
	"context"
	"encoding/binary"
	"errors"
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

// The microphone is only armed for the current process, never by polling,
// by a remote model, by a browser message, or on Companion startup.
type voiceSession struct {
	live *liveSession
	// Guarded by voiceControl.mu. Only the Live worker may wait briefly
	// between two consecutive one-shot extension polls.
	nextPoll  chan struct{}
	pollUntil time.Time
	review    *voiceReceiver // Live Ask/Act awaiting the paired panel's receipt
	ctx       context.Context
	stop      context.CancelFunc
}

type voiceControl struct {
	setup    sync.Mutex // serialize engine changes, installs, removals and shortcut activation
	mu       sync.Mutex
	active   *voiceSession
	phase    string
	failure  string
	receiver *voiceReceiver
	nonces   map[string]struct{}
}

const windowsDictation = runtime.GOOS == "windows" && (runtime.GOARCH == "amd64" || runtime.GOARCH == "arm64")

type voiceStatus struct {
	Live          bool   `json:"live,omitempty"`
	DictationOnly bool   `json:"dictation_only,omitempty"`
	Model         string `json:"model"`
	VisionModel   string `json:"vision_model"`
	Available     bool   `json:"available"`
	Enabled       bool   `json:"enabled"`
	Paired        bool   `json:"paired"`
	Phase         string `json:"phase"`
	Error         string `json:"error,omitempty"`
}

func (a *App) voiceStatus() voiceStatus {
	v := &a.voice
	v.mu.Lock()
	defer v.mu.Unlock()
	settings := a.Store.Get()
	return voiceStatus{
		Live:  v.active != nil && v.active.live != nil,
		Model: settings.VoiceModel, VisionModel: settings.VoiceVisionModel,
		Available:     (runtime.GOOS == "darwin" || windowsDictation) && !a.Headless,
		DictationOnly: windowsDictation,
		Enabled:       v.active != nil, Paired: settings.VoiceKey != "",
		Phase: v.phase, Error: v.failure,
	}
}

func (a *App) disableVoice() {
	v := &a.voice
	v.mu.Lock()
	if v.active != nil {
		v.active.stop()
		// Keep the reservation until the audio graph and recognizer exit.
		if v.active.live != nil {
			v.mu.Unlock()
			return
		}
	}
	v.active = nil
	v.phase = ""
	v.failure = ""
	v.mu.Unlock()
	a.changed()
}

func (a *App) enableVoice() error {
	if a.Headless || (runtime.GOOS != "darwin" && !windowsDictation) {
		return errors.New("use the desktop app on macOS or 64-bit Windows")
	}
	v := &a.voice
	v.setup.Lock()
	defer v.setup.Unlock()
	v.mu.Lock()
	if v.active != nil {
		v.mu.Unlock()
		return nil
	}
	engine := a.Store.Get().SpeechEngine
	native := a.Speech.Native(engine)
	if !native.Ready() {
		v.mu.Unlock()
		if a.Speech.Busy() {
			return speech.ErrBusy
		}
		return errors.New("install offline dictation first")
	}
	ctx, cancel := context.WithCancel(a.ctx)
	s := &voiceSession{ctx: ctx, stop: cancel}
	v.active = s
	v.phase = "starting"
	v.failure = ""
	v.mu.Unlock()
	a.changed()
	if windowsDictation {
		go a.startWindowsDictation(s)
		return nil
	}
	// Tray callbacks are serialized on the AppKit main thread. Each press
	// owns a child context so Escape cancels one task, never the shortcut.
	var task context.Context
	var interrupt context.CancelFunc
	var hud *desktop.VoiceHUD
	var target *desktop.DictationTarget
	tray.PushToTalk(ctx, func(err error) {
		if err != nil {
			s.stop()
		} else {
			go native.Prepare(ctx)
		}
		a.voicePhase(s, "ready", err)
	}, func() bool {
		v.mu.Lock()
		if v.active != s || ctx.Err() != nil || v.phase != "ready" {
			v.mu.Unlock()
			return false
		}
		// Refresh the idle timer or reload during speech after idle eviction.
		if engine == settings.Whisper {
			go native.Prepare(ctx)
		}
		v.phase = "recording"
		v.failure = ""
		v.mu.Unlock()
		task, interrupt = context.WithCancel(ctx)
		target = desktop.PinDictationTarget(task)
		hud = desktop.Listen(tray.VoiceLevel, func() { tray.CancelVoiceCommand(ctx) }, func() {
			if a.OpenPanel != nil {
				a.OpenPanel("voice-models")
			}
		})
		a.changed()
		return true
	}, func(pcm []byte, err error) {
		if ctx.Err() != nil || err != nil {
			interrupt()
			target.Close()
			if ctx.Err() != nil {
				err = ctx.Err()
			}
			hud.Finish(err)
			tray.EndVoiceCommand(ctx)
			a.voicePhase(s, "ready", err)
			return
		}
		target.EndRecording()
		a.voicePhase(s, "processing", nil)
		hud.Transcribing(interrupt)
		go func(command context.Context, stop context.CancelFunc, display *desktop.VoiceHUD, pinned *desktop.DictationTarget) {
			defer pinned.Close()
			sent, err := a.runVoice(command, s, pcm, pinned)
			stop()
			if sent {
				display.SentToBrowser()
			} else {
				display.Finish(err)
			}
			tray.EndVoiceCommand(ctx)
			a.voicePhase(s, "ready", err)
		}(task, interrupt, hud, target)
	}, func() {
		if interrupt != nil {
			interrupt()
		}
	})
	return nil
}

func (a *App) voicePhase(s *voiceSession, phase string, err error) {
	v := &a.voice
	v.mu.Lock()
	if v.active == s {
		if s.ctx.Err() != nil {
			if s.live != nil && phase != "" {
				v.mu.Unlock()
				return
			}
			v.active = nil
			phase = ""
		}
		v.phase = phase
		v.failure = ""
		if err != nil && !errors.Is(err, context.Canceled) {
			v.failure = err.Error()
		}
	}
	v.mu.Unlock()
	a.changed()
}

// Require at least 250 ms of audio and 40 ms of non-quiet samples. Avoid
// treating silence, a tap or Whisper's typical silence tags as commands.
func voiceWAV(pcm []byte) []byte {
	if len(pcm) < 8000 || len(pcm) > 32000*60 || len(pcm)%2 != 0 {
		return nil
	}
	loud := 0
	for i := 0; i < len(pcm); i += 2 {
		x := int16(binary.LittleEndian.Uint16(pcm[i:]))
		if x > 220 || x < -220 {
			loud++
		}
	}
	if loud < 640 {
		return nil
	}
	wav := speech.NewWAV(len(pcm) / 2)
	copy(wav[44:], pcm)
	return wav
}

type voiceCommand struct {
	Type string `json:"type"`
	Text string `json:"text"`
}

// The operating system only sees a fixed bundle ID. Dictated text never
// becomes a path, URL, script, command line, or option to /usr/bin/open.
var allowedApps = map[string]string{
	"finder":   "com.apple.finder",
	"safari":   "com.apple.Safari",
	"notes":    "com.apple.Notes",
	"notlar":   "com.apple.Notes",
	"notları":  "com.apple.Notes",
	"mail":     "com.apple.mail",
	"calendar": "com.apple.iCal",
	"takvim":   "com.apple.iCal",
	"takvimi":  "com.apple.iCal",
	"spotify":  "com.spotify.client",
	"chrome":   "com.google.Chrome",
	"firefox":  "org.mozilla.firefox",
	"murshid":  "one.webbrain.murshid",
}

func parseVoice(text string) voiceCommand {
	fields := strings.Fields(text)
	if len(fields) == 0 || len(text) > 4000 {
		return voiceCommand{}
	}
	plain := strings.ToLower(strings.TrimRight(strings.Join(fields, " "), ".!?"))
	switch plain {
	case "next tab", "sonraki sekme", "sonraki sekmeye geç":
		return voiceCommand{Type: "next_tab"}
	case "previous tab", "önceki sekme", "önceki sekmeye geç":
		return voiceCommand{Type: "prev_tab"}
	case "scroll down", "aşağı kaydır":
		return voiceCommand{Type: "scroll_down"}
	case "scroll up", "yukarı kaydır":
		return voiceCommand{Type: "scroll_up"}
	}
	var app string
	switch {
	case strings.HasPrefix(plain, "open "):
		app = strings.TrimPrefix(plain, "open ")
	case strings.HasSuffix(plain, " aç"):
		app = strings.ReplaceAll(strings.TrimSuffix(plain, " aç"), "’", "'")
		for _, suffix := range []string{"'ı", "'i", "'u", "'ü", "'yı", "'yi", "'yu", "'yü"} {
			app = strings.TrimSuffix(app, suffix)
		}
	}
	if id := allowedApps[app]; id != "" {
		return voiceCommand{Type: "open", Text: id}
	}
	if len(fields) < 2 {
		return voiceCommand{}
	}
	arg := strings.Join(fields[1:], " ")
	if strings.HasPrefix(arg, "/") {
		return voiceCommand{}
	}
	// Whisper can put a full stop after a spoken prefix. Accept one only
	// for reviewed tasks, leaving shortcuts and the task text untouched.
	prefix, hasPeriod := strings.CutSuffix(fields[0], ".")
	if !hasPeriod {
		prefix = strings.TrimRight(prefix, ":,")
	}
	switch strings.ToLower(prefix) {
	case "ask", "sor":
		return voiceCommand{Type: "ask", Text: arg}
	case "act", "yap":
		return voiceCommand{Type: "act", Text: arg}
	case "desktop", "masaüstü":
		return voiceCommand{Type: "desktop", Text: arg}
	}
	return voiceCommand{}
}

func (a *App) runVoice(ctx context.Context, s *voiceSession, pcm []byte, target *desktop.DictationTarget) (sentToBrowser bool, err error) {
	wav := voiceWAV(pcm)
	if wav == nil {
		return false, errors.New("no speech detected")
	}
	prefs := a.Store.Get()
	command, err := a.recognizeVoice(ctx, wav, prefs)
	if err != nil {
		return false, err
	}
	switch command.Type {
	case "dictate":
		return false, desktop.Dictate(ctx, command.Text, target)
	case "ask", "act", "next_tab", "prev_tab", "scroll_up", "scroll_down":
		err = a.sendVoice(ctx, s, command)
		return err == nil, err
	default:
		return false, a.runMacCommand(ctx, command, prefs)
	}
}

func (a *App) recognizeVoice(ctx context.Context, wav []byte, prefs settings.Settings) (voiceCommand, error) {
	// Scope the speculative connection to interpretation. Local shortcuts
	// release it before any browser delivery or desktop review begins.
	ctx, release := desktop.PrepareCompass(ctx, prefs.VoiceModel, prefs.CompassGuid)
	defer release()
	started := time.Now()
	text, err := a.Speech.Native(prefs.SpeechEngine).TranscribeCommand(ctx, wav)
	if err != nil {
		return voiceCommand{}, err
	}
	// A first-use language download may complete after the gesture has
	// expired. Never launch a delayed command or forward stale speech.
	if prefs.SpeechEngine == settings.TinyASR && time.Since(started) >= 10*time.Second {
		return voiceCommand{}, errors.New(i18n.T("dictation_timeout"))
	}
	return resolveSpokenCommand(ctx, text, func(ctx context.Context, transcript string) (string, error) {
		return desktop.Interpret(ctx, a.Proxy.Port(), transcript, prefs.VoiceModel, prefs.CompassGuid)
	})
}

func (a *App) runMacCommand(ctx context.Context, command voiceCommand, prefs settings.Settings) error {
	switch command.Type {
	case "":
		return errors.New("command not recognized. Try “next tab” or “open Finder”. Start a task with “Desktop”, “Ask” or “Act”.")
	case "open":
		if osutil.CommandContext(ctx, "/usr/bin/open", "-b", command.Text).Run() != nil {
			return errors.New("could not open this application")
		}
		return nil
	case "open_app":
		// The native launcher already opened the verified app. Never pass
		// a model-proposed display name to /usr/bin/open or the browser.
		return nil
	case "desktop":
		return desktop.Run(ctx, command.Text, a.Proxy.Port(), prefs.VoiceVisionModel, prefs.CompassGuid)
	default:
		return errors.New("unsupported voice command")
	}
}

// Resolve exact shortcuts and explicitly addressed tasks locally. No substring
// or fuzzy matches: an unmatched utterance goes straight to the interpreter.
func resolveVoice(ctx context.Context, text string, interpret func(context.Context, string) (string, error)) (voiceCommand, error) {
	if err := ctx.Err(); err != nil {
		return voiceCommand{}, err
	}
	if command := parseVoice(text); command.Type != "" {
		return command, nil
	}
	text = strings.TrimSpace(text)
	switch strings.ToUpper(text) {
	case "", "...", "…", "[BLANK_AUDIO]", "[SILENCE]", "(SILENCE)", "[MUSIC]", "(MUSIC)":
		return voiceCommand{}, nil
	}
	kind, err := interpret(ctx, text)
	if err != nil {
		return voiceCommand{}, err
	}
	if err := ctx.Err(); err != nil {
		return voiceCommand{}, err
	}
	switch kind {
	case "next_tab", "prev_tab", "scroll_down", "scroll_up", "open_app":
		return voiceCommand{Type: kind}, nil
	case "ask", "act", "desktop":
		// Keep the user's words intact for the existing review flow.
		return voiceCommand{Type: kind, Text: text}, nil
	default:
		return voiceCommand{}, errors.New("no voice action selected")
	}
}
