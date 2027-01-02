package speech

import (
	"context"
	"encoding/binary"
	"errors"
	"math"
	"os"
	"os/exec"
	"runtime"
	"sync/atomic"
	"syscall"
	"testing"
	"unsafe"

	"golang.org/x/sys/windows"
)

// Alternating samples keep the test signal above the RMS floor without DC.
func nativeProbeWAV(active int) []byte {
	wav := NewWAV(20000)
	for i := range active {
		binary.LittleEndian.PutUint16(wav[44+2*i:], uint16(1024-2048*(i%2)))
	}
	return wav
}

func TestNativeLanguageGuard(t *testing.T) {
	var w nativeWhisper // No native entry point may be reached.
	var cancelled atomic.Bool
	stuck := NewWAV(20000)
	for i := 44; i < len(stuck); i += 2 {
		binary.LittleEndian.PutUint16(stuck[i:], 3000)
	}
	short := NewWAV(15999)
	copy(short[44:], nativeProbeWAV(16000)[44:])
	for _, wav := range [][]byte{stuck, short, NewWAV(20000), nativeProbeWAV(9600)} {
		if got, err := w.detectLanguage(job{WAV: wav, Language: "auto"}, &cancelled); err != nil || got != "" {
			t.Fatalf("insufficient speech gave %q, %v", got, err)
		}
	}
	for _, req := range []job{
		{Language: "auto"},
		{WAV: NewWAV((MaxDetectionBytes-44)/2 + 1), Language: "auto"},
		{WAV: nativeProbeWAV(20000), Language: "tr"},
	} {
		if _, err := w.detectLanguage(req, &cancelled); !errors.Is(err, ErrInvalid) {
			t.Fatalf("invalid probe: %v", err)
		}
	}
	cancelled.Store(true)
	if _, err := w.detectLanguage(job{WAV: nativeProbeWAV(20000), Language: "auto"}, &cancelled); !errors.Is(err, context.Canceled) {
		t.Fatalf("already cancelled: %v", err)
	}
}

func TestNativeLanguageConfidence(t *testing.T) {
	var cancelled atomic.Bool
	req := job{WAV: nativeProbeWAV(10400), Language: "auto"} // 650 ms above threshold
	threads := int32(whisperThreads(runtime.GOMAXPROCS(0)))
	for _, tc := range []struct {
		code        string
		probability float32
		want        string
	}{
		{"tr", 0.85, "tr"},
		{"tr", 0.849, ""},
		{"tr", float32(math.NaN()), ""},
		{"tr", 1.1, ""},
		{"TR", 1, ""},
		{"auto", 1, ""},
		{"zz", 1, ""},
	} {
		freed, converted := false, false
		w := nativeWhisper{
			model: 7, state: 1, previousCtx: 384,
			freeState: func(state uintptr) { freed = state == 1 },
			initState: func(model uintptr) uintptr { return 2 },
			pcmToMel: func(model, state uintptr, pcm *float32, count, n int32) int32 {
				if !freed || state != 2 || model != 7 || n != threads || count != 20000 || *pcm != 1.0/32 {
					t.Fatal("mel conversion used the wrong state, sample format or thread count")
				}
				converted = true
				return 0
			},
			maxLanguageID: func() int32 { return 3 },
			detect: func(model, state uintptr, offset, n int32, probs *float32) int32 {
				if !converted || model != 7 || state != 2 || offset != 0 || n != threads {
					t.Fatal("language detection did not use the converted audio at offset zero")
				}
				unsafe.Slice(probs, 4)[3] = tc.probability
				return 3
			},
			languageCode: func(id int32) string { return tc.code },
			languageID: func(code string) int32 {
				if code == "zz" {
					return -1
				}
				return 3
			},
		}
		if got, err := w.detectLanguage(req, &cancelled); err != nil || got != tc.want {
			t.Fatalf("%q at %v: got %q, %v, want %q", tc.code, tc.probability, got, err, tc.want)
		}
	}
}

func TestNativeLanguageCancelDuringDetection(t *testing.T) {
	var cancelled atomic.Bool
	w := nativeWhisper{
		state:         1,
		pcmToMel:      func(uintptr, uintptr, *float32, int32, int32) int32 { return 0 },
		maxLanguageID: func() int32 { return 0 },
		detect: func(_, _ uintptr, _, _ int32, probs *float32) int32 {
			*probs = 1
			cancelled.Store(true)
			return 0
		},
	}
	if got, err := w.detectLanguage(job{WAV: nativeProbeWAV(20000), Language: "auto"}, &cancelled); !errors.Is(err, context.Canceled) || got != "" {
		t.Fatalf("cancelled detection returned %q, %v", got, err)
	}
}

func TestNativeWhisperParamsLayout(t *testing.T) {
	// b5907 whisper_full_params, Microsoft x64 layout.
	var p nativeFullParams
	if unsafe.Sizeof(p) != 304 || unsafe.Offsetof(p.threads) != 4 ||
		unsafe.Offsetof(p.noContext) != 21 || unsafe.Offsetof(p.noTimestamps) != 22 ||
		unsafe.Offsetof(p.printProgress) != 25 || unsafe.Offsetof(p.printTimestamps) != 27 ||
		unsafe.Offsetof(p.audioCtx) != 56 || unsafe.Offsetof(p.language) != 104 ||
		unsafe.Offsetof(p.bestOf) != 144 || unsafe.Offsetof(p.beamSize) != 148 ||
		unsafe.Offsetof(p.abort) != 208 || unsafe.Offsetof(p.abortData) != 216 {
		t.Fatal("whisper_full_params does not match the pinned DLL")
	}
}

func TestNativeWhisperScratchAndRetry(t *testing.T) {
	var cancelled atomic.Bool
	steps := []struct {
		state    uintptr
		language string
		audioCtx int32
		text     string
	}{
		{1, "tr", 384, "merhaba"},
		{2, "auto", 384, "..."}, // auto-detect requires fresh full context
		{3, "auto", 0, "hello"}, // retry a punctuation-only short decode
		{3, "en", 384, ""},      // cancellation invalidates the reusable state
		{4, "tr", 384, "merhaba"},
	}
	i, allocated, freed := 0, uintptr(1), uintptr(0)
	w := nativeWhisper{
		model: 42, state: 1,
		initState: func(model uintptr) uintptr {
			if model != 42 {
				t.Fatal("model replaced during a scratch reset")
			}
			allocated++
			return allocated
		},
		freeState:  func(state uintptr) { freed++ },
		languageID: func(language string) int32 { return 0 },
		defaults:   func(strategy int32) *nativeFullParams { return &nativeFullParams{bestOf: 5} },
		freeParams: func(p *nativeFullParams) {},
		count:      func(state uintptr) int32 { return 1 },
		segment:    func(state uintptr, n int32) string { return steps[i-1].text },
		full: func(model, state uintptr, p *nativeFullParams, pcm *float32, n int32) int32 {
			s := steps[i]
			i++
			if model != 42 || state != s.state || p.audioCtx != s.audioCtx || windows.BytePtrToString(p.language) != s.language {
				t.Fatalf("wrong model, scratch, window or language on pass %d", i)
			}
			if n != 1600 || p.threads != int32(whisperThreads(runtime.GOMAXPROCS(0))) ||
				p.noContext != 1 || p.noTimestamps != 1 || p.strategy != 1 || p.beamSize != 5 || p.bestOf != 5 ||
				p.abortData != &cancelled || p.abort != nativeAbort() {
				t.Fatalf("incorrect decoding parameters on pass %d", i)
			}
			if s.text == "" {
				cancelled.Store(true)
				return -3
			}
			return 0
		},
	}
	for _, step := range steps {
		if step.text == "..." {
			continue
		}
		cancelled.Store(false)
		got, err := w.transcribe(job{WAV: NewWAV(1600), Language: step.language}, &cancelled)
		var wantErr error
		if step.text == "" {
			wantErr = context.Canceled
		}
		if got != step.text || !errors.Is(err, wantErr) {
			t.Fatalf("got %q, %v for %q", got, err, step.language)
		}
	}
	if i != len(steps) || freed != allocated-1 {
		t.Fatal("wrong number of decodes or leaked scratch state")
	}
}

// Opt in with a WAV that starts with 1.25 seconds of unambiguous speech.
// Exercise the real manager, child protocol and native backend together.
func TestNativeLanguageRealSpeech(t *testing.T) {
	sample, want := os.Getenv("TEST_NATIVE_WHISPER_WAV"), os.Getenv("TEST_NATIVE_WHISPER_LANGUAGE")
	if sample == "" || want == "" {
		t.Skip("requires installed Whisper, TEST_NATIVE_WHISPER_WAV and TEST_NATIVE_WHISPER_LANGUAGE")
	}
	wav, err := os.ReadFile(sample)
	if err != nil {
		t.Fatal(err)
	}
	prefix := NewWAV(20000)
	if !ValidWAV(wav) || len(wav) < len(prefix) {
		t.Fatal("language probe requires 1.25 seconds of speech")
	}
	copy(prefix[44:], wav[44:])
	t.Setenv("WBC_TEST_WORKER", "native")
	m := New(t.Context(), func() {})
	defer m.CloseIdleWorker()
	r := Recording{Origin: "moz-extension://test", ID: "speech", Detect: true}
	if got, err := m.TranscribeRecording(t.Context(), prefix, "auto", r); err != nil || got != "" ||
		m.detected == nil || m.detected.code != want || m.worker == nil {
		t.Fatalf("expected a private language result for %q: %v", want, err)
	}
	child := m.worker
	r.Detect = false
	for _, preview := range []bool{true, false} {
		r.Preview = preview
		got, err := m.TranscribeRecording(t.Context(), wav, "auto", r)
		if err != nil || got == "" || m.worker != child || (m.detected != nil) != preview {
			t.Fatalf("wrong language lifetime or worker reuse (preview=%t): %v", preview, err)
		}
	}
}

// Opt in with an installed model and a mono 16 kHz PCM16 WAV. Restrict
// DLL search paths only in a child, just as the production worker does.
func TestNativeWhisperRealSpeech(t *testing.T) {
	sample := os.Getenv("TEST_NATIVE_WHISPER_WAV")
	if sample == "" {
		t.Skip("requires installed Whisper and TEST_NATIVE_WHISPER_WAV")
	}
	if os.Getenv("WBC_TEST_NATIVE_CHILD") != "1" {
		cmd := exec.CommandContext(t.Context(), os.Args[0], "-test.run=^TestNativeWhisperRealSpeech$", "-test.v")
		cmd.Env = append(os.Environ(), "WBC_TEST_NATIVE_CHILD=1", "GGML_BACKEND_PATH=")
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("native worker: %v\n%s", err, out)
		}
		return
	}
	wav, err := os.ReadFile(sample)
	if err != nil {
		t.Fatal(err)
	}
	req := job{WAV: wav, Language: "auto"}
	w, err := loadNativeWhisper(false)
	if err != nil {
		t.Fatal(err)
	}
	defer w.close()
	model, full := w.model, w.full
	var cancelled atomic.Bool
	var aborted bool
	w.full = func(model, state uintptr, p *nativeFullParams, pcm *float32, n int32) int32 {
		// Cancel after the Go preflight checks so the native code must poll.
		cancelled.Store(true)
		result := full(model, state, p, pcm, n)
		aborted = result != 0
		return result
	}
	if _, err := w.transcribe(req, &cancelled); !errors.Is(err, context.Canceled) || !aborted {
		t.Fatalf("native cancellation: %v, aborted=%v", err, aborted)
	}
	w.full = full
	cancelled.Store(false)
	got, err := w.transcribe(req, &cancelled)
	if err != nil || got == "" || w.model != model {
		t.Fatalf("resident model was not usable after cancellation: %v", err)
	}
	want, err := runCLI(t.Context(), wav, req.Language, "", req.audioContext())
	if err != nil || got != want {
		t.Fatalf("native output differs from CLI: %v", err)
	}
}

func TestNativeWhisperAbortCallback(t *testing.T) {
	for _, stop := range []bool{false, true, false} {
		var cancelled atomic.Bool
		cancelled.Store(stop)
		got, _, _ := syscall.SyscallN(nativeAbort(), uintptr(unsafe.Pointer(&cancelled)))
		runtime.KeepAlive(&cancelled)
		if (got != 0) != stop {
			t.Fatalf("abort callback returned %d for cancelled=%v", got, stop)
		}
	}
}
