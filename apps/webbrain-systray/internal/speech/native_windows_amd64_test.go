package speech

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"runtime"
	"sync/atomic"
	"syscall"
	"testing"
	"unsafe"

	"golang.org/x/sys/windows"
)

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
