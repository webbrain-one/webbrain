package speech

import (
	"context"
	"errors"
	"os"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"testing"
)

func TestWhisperBackendEnvironment(t *testing.T) {
	t.Setenv("GGML_BACKEND_PATH", "untrusted")
	t.Setenv("CUDA_VISIBLE_DEVICES", "GPU-a")
	for _, entry := range whisperEnv() {
		if strings.HasPrefix(strings.ToUpper(entry), "GGML_BACKEND_PATH=") {
			t.Fatal("inherited a backend override")
		}
	}
	if runtime.GOOS == "windows" {
		t.Setenv("WBC_HOME", t.TempDir())
		for _, device := range []string{"", "GPU-a"} {
			cmd := command(t.Context(), "tr", device, 384)
			if cmd.Dir == "" || slices.Contains(cmd.Env, "GGML_BACKEND_PATH=untrusted") ||
				!slices.Contains(cmd.Env, "CUDA_VISIBLE_DEVICES=GPU-a") {
				t.Fatal("unsafe CLI fallback environment")
			}
		}
	}
}

func TestWhisperThreads(t *testing.T) {
	for cpus, want := range map[int]int{1: 1, 2: 2, 4: 4, 8: 4, 12: 6, 16: 8, 32: 12, 128: 12} {
		if got := whisperThreads(cpus); got != want {
			t.Errorf("%d logical CPUs: got %d threads, want %d", cpus, got, want)
		}
	}
}

func TestWhisperFallback(t *testing.T) {
	type attempt struct {
		device string
		window int32
	}
	gpu, cpu := attempt{"GPU-1", 384}, attempt{"", 384}
	fullGPU, fullCPU := attempt{"GPU-1", 0}, attempt{"", 0}
	failed := errors.New("inference failed")
	for _, tc := range []struct {
		name    string
		want    []attempt
		replies []string
	}{
		{"CUDA success", []attempt{gpu}, []string{"ok"}},
		{"CPU success", []attempt{cpu}, []string{"ok"}},
		{"CUDA OOM", []attempt{gpu, cpu}, []string{"error", "ok"}},
		{"empty", []attempt{cpu, fullCPU}, []string{"", "ok"}},
		{"loop", []attempt{gpu, fullGPU}, []string{"Aç. Aç.", "ok"}},
		{"full CUDA failure", []attempt{gpu, fullGPU, fullCPU}, []string{"", "error", "ok"}},
		{"CPU window failure", []attempt{gpu, cpu, fullCPU}, []string{"error", "error", "ok"}},
		{"full CPU failure", []attempt{fullCPU}, []string{"error"}},
		{"full CPU silence", []attempt{fullCPU}, []string{""}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var got []attempt
			text, err := decode(t.Context(), tc.want[0].device, tc.want[0].window, func(device string, window int32) (string, error) {
				got = append(got, attempt{device, window})
				if len(got) > len(tc.replies) {
					t.Fatal("unbounded retry")
				}
				reply := tc.replies[len(got)-1]
				if reply == "error" {
					return "", failed
				}
				return reply, nil
			})
			if !slices.Equal(got, tc.want) {
				t.Fatalf("attempts = %v, want %v", got, tc.want)
			}
			last := tc.replies[len(tc.replies)-1]
			if last == "error" {
				if !errors.Is(err, failed) || text != "" {
					t.Fatalf("lost failure: %q %v", text, err)
				}
			} else if err != nil || text != last {
				t.Fatalf("unexpected transcript: %q %v", text, err)
			}
		})
	}
}

func TestWhisperCancelStopsRetries(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	calls := 0
	_, err := decode(ctx, "GPU-1", 384, func(string, int32) (string, error) {
		calls++
		cancel()
		return "", errors.New("process stopped")
	})
	if calls != 1 || !errors.Is(err, context.Canceled) {
		t.Fatalf("canceled after %d attempts: %v", calls, err)
	}
}

func TestWhisperCLIStdio(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	for _, language := range []string{"auto", "tr"} {
		t.Run(language, func(t *testing.T) {
			// Pin the non-dash basename and the absence of file output flags.
			threads := strconv.Itoa(whisperThreads(runtime.GOMAXPROCS(0)))
			want := []string{"-m", modelPath(), "-l", language, "-t", threads, "-np", "-nt", "-of", "stdout", "-f", "-"}
			if got := command(t.Context(), language, "", 0).Args[1:]; !slices.Equal(got, want) {
				t.Fatalf("whisper-cli arguments = %q, want %q", got, want)
			}
		})
	}
}

// Use a local spoken sample and an already installed model. As in
// test/dictation-installed.mjs, TEST_SPEECH_WAV must be mono PCM16 at 16 kHz.
func TestWhisperCLIRealSpeech(t *testing.T) {
	sample := os.Getenv("TEST_SPEECH_WAV")
	if appleSilicon || sample == "" {
		t.Skip("requires whisper-cli and TEST_SPEECH_WAV")
	}
	wav, err := os.ReadFile(sample)
	if err != nil {
		t.Fatal(err)
	}
	if !ValidWAV(wav) {
		t.Fatal("expected mono PCM16 at 16 kHz")
	}
	text, err := runCLI(t.Context(), wav, "auto", "", job{WAV: wav}.audioContext())
	if err != nil {
		t.Fatal(err)
	}
	if strings.TrimSpace(text) == "" {
		t.Fatal("Whisper succeeded but returned no transcript for the speech sample")
	}
	if windowsWorker {
		t.Setenv("WBC_TEST_WORKER", "native")
		m := New(t.Context(), func() {})
		defer m.closeWorker()
		m.Prepare(t.Context())
		started := m.worker
		for i := 0; i < 2; i++ {
			got, err := m.Transcribe(t.Context(), wav, "auto")
			if err != nil || got != text || started == nil || m.worker != started || !started.ready {
				t.Fatalf("worker run %d failed to reuse the model or match the CLI: %v", i, err)
			}
		}
	}
}
