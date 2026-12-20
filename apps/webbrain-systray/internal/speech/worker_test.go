package speech

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"testing"
	"time"
)

// The test executable doubles as the child just like the packaged app.
// Exercise real pipes and process lifetime without loading a model or mic.
func TestMain(m *testing.M) {
	if len(os.Args) == 2 && os.Args[1] == "--whisper-worker" {
		if os.Getenv("WBC_TEST_WORKER") == "crash" {
			os.Exit(1)
		}
		in, out := json.NewDecoder(os.Stdin), json.NewEncoder(os.Stdout)
		_ = out.Encode("ready")
		var req job
		for in.Decode(&req) == nil {
			if out.Encode(req.Language) != nil {
				break
			}
		}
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
	w, err := m.takeWorker()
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
	m.Prepare(t.Context())
	if m.worker != nil || m.Busy() || m.Status().HasFiles {
		t.Fatal("warmup must never install a model or open a worker without verified assets")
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
		got, err := m.apple(m.parent, &job{Language: lang})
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
	got, err := m.apple(m.parent, &job{Language: "tr"})
	if err != nil || got != "tr" || m.worker == w || w.cmd.ProcessState == nil {
		t.Fatalf("failed startup should be reaped and replaced: got %q, %v", got, err)
	}
}

func TestPreparedWorkerCancellation(t *testing.T) {
	m, w := preparedWorker(t)
	ctx, cancel := context.WithCancel(m.parent)
	cancel()
	if _, err := m.apple(ctx, &job{Language: "en"}); !errors.Is(err, context.Canceled) {
		t.Fatalf("expected cancellation, got %v", err)
	}
	if got, err := m.apple(m.parent, &job{Language: "tr"}); err != nil || got != "tr" || m.worker != w {
		t.Fatalf("a canceled caller disturbed the shared idle worker: %q, %v", got, err)
	}
}
