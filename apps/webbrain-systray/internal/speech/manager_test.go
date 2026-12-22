package speech

import (
	"context"
	"errors"
	"testing"
)

func TestCanonicalWAV(t *testing.T) {
	if !ValidWAV(NewWAV(16000)) {
		t.Fatal("canonical audio refused")
	}
	for _, n := range []int{0, 4, 8, 12, 16, 20, 22, 24, 28, 32, 34, 36, 40} {
		wav := NewWAV(16000)
		wav[n] ^= 1
		if ValidWAV(wav) {
			t.Fatalf("corrupt field %d accepted", n)
		}
	}
	if ValidWAV(nil) || ValidWAV(NewWAV(0)) || ValidWAV(NewWAV(300*16000+1)) {
		t.Fatal("invalid length accepted")
	}
}

func TestNoImplicitInstallation(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	wav := NewWAV(16000)
	for lang, want := range map[string]error{"--help": ErrInvalid, "tr;": ErrInvalid, "en": ErrMissing, "tr": ErrMissing, "": ErrMissing} {
		if _, err := m.Transcribe(context.Background(), wav, lang); !errors.Is(err, want) {
			t.Fatalf("%q: %v", lang, err)
		}
	}
	if s := m.Status(); s.HasFiles || s.Ready || s.Installing {
		t.Fatal("inference installed files")
	}
	m.running = true
	if !errors.Is(m.Install(), ErrBusy) || !errors.Is(m.Remove(), ErrBusy) {
		t.Fatal("concurrent model modification allowed")
	}
}

// Model the point where a preview is decoding. Cancellation signals the
// worker, but it owns the engine until teardown calls endTranscription.
func runningPreview(t *testing.T, parent context.Context) (*Manager, Recording, context.Context) {
	t.Helper()
	m := New(parent, func() {})
	ctx, cancel := context.WithCancel(parent)
	t.Cleanup(cancel)
	rec := Recording{Origin: "chrome-extension://browser", ID: "recording", Preview: true}
	m.running = true
	m.preview = &activePreview{recording: rec, cancel: cancel, done: make(chan struct{})}
	rec.Preview = false
	return m, rec, ctx
}

func TestFinalReservesEngineUntilPreviewExits(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m, final, preview := runningPreview(t, t.Context())
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	started := make(chan error, 1)
	go func() { started <- m.beginTranscription(ctx, cancel, final) }()
	select {
	case <-preview.Done():
	case err := <-started:
		t.Fatalf("final bypassed the preview: %v", err)
	}
	if len(started) != 0 {
		t.Fatal("final must wait for the worker to exit")
	}
	checkExclusive := func() {
		t.Helper()
		if !m.Busy() || !m.Status().Running || !errors.Is(m.Install(), ErrBusy) ||
			!errors.Is(m.Remove(), ErrBusy) || !errors.Is(m.RemoveCUDA(), ErrBusy) {
			t.Fatal("model files were not protected during the handoff")
		}
		wav := NewWAV(1600)
		if _, err := m.TranscribeRecording(t.Context(), wav, "auto", final); !errors.Is(err, ErrBusy) {
			t.Fatalf("duplicate final: %v", err)
		}
		if _, err := m.Transcribe(t.Context(), wav, "tr"); !errors.Is(err, ErrBusy) {
			t.Fatalf("unrelated recording: %v", err)
		}
		if _, err := m.TranscribeCommand(t.Context(), wav); !errors.Is(err, ErrBusy) {
			t.Fatalf("native command: %v", err)
		}
	}
	checkExclusive()
	m.endTranscription() // preview teardown completed
	checkExclusive()
	if err := <-started; err != nil {
		t.Fatal(err)
	}
	m.endTranscription() // final completed
	if m.Busy() || m.Status().Running {
		t.Fatal("final leaked the reservation")
	}
}

func TestOnlyAValidMatchingFinalMayInterrupt(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m, final, preview := runningPreview(t, t.Context())
	wav := NewWAV(1600)
	for _, tc := range []struct {
		recording Recording
		want      error
	}{
		{Recording{}, ErrBusy},
		{Recording{Origin: final.Origin, ID: "other"}, ErrBusy},
		{Recording{Origin: "moz-extension://other", ID: final.ID}, ErrBusy},
		{Recording{Origin: final.Origin, ID: final.ID, Preview: true}, ErrBusy},
		{Recording{Origin: final.Origin}, ErrInvalid},
		{Recording{ID: final.ID}, ErrInvalid},
		{Recording{Preview: true}, ErrInvalid},
	} {
		if _, err := m.TranscribeRecording(t.Context(), wav, "en", tc.recording); !errors.Is(err, tc.want) {
			t.Fatalf("%+v: got %v, want %v", tc.recording, err, tc.want)
		}
	}
	if _, err := m.TranscribeRecording(t.Context(), wav, "--help", final); !errors.Is(err, ErrInvalid) {
		t.Fatalf("invalid language: %v", err)
	}
	if _, err := m.TranscribeRecording(t.Context(), nil, "auto", final); !errors.Is(err, ErrInvalid) {
		t.Fatalf("invalid WAV: %v", err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if _, err := m.TranscribeRecording(ctx, wav, "auto", final); !errors.Is(err, context.Canceled) {
		t.Fatalf("already cancelled: %v", err)
	}
	if preview.Err() != nil || m.preview.reserved {
		t.Fatal("a rejected caller interrupted or claimed the preview")
	}
	m.endTranscription()
}

func TestFinalAbandonedDuringTeardown(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	for _, shutdown := range []bool{false, true} {
		name := "client cancellation"
		if shutdown {
			name = "manager shutdown"
		}
		t.Run(name, func(t *testing.T) {
			parent, stop := context.WithCancel(t.Context())
			defer stop()
			m, final, preview := runningPreview(t, parent)
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			done := make(chan error, 1)
			go func() {
				_, err := m.TranscribeRecording(ctx, NewWAV(1600), "tr", final)
				done <- err
			}()
			select {
			case <-preview.Done():
			case err := <-done:
				t.Fatalf("final bypassed the preview: %v", err)
			}
			if shutdown {
				stop()
			} else {
				cancel()
			}
			if err := <-done; !errors.Is(err, context.Canceled) {
				t.Fatalf("cancelled final: %v", err)
			}
			if !m.Busy() || m.preview.reserved {
				t.Fatal("only the draining preview should still own the engine")
			}
			m.endTranscription()
			if m.Busy() {
				t.Fatal("abandoned final leaked the reservation")
			}
		})
	}
}

func TestFinalCancelledAtHandoff(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	for _, shutdown := range []bool{false, true} {
		parent, stop := context.WithCancel(t.Context())
		defer stop()
		m, final, _ := runningPreview(t, parent)
		ctx, cancel := context.WithCancel(t.Context())
		defer cancel()
		cancelPreview := m.preview.cancel
		m.preview.cancel = func() {
			// Release and cancel synchronously before the final reaches its select.
			cancelPreview()
			m.endTranscription()
			if shutdown {
				stop()
			} else {
				cancel()
			}
		}
		if _, err := m.TranscribeRecording(ctx, NewWAV(1600), "tr", final); !errors.Is(err, context.Canceled) {
			t.Fatalf("cancelled final (shutdown=%v): %v", shutdown, err)
		}
		if m.Busy() {
			t.Fatal("cancelled final leaked the handed-off engine")
		}
	}
}
