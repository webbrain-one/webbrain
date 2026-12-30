package app

import (
	"context"
	"errors"
	"fmt"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode"

	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

const maxLiveJobs = 12

type liveJob struct {
	ID      uint64 `json:"id"`
	Text    string `json:"text"`
	Review  bool   `json:"review"`
	targets []desktop.Point
}

type liveState struct {
	ID       string    `json:"id"`
	Mode     string    `json:"mode"`
	Language string    `json:"language"`
	Paused   bool      `json:"paused"`
	Partial  string    `json:"partial"`
	Heard    string    `json:"heard"`
	Reply    string    `json:"reply"`
	Points   []string  `json:"points"`
	Current  *liveJob  `json:"current,omitempty"`
	Pending  []liveJob `json:"pending"`
	Last     string    `json:"last"`
}

type liveSession struct {
	mu      sync.Mutex
	ctx     context.Context
	state   liveState
	seq     uint64
	points  []desktop.Point
	wake    chan struct{}
	cancel  context.CancelFunc
	show    func(tray.ResultCard) error
	speak   func(string)
	history []desktop.DialogTurn
	// Speech detection holds dispatch during a correction, including the
	// gap between acoustic onset and the first recognizer partial.
	holdUntil       time.Time
	deferredReply   *time.Timer
	miniSpoken      string
	miniInterrupted bool
	miniEarliest    int // first eligible input unit, or -1 until the user speaks again
	recentSpeech    string
	echoUntil       time.Time
}

func newLive(ctx context.Context, id, mode, language string, speak func(string)) *liveSession {
	return &liveSession{ctx: ctx, wake: make(chan struct{}, 1), speak: speak, state: liveState{
		ID: id, Mode: mode, Language: language, Pending: []liveJob{}, Points: []string{},
	}}
}

func (l *liveSession) label(en, tr string) string {
	if l.state.Language == "tr" {
		return tr
	}
	return en
}

func (l *liveSession) snapshot() liveState {
	l.mu.Lock()
	defer l.mu.Unlock()
	s := l.state
	s.Pending = slices.Clone(s.Pending)
	s.Points = slices.Clone(s.Points)
	return s
}

func (l *liveSession) selection(points []desktop.Point) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.points = slices.Clone(points)
	l.state.Points = make([]string, len(points))
	for i, p := range points {
		l.state.Points[i] = p.Label
	}
}

func (l *liveSession) signal() {
	select {
	case l.wake <- struct{}{}:
	default:
	}
}

// Only the serial worker acquires an action. Cancellation never requeues a
// running action, even if the browser or OS might already have received it.
func (l *liveSession) worker(run func(context.Context, liveJob) error) {
	for {
		select {
		case <-l.ctx.Done():
			return
		case <-l.wake:
		}
		l.mu.Lock()
		s := &l.state
		if l.ctx.Err() != nil || s.Paused || len(s.Pending) == 0 || s.Pending[0].Review {
			l.mu.Unlock()
			continue
		}
		if d := time.Until(l.holdUntil); d > 0 {
			l.mu.Unlock()
			select {
			case <-l.ctx.Done():
				return
			case <-l.wake:
			case <-time.After(d):
			}
			l.signal()
			continue
		}
		job := s.Pending[0]
		s.Pending = slices.Delete(s.Pending, 0, 1)
		s.Current = &job
		s.Reply = ""
		s.Last = ""
		ctx, cancel := context.WithCancel(l.ctx)
		l.cancel = cancel
		l.mu.Unlock()

		err := run(ctx, job)
		l.mu.Lock()
		if ctx.Err() == nil {
			if err != nil {
				s.Last = err.Error()
				if len(s.Pending) > 0 {
					s.Paused = true
				}
			} else if s.Last == "" {
				s.Last = l.label("Completed", "Tamamlandı")
			}
		}
		cancel()
		l.cancel = nil
		s.Current = nil
		l.mu.Unlock()
		l.signal()
	}
}

func (l *liveSession) cancelDeferredLocked() {
	if l.deferredReply != nil {
		l.deferredReply.Stop()
		l.deferredReply = nil
	}
}

func (l *liveSession) interruptLocked() {
	l.miniInterrupted = true
	l.miniEarliest = -1
	l.cancelDeferredLocked()
	if l.cancel != nil {
		l.cancel()
		l.state.Last = l.label("Interrupted", "Kesildi")
	}
	l.speak("")
}

func (l *liveSession) onset(unit int) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.ctx.Err() != nil {
		return
	}
	l.miniInterrupted = true
	l.cancelDeferredLocked()
	if time.Now().After(l.holdUntil) {
		l.interruptLocked()
		// Only a fresh local onset can rearm playback. A renewal while
		// the same utterance is in progress must not undo Clear or Pause.
		if !l.state.Paused {
			l.miniEarliest = unit
		}
	}
	l.holdUntil = time.Now().Add(900 * time.Millisecond)
}

func (l *liveSession) speakLocked(text string) {
	if l.ctx.Err() != nil {
		return
	}
	if text != "" {
		if time.Now().After(l.echoUntil) {
			l.recentSpeech = ""
		}
		words := []rune(l.recentSpeech + " " + plainWords(text))
		l.recentSpeech = string(words[max(0, len(words)-1000):])
		l.echoUntil = time.Now().Add(40 * time.Second)
	}
	l.speak(text)
}

func plainWords(text string) string {
	return strings.Join(strings.FieldsFunc(strings.ToLower(text), func(r rune) bool {
		return !unicode.IsLetter(r) && !unicode.IsDigit(r)
	}), " ")
}

func (l *liveSession) enqueueLocked(text string, review bool) bool {
	if l.ctx.Err() != nil || len(l.state.Pending) >= maxLiveJobs || !desktop.ValidLiveText(text) {
		l.state.Last = l.label("Queue full or unsupported text", "Sıra dolu veya metin desteklenmiyor")
		return false
	}
	l.seq++
	l.state.Pending = append(l.state.Pending, liveJob{ID: l.seq, Text: text, Review: review, targets: slices.Clone(l.points)})
	l.signal()
	return true
}

func (l *liveSession) propose(text string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.enqueueLocked(strings.TrimSpace(text), true)
}

// Mini emits cumulative spoken text over one or more audio units. Judge
// the entire reply by its first unit, not by when the server sent a phrase.
func (l *liveSession) miniTurn(unit int) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.cancelDeferredLocked()
	l.miniSpoken = ""
	l.miniInterrupted = l.miniEarliest < 0 || unit < l.miniEarliest || l.state.Paused
}

func (l *liveSession) miniSpeak(text string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.cancelDeferredLocked()
	if text == "" {
		l.miniInterrupted = true
		l.miniEarliest = -1
		l.speak("")
		return
	}
	if l.ctx.Err() != nil || l.state.Paused || l.miniInterrupted || !strings.HasPrefix(text, l.miniSpoken) || !desktop.ValidLiveText(text) {
		return
	}
	say := func() {
		next := strings.TrimSpace(strings.TrimPrefix(text, l.miniSpoken))
		if next != "" {
			l.state.Reply = text
			l.miniSpoken = text
			l.speakLocked(next)
		}
	}
	// A fast server can finish while the local gate still holds dispatch.
	// Defer that turn only until quiet, invalidating it on new speech.
	if delay := time.Until(l.holdUntil); delay > 0 {
		var timer *time.Timer
		timer = time.AfterFunc(delay, func() {
			l.mu.Lock()
			defer l.mu.Unlock()
			if l.deferredReply == timer && l.ctx.Err() == nil {
				l.deferredReply = nil
				say()
			}
		})
		l.deferredReply = timer
		return
	}
	say()
}

type liveControl struct {
	ID     string `json:"id"`
	Action string `json:"action"`
	Job    uint64 `json:"job"`
	Text   string `json:"text"`
}

var errLiveControl = errors.New("that Live Voice item is unavailable")

func (l *liveSession) control(op liveControl) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.controlLocked(op)
}

func (l *liveSession) controlLocked(op liveControl) error {
	if l.ctx.Err() != nil {
		return errLiveControl
	}
	s := &l.state
	switch op.Action {
	case "pause":
		s.Paused = true
		l.interruptLocked()
	case "resume":
		s.Paused = false
	case "stop":
		l.interruptLocked()
		s.Pending = []liveJob{}
		s.Last = l.label("Cleared", "Temizlendi")
	case "drop", "first", "edit", "approve":
		i := slices.IndexFunc(s.Pending, func(j liveJob) bool { return j.ID == op.Job })
		if i < 0 {
			return errLiveControl
		}
		job := s.Pending[i]
		switch op.Action {
		case "drop":
			s.Pending = slices.Delete(s.Pending, i, i+1)
		case "first":
			copy(s.Pending[1:i+1], s.Pending[:i])
			s.Pending[0] = job
		case "edit":
			text := strings.TrimSpace(op.Text)
			if !desktop.ValidLiveText(text) {
				return errLiveControl
			}
			l.seq++
			// A click on the old approval button cannot approve the replacement.
			job.ID, job.Text, job.Review = l.seq, text, true
			s.Pending[i] = job
		case "approve":
			if !job.Review {
				return errLiveControl
			}
			// The queue editor is a foreground window. Give the user time
			// to refocus the original browser or native target before dispatch.
			s.Pending[i].Review = false
			s.Paused = true
			s.Last = l.label("Return to the target and resume", "Hedefe dönüp sürdür")
		}
	default:
		return errLiveControl
	}
	l.signal()
	return nil
}

var voiceEdit = regexp.MustCompile(`(?i)^(?:(drop|remove|sil) ([\p{L}\d]+)|move ([\p{L}\d]+) first|([\p{L}\d]+) öne al|change ([\p{L}\d]+) to (.+)|değiştir ([\p{L}\d]+) (.+))$`)

func queueNumber(word string) int {
	switch strings.ToLower(word) {
	case "one", "bir", "biri":
		return 1
	case "two", "iki", "ikiyi":
		return 2
	case "three", "üç", "üçü":
		return 3
	case "four", "dört":
		return 4
	case "five", "beş":
		return 5
	}
	n, _ := strconv.Atoi(word)
	return n
}

func haltCommand(text string) string {
	switch strings.ToLower(text) {
	case "pause", "pause queue", "duraklat", "bekle":
		return "pause"
	case "cancel", "stop", "stop everything", "clear queue", "dur", "iptal", "iptal et", "sırayı temizle":
		return "stop"
	}
	return ""
}

func (l *liveSession) commandLocked(text string) bool {
	s := &l.state
	switch strings.ToLower(text) {
	case "resume", "resume queue", "continue", "devam", "devam et":
		_ = l.controlLocked(liveControl{Action: "resume"})
		return true
	}
	if m := voiceEdit.FindStringSubmatch(text); m != nil {
		n := queueNumber(m[2] + m[3] + m[4] + m[5] + m[7])
		op := liveControl{Action: "drop"}
		if m[3]+m[4] != "" {
			op.Action = "first"
		}
		if m[5]+m[7] != "" {
			op.Action, op.Text = "edit", m[6]+m[8]
		}
		if n > 0 && n <= len(s.Pending) {
			op.Job = s.Pending[n-1].ID
			if l.controlLocked(op) == nil {
				return true
			}
		}
		s.Last = l.label("Check the queue number", "Sıra numarasını kontrol et")
		return true
	}
	return false
}

func (l *liveSession) hear(event speech.LiveText) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.ctx.Err() != nil {
		return
	}
	s := &l.state
	text := strings.TrimSpace(event.Text)
	if !event.Final {
		s.Partial = ""
		if text != "" {
			if time.Now().After(l.holdUntil) {
				l.interruptLocked()
			}
			l.holdUntil = time.Now().Add(1500 * time.Millisecond)
			if desktop.ValidLiveText(text) {
				s.Partial = text
			}
		}
		return
	}
	s.Partial = ""
	l.holdUntil = time.Time{}
	l.signal()
	if !desktop.ValidLiveText(text) {
		s.Last = l.label("Unsupported speech", "Desteklenmeyen konuşma")
		return
	}
	// An echoed stop or pause can only reduce permissions. Never let the
	// echo window suppress a user's attempt to halt a queued action.
	words := strings.TrimRight(strings.Join(strings.Fields(text), " "), ".!?")
	if action := haltCommand(words); action != "" {
		s.Heard = text
		_ = l.controlLocked(liveControl{Action: action})
		return
	}
	// A second line of defense after hardware echo cancellation. A phrase
	// recently spoken by Companion cannot authorize an action via loopback.
	if time.Now().Before(l.echoUntil) && strings.Contains(" "+l.recentSpeech+" ", " "+plainWords(text)+" ") {
		s.Last = l.label("Possible echo ignored", "Olası yankı yok sayıldı")
		return
	}
	s.Heard = text
	if l.commandLocked(words) {
		return
	}
	if prefix, rest, ok := strings.Cut(words, " "); ok {
		switch strings.ToLower(strings.TrimRight(prefix, ":,")) {
		case "queue", "sırala", "ekle":
			s.Paused = true
			l.enqueueLocked(rest, false)
			return
		}
	}
	l.enqueueLocked(text, false)
}

func (l *liveSession) card() (string, string, bool) {
	s := l.snapshot()
	line := s.Partial
	if line == "" && s.Current != nil {
		line = s.Current.Text
	}
	if line == "" {
		line = s.Reply
	}
	if line == "" {
		line = s.Heard
	}
	if line == "" {
		line = l.label("Listening…", "Dinliyorum…")
	}
	detail := s.Last
	if len(s.Points) > 0 {
		detail = strings.Join(s.Points, " · ")
	}
	if len(s.Pending) > 0 {
		detail = fmt.Sprintf("%d · %s", len(s.Pending), s.Pending[0].Text)
		if s.Pending[0].Review {
			detail = l.label("Review in Queue · ", "Sırada incele · ") + detail
		}
	}
	if s.Paused {
		detail = l.label("Paused · ", "Duraklatıldı · ") + detail
	}
	return line, detail, s.Paused
}
