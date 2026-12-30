package speech

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/tinyasr"
)

type testTiny struct {
	prepare    func(context.Context) error
	transcribe func(context.Context) (string, error)
	removed    bool
}

func (e *testTiny) Prepare(ctx context.Context, report func(download.Progress)) error {
	report(download.Progress{Done: 3, Total: 9})
	return e.prepare(ctx)
}

func (e *testTiny) Transcribe(ctx context.Context, wav []byte, language string, report func(download.Progress)) (string, error) {
	if !ValidWAV(wav) || language != "auto" {
		panic("unexpected native input")
	}
	report(download.Progress{Done: 8, Total: 16})
	return e.transcribe(ctx)
}
func (e *testTiny) HasFiles() bool { return !e.removed }
func (e *testTiny) Remove() error  { e.removed = true; return nil }

func TestNativeOnlyRunsChosenEngine(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	called := 0
	m.tiny = &testTiny{transcribe: func(context.Context) (string, error) {
		called++
		return "Merhaba", nil
	}}
	tiny, whisper := m.Native(settings.TinyASR), m.Native(settings.Whisper)
	if !tiny.Ready() || whisper.Ready() || m.Status().Ready {
		t.Fatal("only native TinyASR can start before Whisper installation")
	}
	wav := NewWAV(4000)
	if _, err := whisper.TranscribeCommand(t.Context(), wav); err != ErrMissing {
		t.Fatalf("missing explicit Whisper: %v", err)
	}
	if _, err := tiny.Transcribe(t.Context(), wav, "en"); err != ErrInvalid {
		t.Fatal("expected automatic language selection")
	}
	if _, err := tiny.TranscribeCommand(t.Context(), []byte("invalid")); err != ErrInvalid {
		t.Fatal("invalid WAV was accepted")
	}
	if _, err := m.Native("other").TranscribeCommand(t.Context(), wav); err != ErrInvalid {
		t.Fatal("accepted unknown engine")
	}
	if called != 0 {
		t.Fatal("unexpected fallback or early download")
	}
	if text, err := tiny.TranscribeCommand(t.Context(), wav); err != nil || text != "Merhaba" || called != 1 {
		t.Fatalf("tiny command: %q %v", text, err)
	}
	if tiny.Timeout(15*time.Second) <= time.Minute || whisper.Timeout(15*time.Second) != 15*time.Second {
		t.Fatal("only TinyASR should allow extra download time")
	}
}

func TestNativeReadinessDuringInstall(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	n := m.Native(settings.TinyASR)
	_, cancel := context.WithCancel(t.Context())
	m.cancel = cancel
	status := m.Status()
	status.Engine = settings.TinyASR
	if n.Ready() || status.NativeReady() {
		t.Fatal("TinyASR must not arm during a Whisper installation")
	}
	// Cancel requests shutdown. Only the installer releases its reservation.
	m.Cancel()
	if n.Ready() {
		t.Fatal("shortcut armed during installer cleanup")
	}
	m.cancel = nil
	if !n.Ready() {
		t.Fatal("TinyASR should become available when installation finishes")
	}
}

func TestTinyExcludesOtherWorkAndCancels(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	entered := make(chan struct{})
	m.tiny = &testTiny{transcribe: func(ctx context.Context) (string, error) {
		close(entered)
		<-ctx.Done()
		return "late", nil
	}}
	n := m.Native(settings.TinyASR)
	wav := NewWAV(4000)
	done := make(chan error, 1)
	go func() {
		text, err := n.Transcribe(t.Context(), wav, "auto")
		if text != "" {
			t.Error("late transcript escaped cancellation")
		}
		done <- err
	}()
	<-entered
	if s := m.Status(); !s.TinyRunning || !s.Running || !m.Busy() || s.Progress.Done != 8 || s.Installing {
		t.Fatalf("bad active state: %+v", s)
	}
	for _, op := range []func() error{m.RemoveTiny, m.Remove, m.Install} {
		if err := op(); err != ErrBusy {
			t.Fatalf("expected busy: %v", err)
		}
	}
	if _, err := m.Transcribe(t.Context(), wav, "auto"); err != ErrBusy {
		t.Fatalf("Whisper during TinyASR: %v", err)
	}
	if _, err := n.TranscribeCommand(t.Context(), wav); err != ErrBusy {
		t.Fatalf("second gesture: %v", err)
	}
	m.CancelTiny()
	if err := <-done; !errors.Is(err, context.Canceled) {
		t.Fatalf("cancel: %v", err)
	}
	if m.Busy() || m.Status().TinyError != "" || m.Status().Progress.Done != 0 {
		t.Fatal("cancel did not clear state")
	}
	if err := m.RemoveTiny(); err != nil || m.Status().TinyFiles {
		t.Fatal("tiny files not removed")
	}
}

func TestTinyPendingSetupAndFailures(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	n := m.Native(settings.TinyASR)
	entered, proceed := make(chan struct{}), make(chan struct{})
	engine := &testTiny{prepare: func(ctx context.Context) error {
		close(entered)
		select {
		case <-proceed:
			return nil
		case <-ctx.Done():
			return ctx.Err()
		}
	}, transcribe: func(context.Context) (string, error) { return "new pack", nil }}
	m.tiny = engine
	go n.Prepare(t.Context())
	<-entered
	if s := m.Status(); !s.TinyRunning || s.Progress.Done != 3 {
		t.Fatalf("missing setup progress: %+v", s)
	}
	wav := NewWAV(4000)
	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Millisecond)
	defer cancel()
	if _, err := n.TranscribeCommand(ctx, wav); err != context.DeadlineExceeded || !m.Busy() {
		t.Fatalf("gesture must wait for setup but remain cancellable: %v", err)
	}
	close(proceed)
	if text, err := n.TranscribeCommand(t.Context(), wav); text != "new pack" || err != nil {
		t.Fatalf("first dictation failed: %q %v", text, err)
	}
	for _, tc := range []struct{ source, want error }{
		{fmt.Errorf("private path: %w", tinyasr.ErrDownload), tinyasr.ErrDownload},
		{tinyasr.ErrLanguage, tinyasr.ErrLanguage},
		{tinyasr.ErrSilence, tinyasr.ErrSilence},
		{errors.New("private path"), errTiny},
	} {
		engine.transcribe = func(context.Context) (string, error) { return "partial", tc.source }
		text, err := n.TranscribeCommand(t.Context(), wav)
		if text != "" || err != tc.want || m.Status().TinyError != tc.want.Error() || !n.Ready() {
			t.Fatalf("failure must be sanitized and retryable: %q %v", text, err)
		}
	}
}

func (e *testTiny) Live(context.Context, string, <-chan []byte, func(), func(tinyasr.LiveText), func(download.Progress)) error {
	return errTiny
}

type liveTinyFixture struct{ testTiny }

func (f *liveTinyFixture) Live(ctx context.Context, _ string, _ <-chan []byte, ready func(), emit func(LiveText), report func(download.Progress)) error {
	report(download.Progress{Done: 4, Total: 10})
	ready()
	emit(LiveText{Text: "test"})
	<-ctx.Done()
	return ctx.Err()
}

func TestLiveTinyReservesSpeechUntilCancelled(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	for _, stop := range []string{"caller", "manager", "parent"} {
		t.Run(stop, func(t *testing.T) {
			parent, shutdown := context.WithCancel(t.Context())
			defer shutdown()
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			m := New(parent, func() {})
			m.tiny = &liveTinyFixture{}
			frames := make(chan []byte)
			ready, done := make(chan struct{}), make(chan error, 1)
			out := make(chan LiveText, 1)
			go func() {
				done <- m.LiveTiny(ctx, "en", frames, func() { close(ready) }, func(e LiveText) { out <- e })
			}()
			<-ready
			if e := <-out; e.Text != "test" || e.Final {
				t.Fatal(e)
			}
			if s := m.Status(); !s.TinyRunning || !s.Running || !m.Busy() || s.Progress.Done != 4 {
				t.Fatal(s)
			}
			wav := NewWAV(4000)
			for _, op := range []func() error{m.Install, m.Remove, m.RemoveTiny,
				func() error { return m.LiveTiny(ctx, "tr", frames, nil, func(LiveText) {}) },
				func() error { _, err := m.Native(settings.TinyASR).TranscribeCommand(ctx, wav); return err },
				func() error { _, err := m.Transcribe(ctx, wav, "auto"); return err },
			} {
				if err := op(); err != ErrBusy {
					t.Fatal("concurrent operation accepted", err)
				}
			}
			switch stop {
			case "caller":
				cancel()
			case "manager":
				m.CancelTiny()
			case "parent":
				shutdown()
			}
			if err := <-done; err != context.Canceled || m.Busy() || m.Status().TinyError != "" {
				t.Fatal(err, m.Status())
			}
		})
	}
}
