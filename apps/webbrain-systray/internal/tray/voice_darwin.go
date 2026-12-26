package tray

import (
	"context"
	"encoding/binary"
	"errors"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unsafe"

	"github.com/ebitengine/purego"
	"github.com/ebitengine/purego/objc"
)

// The only persistent Carbon shortcut is push-to-talk. Escape is scoped to
// one command. Neither requires event taps or keyboard monitoring. When a
// supported WebBrain extension browser is frontmost, Companion yields
// Control+Shift+Space so the same shortcut triggers the browser overlay mic.
var browserVoiceShortcutBundles = map[string]bool{
	"com.google.chrome":                   true,
	"com.google.chrome.beta":              true,
	"com.google.chrome.dev":               true,
	"com.google.chrome.canary":            true,
	"org.chromium.chromium":               true,
	"com.brave.browser":                   true,
	"com.brave.browser.beta":              true,
	"com.brave.browser.nightly":           true,
	"company.thebrowser.browser":          true,
	"company.thebrowser.dia":              true,
	"com.microsoft.edgemac":               true,
	"com.microsoft.edgemac.beta":          true,
	"com.microsoft.edgemac.dev":           true,
	"com.microsoft.edgemac.canary":        true,
	"com.vivaldi.vivaldi":                 true,
	"com.operasoftware.opera":             true,
	"com.operasoftware.operagx":           true,
	"org.mozilla.firefox":                 true,
	"org.mozilla.firefoxdeveloperedition": true,
	"org.mozilla.nightly":                 true,
	"app.zen-browser.zen":                 true,
	"one.webbrain.murshid":                true,
	"net.imput.helium":                    true,
}

func shouldYieldVoiceShortcutToBrowser(bundleID string) bool {
	return browserVoiceShortcutBundles[strings.ToLower(strings.TrimSpace(bundleID))]
}
const (
	hotKeyID     = uint64(1<<32 | 0x57424356) // EventHotKeyID { 'WBCV', 1 } on little endian
	controlKey   = 1 << 12
	shiftKey     = 1 << 9
	hotKeyDown   = 5
	hotKeyUp     = 6
	keyClass     = 0x6b657962 // 'keyb'
	maxRecording = 60 * time.Second
)

var (
	errMic     = errors.New("allow microphone access in System Settings → Privacy & Security")
	errOpen    = errors.New("could not open the microphone")
	errKey     = errors.New("Control Shift Space is unavailable")
	errTimeout = errors.New("recording cancelled at 60 seconds")
)

type eventType struct{ Class, Kind uint32 }

// AudioStreamBasicDescription, AudioQueueBuffer prefix (AudioToolbox.h).
type pcmFormat struct {
	rate                                                                       float64
	id, flags, bytesPacket, framesPacket, bytesFrame, channels, bits, reserved uint32
}
type audioBuffer struct {
	capacity uint32
	data     *byte
	size     uint32
}

type nativeVoice struct {
	target                     func() uintptr
	install                    func(uintptr, uintptr, uint32, *eventType, uintptr, *uintptr) int32
	remove                     func(uintptr) int32
	register                   func(uint32, uint32, uint64, uintptr, uint32, *uintptr) int32
	unregister                 func(uintptr) int32
	eventKind                  func(uintptr) uint32
	parameter                  func(uintptr, uint32, uint32, uintptr, uintptr, uintptr, *uint64) int32
	input                      func(*pcmFormat, uintptr, uintptr, uintptr, uintptr, uint32, *uintptr) int32
	allocate                   func(uintptr, uint32, **audioBuffer) int32
	enqueue                    func(uintptr, *audioBuffer, uint32, uintptr) int32
	start                      func(uintptr, uintptr) int32
	dispose                    func(uintptr, bool) int32
	keyCallback, audioCallback uintptr
}

var loadVoice = sync.OnceValues(func() (*nativeVoice, error) {
	system := func(name string) (uintptr, error) {
		return purego.Dlopen("/System/Library/Frameworks/"+name+".framework/"+name, purego.RTLD_NOW|purego.RTLD_GLOBAL)
	}
	carbon, err := system("Carbon")
	if err != nil {
		return nil, err
	}
	audio, err := system("AudioToolbox")
	if err != nil {
		return nil, err
	}
	if _, err = system("AVFoundation"); err != nil {
		return nil, err
	}
	n := new(nativeVoice)
	purego.RegisterLibFunc(&n.target, carbon, "GetApplicationEventTarget")
	purego.RegisterLibFunc(&n.install, carbon, "InstallEventHandler")
	purego.RegisterLibFunc(&n.remove, carbon, "RemoveEventHandler")
	purego.RegisterLibFunc(&n.register, carbon, "RegisterEventHotKey")
	purego.RegisterLibFunc(&n.unregister, carbon, "UnregisterEventHotKey")
	purego.RegisterLibFunc(&n.eventKind, carbon, "GetEventKind")
	purego.RegisterLibFunc(&n.parameter, carbon, "GetEventParameter")
	purego.RegisterLibFunc(&n.input, audio, "AudioQueueNewInput")
	purego.RegisterLibFunc(&n.allocate, audio, "AudioQueueAllocateBuffer")
	purego.RegisterLibFunc(&n.enqueue, audio, "AudioQueueEnqueueBuffer")
	purego.RegisterLibFunc(&n.start, audio, "AudioQueueStart")
	purego.RegisterLibFunc(&n.dispose, audio, "AudioQueueDispose")
	n.keyCallback = purego.NewCallback(handleHotKey)
	n.audioCallback = purego.NewCallback(collectAudio)
	return n, nil
})

type shortcut struct {
	*nativeVoice
	ctx          context.Context
	ready        func(error)
	begin        func() bool
	finish       func([]byte, error)
	interrupt    func()
	handler, key uintptr
	held         bool
	yielded      bool
	pendingYield bool
	workspaceObs objc.ID
	escapeID     uint64
	escapeKeys   []uintptr
	clip         *recording
}

var (
	current            *shortcut // main thread only
	voiceObserverOnce  sync.Once
	voiceObserverClass objc.Class
)
var commandSerial atomic.Uint32
var audioInput atomic.Pointer[recording]

type recording struct {
	native *nativeVoice
	queue  uintptr
	timer  *time.Timer
	peak   atomic.Uint32
	mu     sync.Mutex
	pcm    []byte
	failed bool
}

// PushToTalk starts from a tray click or authenticated panel gesture. The system prompt
// must run in the signed Companion bundle with NSMicrophoneUsageDescription.
// After a successful capture the caller must call EndVoiceCommand(ctx) once
// processing and review finish. Until then Escape invokes interrupt.
func PushToTalk(ctx context.Context, ready func(error), begin func() bool, finish func([]byte, error), interrupt func()) {
	s := &shortcut{ctx: ctx, ready: ready, begin: begin, finish: finish, interrupt: interrupt}
	onMain(func() {
		if ctx.Err() != nil {
			return
		}
		if current != nil {
			current.close()
		}
		current = s
		context.AfterFunc(ctx, func() {
			onMain(func() {
				if current == s {
					s.close()
				}
			})
		})
		bundle := cls("NSBundle").Send(sel("mainBundle"))
		if bundle.Send(sel("objectForInfoDictionaryKey:"), nsString("NSMicrophoneUsageDescription")) == 0 {
			ready(errors.New("install the packaged Companion app for global voice commands"))
			return
		}
		n, err := loadVoice()
		if err != nil {
			ready(err)
			return
		}
		s.nativeVoice = n
		device := cls("AVCaptureDevice")
		audio := nsString("soun")
		switch device.Send(sel("authorizationStatusForMediaType:"), audio) {
		case 3:
			s.registerShortcut()
		case 0:
			cb := objc.NewBlock(func(b objc.Block, granted bool) {
				defer b.Release()
				onMain(func() {
					if current != s || ctx.Err() != nil {
						return
					}
					if !granted {
						ready(errMic)
						return
					}
					s.registerShortcut()
				})
			})
			device.Send(sel("requestAccessForMediaType:completionHandler:"), audio, cb)
		default:
			ready(errMic)
		}
	})
}

func frontmostBundleID() string {
	ws := cls("NSWorkspace")
	if ws == 0 {
		return ""
	}
	front := ws.Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	if front == 0 {
		return ""
	}
	bid := front.Send(sel("bundleIdentifier"))
	if bid == 0 {
		return ""
	}
	return goString(objc.Send[*byte](bid, sel("UTF8String")))
}

func voiceAppActivated(_ objc.ID, _ objc.SEL, _ objc.ID) {
	if s := current; s != nil && s.ctx.Err() == nil {
		s.syncBrowserYield(frontmostBundleID())
	}
}

func (s *shortcut) startWorkspaceObserver() {
	ws := cls("NSWorkspace")
	if ws == 0 {
		return
	}
	voiceObserverOnce.Do(func() {
		c, err := objc.RegisterClass("WBCompanionVoiceWorkspaceObserver", objc.GetClass("NSObject"), nil, nil, []objc.MethodDef{
			{Cmd: sel("activeAppChanged:"), Fn: voiceAppActivated},
		})
		if err == nil {
			voiceObserverClass = c
		}
	})
	if voiceObserverClass == 0 {
		return
	}
	obs := objc.ID(voiceObserverClass).Send(sel("alloc")).Send(sel("init"))
	if obs == 0 {
		return
	}
	center := ws.Send(sel("sharedWorkspace")).Send(sel("notificationCenter"))
	center.Send(
		sel("addObserver:selector:name:object:"),
		obs,
		sel("activeAppChanged:"),
		nsString("NSWorkspaceDidActivateApplicationNotification"),
		objc.ID(0),
	)
	s.workspaceObs = obs
}

func (s *shortcut) stopWorkspaceObserver() {
	if s.workspaceObs == 0 {
		return
	}
	if ws := cls("NSWorkspace"); ws != 0 {
		center := ws.Send(sel("sharedWorkspace")).Send(sel("notificationCenter"))
		center.Send(sel("removeObserver:"), s.workspaceObs)
	}
	s.workspaceObs.Send(sel("release"))
	s.workspaceObs = 0
}

func (s *shortcut) yieldHotKey() {
	if s.key != 0 {
		_ = s.unregister(s.key)
		s.key = 0
	}
	s.yielded = true
}

func (s *shortcut) reclaimHotKey() {
	s.pendingYield = false
	if !s.yielded && s.key != 0 {
		return
	}
	if s.handler == 0 {
		return
	}
	if s.register(49, controlKey|shiftKey, hotKeyID, s.target(), 0, &s.key) == 0 {
		s.yielded = false
	}
}

func (s *shortcut) syncBrowserYield(bundleID string) {
	if shouldYieldVoiceShortcutToBrowser(bundleID) {
		if s.clip != nil || s.escapeID != 0 {
			s.pendingYield = true
			return
		}
		s.yieldHotKey()
		return
	}
	s.reclaimHotKey()
}

func (s *shortcut) registerShortcut() {
	events := [2]eventType{{keyClass, hotKeyDown}, {keyClass, hotKeyUp}}
	target := s.target()
	if s.install(target, s.keyCallback, 2, &events[0], 0, &s.handler) != 0 ||
		s.register(49, controlKey|shiftKey, hotKeyID, target, 0, &s.key) != 0 { // Space
		s.close()
		s.ready(errKey)
		return
	}
	s.startWorkspaceObserver()
	s.syncBrowserYield(frontmostBundleID())
	s.ready(nil)
}

// The user may still be holding either or both modifiers from push-to-talk.
// A conflicting key should leave the other combinations and HUD stop usable.
func (s *shortcut) armEscape() {
	s.escapeID = uint64(commandSerial.Add(1))<<32 | 0x57424345 // 'WBCE'
	target := s.target()
	for _, mods := range [...]uint32{0, controlKey, shiftKey, controlKey | shiftKey} {
		var key uintptr
		if s.register(0x35, mods, s.escapeID, target, 0, &key) == 0 {
			s.escapeKeys = append(s.escapeKeys, key)
		}
	}
}

func (s *shortcut) disarmEscape() {
	s.escapeID = 0
	for _, key := range s.escapeKeys {
		_ = s.unregister(key)
	}
	s.escapeKeys = nil
	if s.pendingYield {
		s.pendingYield = false
		s.yieldHotKey()
	}
}

// Ignore delayed HUD actions and worker completions from an older gesture.
func onVoiceCommand(ctx context.Context, fn func(*shortcut)) {
	serial := commandSerial.Load()
	onMain(func() {
		if s := current; s != nil && s.ctx == ctx && s.escapeID != 0 && commandSerial.Load() == serial {
			fn(s)
		}
	})
}

// EndVoiceCommand releases Escape after processing, keeping push-to-talk armed.
func EndVoiceCommand(ctx context.Context) {
	onVoiceCommand(ctx, func(s *shortcut) {
		if s.clip == nil {
			s.disarmEscape()
		}
	})
}

// CancelVoiceCommand has the same effect as Escape in this shortcut session.
func CancelVoiceCommand(ctx context.Context) {
	onVoiceCommand(ctx, (*shortcut).cancelCommand)
}

func (s *shortcut) cancelCommand() {
	if s.clip != nil {
		s.stop(context.Canceled)
		return
	}
	s.disarmEscape()
	s.interrupt()
}

func (s *shortcut) close() {
	current = nil
	s.stopWorkspaceObserver()
	s.pendingYield = false
	s.yielded = false
	if s.clip != nil {
		s.stop(context.Canceled)
	} else {
		s.disarmEscape()
	}
	if s.key != 0 {
		_ = s.unregister(s.key)
		s.key = 0
	}
	if s.handler != 0 {
		_ = s.remove(s.handler)
		s.handler = 0
	}
}

func handleHotKey(_ uintptr, event uintptr, _ uintptr) int32 {
	const eventNotHandled = -9874
	s := current
	var id uint64
	if s == nil || s.ctx.Err() != nil || s.parameter(event, 0x2d2d2d2d, 0x686b6964, 0, 8, 0, &id) != 0 {
		return eventNotHandled
	}
	if id != hotKeyID {
		if id == 0 || id != s.escapeID {
			return eventNotHandled
		}
		if s.eventKind(event) == hotKeyDown {
			s.cancelCommand()
		}
		return 0
	}
	switch s.eventKind(event) {
	case hotKeyDown:
		if !s.held && s.escapeID == 0 && s.begin() {
			s.held = true
			s.armEscape()
			s.record()
		}
	case hotKeyUp:
		s.held = false
		if s.clip != nil {
			s.stop(nil)
		}
	}
	return 0
}

func (s *shortcut) record() {
	format := pcmFormat{rate: 16000, id: 0x6c70636d, flags: 4 | 8, bytesPacket: 2, framesPacket: 1, bytesFrame: 2, channels: 1, bits: 16}
	r := &recording{native: s.nativeVoice, pcm: make([]byte, 0, 60*32000)}
	if s.input(&format, s.audioCallback, 0, 0, 0, 0, &r.queue) != 0 {
		s.disarmEscape()
		s.finish(nil, errOpen)
		return
	}
	s.clip = r
	audioInput.Store(r)
	for range 3 {
		var buf *audioBuffer
		if s.allocate(r.queue, 640, &buf) != 0 || s.enqueue(r.queue, buf, 0, 0) != 0 {
			s.stop(errOpen)
			return
		}
	}
	if s.start(r.queue, 0) != 0 {
		s.stop(errOpen)
		return
	}
	if statusItem != 0 {
		statusItem.Send(sel("button")).Send(sel("setTitle:"), nsString(" ●"))
	}
	r.timer = time.AfterFunc(maxRecording, func() {
		onMain(func() {
			if s.clip == r {
				s.stop(errTimeout)
			}
		})
	})
}

// VoiceLevel reports the latest 20 ms peak amplitude in [0, 1], or zero
// outside recording. The HUD never needs access to the PCM buffer.
func VoiceLevel() float64 {
	if r := audioInput.Load(); r != nil {
		return float64(r.peak.Load()) / 32768
	}
	return 0
}

// Called on an AudioQueue thread. Audio stays in RAM, bounded even when
// macOS does not deliver key-up (sleep, switching users or changing inputs).
func collectAudio(_ uintptr, queue uintptr, buf *audioBuffer, _ uintptr, _ uint32, _ uintptr) {
	r := audioInput.Load()
	if r == nil || queue != r.queue {
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	if buf.size > buf.capacity || buf.size%2 != 0 || buf.data == nil || len(r.pcm)+int(buf.size) > cap(r.pcm) {
		r.failed = true
		return
	}
	frame := unsafe.Slice(buf.data, int(buf.size))
	r.pcm = append(r.pcm, frame...)
	peak := 0
	for i := 0; i < len(frame); i += 2 {
		sample := int(int16(binary.LittleEndian.Uint16(frame[i:])))
		peak = max(peak, sample, -sample)
	}
	r.peak.Store(uint32(peak))
	if audioInput.Load() == r && r.native.enqueue(queue, buf, 0, 0) != 0 {
		r.failed = true
	}
}

func (s *shortcut) stop(err error) {
	r := s.clip
	s.clip = nil
	if r.timer != nil {
		r.timer.Stop()
	}
	audioInput.Store(nil)
	_ = s.dispose(r.queue, true)
	if statusItem != 0 {
		statusItem.Send(sel("button")).Send(sel("setTitle:"), nsString(""))
	}
	r.mu.Lock()
	pcm := r.pcm
	if err == nil && r.failed {
		err = errOpen
	}
	r.mu.Unlock()
	if err != nil {
		s.disarmEscape()
		pcm = nil
	}
	s.finish(pcm, err)
}
