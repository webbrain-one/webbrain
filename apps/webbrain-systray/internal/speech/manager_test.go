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

func TestAutoLanguageScope(t *testing.T) {
	detect := Recording{Origin: "moz-extension://one", ID: "first", Detect: true}
	preview := Recording{Origin: detect.Origin, ID: detect.ID, Preview: true}
	final := Recording{Origin: detect.Origin, ID: detect.ID}
	m := New(t.Context(), func() {})
	remember := func() { m.detected = &recordingLanguage{recording: detect, code: "tr"} }
	remember()
	for _, r := range []Recording{preview, preview, final} {
		if got := m.recordingLanguage(r, "auto"); got != "tr" {
			t.Fatalf("%+v lost the detected language: %q", r, got)
		}
	}
	if got := m.recordingLanguage(final, "auto"); got != "auto" {
		t.Fatal("the final did not consume the language")
	}
	for _, other := range []Recording{
		{}, detect, {ID: detect.ID, Origin: "chrome-extension://two", Preview: true},
		{ID: "another", Origin: detect.Origin}, {ID: detect.ID}, {Origin: detect.Origin},
	} {
		remember()
		if got := m.recordingLanguage(other, "auto"); got != "auto" || m.detected != nil {
			t.Fatalf("hint survived a different session: %+v, %q", other, got)
		}
	}
	remember()
	if got := m.recordingLanguage(final, "en"); got != "en" || m.detected != nil {
		t.Fatal("early detection overrode the explicit language")
	}
	remember()
	m.CloseIdleWorker()
	if m.detected != nil {
		t.Fatal("worker shutdown retained an abandoned detection")
	}
}

// Signal when the final starts selecting between the detector and its
// context. This lets the test control completion without relying on sleeps.
type waitingFinal struct {
	context.Context
	waiting chan struct{}
}

func (f *waitingFinal) Done() <-chan struct{} {
	select {
	case f.waiting <- struct{}{}:
	default:
	}
	return f.Context.Done()
}

func TestStopDuringLanguageDetection(t *testing.T) {
	for _, result := range []string{"tr", "auto", "cancel"} {
		t.Run(result, func(t *testing.T) {
			m, final, detect := runningPreview(t, t.Context())
			m.preview.recording.Preview = false
			m.preview.recording.Detect = true
			probe := m.preview.recording
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			done := make(chan error, 1)
			wait := &waitingFinal{ctx, make(chan struct{}, 1)}
			go func() { done <- m.beginTranscription(wait, cancel, final) }()
			select {
			case <-wait.waiting:
			case err := <-done:
				t.Fatalf("final bypassed detection: %v", err)
			}
			if !m.preview.reserved || len(done) != 0 || detect.Err() != nil {
				t.Fatal("Stop must reserve the final and let detection finish")
			}
			for _, other := range []Recording{probe, final, {Origin: "another", ID: final.ID}} {
				if err := m.beginTranscription(ctx, cancel, other); !errors.Is(err, ErrBusy) {
					t.Fatalf("lost the reservation to %+v: %v", other, err)
				}
			}
			if result == "cancel" {
				cancel()
				if err := <-done; !errors.Is(err, context.Canceled) || detect.Err() == nil || m.preview.reserved {
					t.Fatal("abandoned final leaked the detector or its reservation")
				}
			} else {
				if result != "auto" {
					m.detected = &recordingLanguage{recording: probe, code: result}
				}
				m.endTranscription()
				if err := <-done; err != nil || !m.Busy() || m.recordingLanguage(final, "auto") != result {
					t.Fatal("matching final must use the completed result or fall back to Auto", err)
				}
			}
			m.endTranscription()
			if m.Busy() {
				t.Fatal("engine remained busy")
			}
		})
	}
}

func TestDetectorCannotInterruptARecording(t *testing.T) {
	m, final, preview := runningPreview(t, t.Context())
	probe := final
	probe.Detect = true
	for _, tc := range []struct {
		r       Recording
		lang    string
		samples int
	}{
		{Recording{Detect: true}, "auto", 20000},
		{Recording{Origin: final.Origin, ID: final.ID, Detect: true, Preview: true}, "auto", 20000},
		{probe, "en", 20000},
		{probe, "auto", 48001},
	} {
		if _, err := m.TranscribeRecording(t.Context(), NewWAV(tc.samples), tc.lang, tc.r); !errors.Is(err, ErrInvalid) {
			t.Fatalf("accepted invalid detection request %+v: %v", tc, err)
		}
	}
	want := ErrInvalid
	if CanDetectLanguage {
		want = ErrBusy
	}
	if _, err := m.TranscribeRecording(t.Context(), NewWAV(20000), "", probe); !errors.Is(err, want) || preview.Err() != nil {
		t.Fatalf("detector attempted to take over a preview: %v", err)
	}
	m.endTranscription()
}
