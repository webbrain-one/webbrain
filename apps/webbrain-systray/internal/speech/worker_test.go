package speech

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

// The test executable doubles as the child just like the packaged app.
// Exercise real pipes and process lifetime without loading a model or mic.
func TestMain(m *testing.M) {
	if len(os.Args) == 2 && os.Args[1] == "--whisper-worker" {
		if os.Getenv("WBC_TEST_WORKER") == "native" {
			if Worker() != nil {
				os.Exit(1)
			}
			return
		}
		if os.Getenv("WBC_TEST_WORKER") == "crash" ||
			(os.Getenv("WBC_TEST_WORKER") == "fail-cuda" && os.Getenv("WBC_WHISPER_CUDA") == "true") {
			os.Exit(1)
		}
		_ = serveJobs(os.Stdin, os.Stdout, false, func(req job, cancelled *atomic.Bool) (string, error) {
			if req.Language == "wait" || req.Language == "hang" {
				if err := os.WriteFile(os.Getenv("WBC_TEST_STARTED"), []byte("ready"), 0600); err != nil {
					return "", err
				}
				for req.Language == "hang" || !cancelled.Load() {
					time.Sleep(time.Millisecond)
				}
				return "discard this preview", context.Canceled
			}
			return req.Language, nil
		})
		return
	}
	os.Exit(m.Run())
}

func preparedWorker(t *testing.T) (*Manager, *worker) {
	t.Helper()
	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	t.Cleanup(cancel)
	m := New(ctx, func() {})
	m.mu.Lock()
	defer m.mu.Unlock()
	w, err := m.takeWorker(false)
	if err != nil {
		t.Fatal(err)
	}
	m.idleWorker(w)
	t.Cleanup(func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		m.closeWorker()
	})
	return m, w
}

func TestPrepareMissing(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	if m.Prepare(t.Context()) || m.CUDAPreviewReady() || m.worker != nil || m.Busy() || m.Status().HasFiles {
		t.Fatal("warmup must never install a model or open a worker without verified assets")
	}
}

func TestPreviewNeedsConfirmedCUDA(t *testing.T) {
	for _, tc := range []struct {
		greeting                    string
		request, confirmed, invalid bool
	}{
		{"ready:cuda", true, true, false},
		{"ready", true, false, false}, // a worker with too little VRAM selected CPU
		{"ready", false, false, false},
		{"ready:cuda", false, false, true},
		{"unknown", true, false, true},
	} {
		m := New(t.Context(), func() {})
		w := &worker{cuda: tc.request, started: make(chan struct{}), send: json.NewEncoder(io.Discard)}
		m.worker = w
		if m.CUDAPreviewReady() {
			t.Fatal("starting the process must not imply acceleration")
		}
		// Make both replies available together. The greeting and exchange
		// must share a decoder even if it buffered part of the next reply.
		w.read = json.NewDecoder(strings.NewReader(`"` + tc.greeting + `" "transcript"`))
		ready := make(chan bool, 1)
		go func() { ready <- m.waitForCUDA(t.Context(), w) }()
		go w.readGreeting(tc.request)
		got, err := w.exchange(t.Context(), &job{Language: "tr"}, make(chan struct{}))
		if tc.invalid != (err != nil) || (!tc.invalid && got != "transcript") {
			t.Fatalf("greeting %+v consumed or corrupted the reply: %q, %v", tc, got, err)
		}
		if <-ready != tc.confirmed || m.CUDAPreviewReady() != tc.confirmed {
			t.Fatalf("incorrect preview signal for %+v", tc)
		}
		wantGrace := 3 * time.Second
		if tc.confirmed {
			wantGrace = time.Second
		}
		if w.cancelGrace(&job{Language: "auto"}) != wantGrace || w.cancelGrace(&job{Language: "tr"}) != time.Second {
			t.Fatalf("wrong cancellation grace before the first decode for %+v", tc)
		}
	}
}

func TestWarmupCannotAdvertiseAnAbandonedWorker(t *testing.T) {
	parent, shutdown := context.WithCancel(t.Context())
	defer shutdown()
	m := New(parent, func() {})
	w := &worker{cuda: true, started: make(chan struct{}), read: json.NewDecoder(strings.NewReader(`"ready:cuda"`))}
	m.worker = w
	ctx, cancel := context.WithCancel(parent)
	cancel()
	if m.waitForCUDA(ctx, w) {
		t.Fatal("cancelled warmup returned CUDA")
	}
	w.readGreeting(true)
	if !m.CUDAPreviewReady() || m.waitForCUDA(ctx, w) {
		t.Fatal("cancelling prepare must leave the worker available without reporting stale success")
	}
	m.worker = nil
	if m.waitForCUDA(parent, w) || m.CUDAPreviewReady() {
		t.Fatal("reported a worker that has been replaced")
	}
	m.worker = w
	shutdown()
	if m.waitForCUDA(t.Context(), w) || m.CUDAPreviewReady() {
		t.Fatal("reported CUDA after shutdown")
	}
}

func TestLateWorkerCancelCannotAffectNextRecording(t *testing.T) {
	in, send := io.Pipe()
	read, out := io.Pipe()
	defer send.Close()
	defer read.Close()
	done := make(chan error, 1)
	go func() {
		done <- serveJobs(in, out, false, func(req job, stop *atomic.Bool) (string, error) {
			if stop.Load() {
				return "", context.Canceled
			}
			return req.Language, nil
		})
	}()
	writer, reader := json.NewEncoder(send), json.NewDecoder(read)
	want := func(expected string) {
		t.Helper()
		var got string
		if err := reader.Decode(&got); err != nil || got != expected {
			t.Fatalf("worker reply %q, %v, want %q", got, err, expected)
		}
	}
	want("ready")
	if err := writer.Encode(job{Language: "tr"}); err != nil {
		t.Fatal(err)
	}
	want("tr")
	if err := writer.Encode(job{Cancel: true}); err != nil {
		t.Fatal(err)
	}
	if err := writer.Encode(job{Language: "en"}); err != nil {
		t.Fatal(err)
	}
	want("en")
	send.Close()
	if err := <-done; err != nil {
		t.Fatal(err)
	}
}

func TestWorkerStopDuringDecode(t *testing.T) {
	if !windowsWorker {
		t.Skip("Windows worker cancellation protocol")
	}
	for _, mode := range []string{"wait", "hang"} {
		t.Run(mode, func(t *testing.T) {
			started := filepath.Join(t.TempDir(), "started")
			t.Setenv("WBC_TEST_STARTED", started)
			m, w := preparedWorker(t)
			ctx, cancel := context.WithCancel(m.parent)
			defer cancel()
			result := make(chan error, 1)
			go func() {
				_, err := m.runWorker(ctx, &job{Language: mode})
				result <- err
			}()
			for {
				if _, err := os.Stat(started); err == nil {
					break
				}
				select {
				case err := <-result:
					t.Fatalf("worker exited before receiving job: %v", err)
				case <-m.parent.Done():
					t.Fatal("worker never started")
				case <-time.After(5 * time.Millisecond):
				}
			}
			cancel()
			if err := <-result; !errors.Is(err, context.Canceled) {
				t.Fatal("Stop did not discard the preview", err)
			}
			got, err := m.runWorker(m.parent, &job{Language: "tr"})
			if err != nil || got != "tr" || (m.worker == w) != (mode == "wait") {
				t.Fatalf("final got %q, %v, worker reused=%t", got, err, m.worker == w)
			}
		})
	}
}

func TestWorkerCPUSelectionAfterCUDARequest(t *testing.T) {
	if !windowsWorker {
		t.Skip("Windows CUDA runtime")
	}
	// The ordinary test child chooses CPU despite the CUDA launch request,
	// as a native worker does when no GPU has enough free memory.
	t.Setenv("WBC_TEST_WORKER", "")
	m := New(t.Context(), func() {})
	w, err := startWorker(m.parent, true)
	if err != nil {
		t.Fatal(err)
	}
	m.worker = w
	defer m.CloseIdleWorker()
	if m.waitForCUDA(t.Context(), w) || m.CUDAPreviewReady() {
		t.Fatal("reported CUDA for a CPU greeting")
	}
	got, err := m.runWorker(m.parent, &job{Language: "en"})
	if err != nil || got != "en" || m.worker != w || w.cuda || w.retryCUDA.IsZero() || m.CUDAPreviewReady() {
		t.Fatalf("CPU fallback lost the worker or its retry: %q, %v", got, err)
	}
}

func TestWorkerCUDAFailureKeepsCPUWorker(t *testing.T) {
	if !windowsWorker {
		t.Skip("Windows CUDA runtime")
	}
	t.Setenv("WBC_TEST_WORKER", "fail-cuda")
	m := New(t.Context(), func() {})
	var err error
	m.worker, err = startWorker(m.parent, true)
	if err != nil {
		t.Fatal(err)
	}
	defer m.closeWorker()
	old := m.worker
	var cpu *worker
	for _, language := range []string{"tr", "auto"} {
		got, err := m.runWorker(m.parent, &job{Language: language})
		if err != nil || got != language || m.worker == nil || m.worker.cuda || m.CUDAPreviewReady() || old.cmd.ProcessState == nil {
			t.Fatalf("CUDA failure did not fall back to CPU: %q, %v", got, err)
		}
		if m.worker.retryCUDA.IsZero() || (cpu != nil && m.worker != cpu) {
			t.Fatal("CPU fallback must be reusable and allow a later CUDA probe")
		}
		cpu = m.worker
	}
}

func TestWorkerIdleShutdown(t *testing.T) {
	m, w := preparedWorker(t)
	m.running = true
	m.CloseIdleWorker()
	if m.worker != w {
		t.Fatal("cannot reap a child while its pipes are in use")
	}
	m.running = false
	m.CloseIdleWorker()
	if m.worker != nil || w.cmd.ProcessState == nil || w.timer != nil {
		t.Fatal("shutdown leaked the idle child or its timer")
	}
}

func TestWorkerIsReapedBeforeRemovingCUDA(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m, w := preparedWorker(t)
	if err := m.RemoveCUDA(); err != nil || m.worker != nil || w.cmd.ProcessState == nil {
		t.Fatalf("CUDA removal did not reap the idle child: %v", err)
	}
}

func TestPreparedWorkerHandshakeAndIdle(t *testing.T) {
	m, w := preparedWorker(t)
	m.mu.Lock()
	old := w.timer
	m.mu.Unlock()
	if m.Busy() || old == nil {
		t.Fatal("preparation should leave an idle worker")
	}
	for _, lang := range []string{"tr", "auto"} {
		got, err := m.runWorker(m.parent, &job{Language: lang})
		if err != nil || got != lang {
			t.Fatalf("got %q, %v instead of %q", got, err, lang)
		}
		m.mu.Lock()
		reused := m.worker == w && w.ready && w.timer != nil && w.timer != old
		old = w.timer
		m.mu.Unlock()
		if !reused {
			t.Fatal("worker must handshake once and replace each stale idle timer")
		}
	}
}

func TestPreparedWorkerCrash(t *testing.T) {
	t.Setenv("WBC_TEST_WORKER", "crash")
	m, w := preparedWorker(t)
	t.Setenv("WBC_TEST_WORKER", "")
	got, err := m.runWorker(m.parent, &job{Language: "tr"})
	if err != nil || got != "tr" || m.worker == w || w.cmd.ProcessState == nil {
		t.Fatalf("failed startup should be reaped and replaced: got %q, %v", got, err)
	}
}

func TestPreparedWorkerCancellation(t *testing.T) {
	m, w := preparedWorker(t)
	ctx, cancel := context.WithCancel(m.parent)
	cancel()
	if _, err := m.runWorker(ctx, &job{Language: "en"}); !errors.Is(err, context.Canceled) {
		t.Fatalf("expected cancellation, got %v", err)
	}
	if got, err := m.runWorker(m.parent, &job{Language: "tr"}); err != nil || got != "tr" || m.worker != w {
		t.Fatalf("a canceled caller disturbed the shared idle worker: %q, %v", got, err)
	}
}
