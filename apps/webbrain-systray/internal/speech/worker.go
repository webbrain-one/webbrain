package speech

import (
	"context"
	"encoding/json"
	"errors"
	"os/exec"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/osutil"
)

type job struct {
	WAV      []byte
	Language string
	Command  bool
}

type worker struct {
	cmd   *exec.Cmd
	send  *json.Encoder
	read  *json.Decoder
	timer *time.Timer
	ready bool // startup greeting consumed
}

func startWorker(ctx context.Context) (*worker, error) {
	cmd := osutil.CommandContext(ctx, osutil.Executable(), "--whisper-worker")
	in, err := cmd.StdinPipe()
	if err != nil {
		return nil, err
	}
	out, err := cmd.StdoutPipe()
	if err != nil {
		in.Close()
		return nil, err
	}
	if err := cmd.Start(); err != nil {
		return nil, err
	}
	return &worker{cmd: cmd, send: json.NewEncoder(in), read: json.NewDecoder(out)}, nil
}

// closeWorker is called with m.mu held. Wait reaps the process, including
// when the worker has already exited after a cancelled or failed request.
func (m *Manager) closeWorker() {
	if w := m.worker; w != nil {
		if w.timer != nil {
			w.timer.Stop()
		}
		_ = w.cmd.Process.Kill()
		_ = w.cmd.Wait()
		m.worker = nil
	}
}

// Prepare overlaps model loading with push-to-talk on Apple Silicon. This
// is an optional head start; the next transcription owns the pipe handshake.
// Never tie the shared worker to a shortcut that might be disabled while
// another caller (such as browser dictation) is using it.
func (m *Manager) Prepare(ctx context.Context) {
	if !appleSilicon {
		return
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.running || m.cancel != nil || m.failure != "" || ctx.Err() != nil || m.parent.Err() != nil || !ready() {
		return
	}
	if w, err := m.takeWorker(); err == nil {
		m.idleWorker(w)
	}
}

// takeWorker and idleWorker require m.mu. Invalidate the old timer even if
// its callback has already started and is waiting for the lock.
func (m *Manager) takeWorker() (*worker, error) {
	if m.worker == nil {
		w, err := startWorker(m.parent)
		if err != nil {
			return nil, errors.New("could not start the local Whisper worker")
		}
		m.worker = w
	}
	if w := m.worker; w.timer != nil {
		w.timer.Stop()
		w.timer = nil
	}
	return m.worker, nil
}

func (m *Manager) idleWorker(w *worker) {
	var timer *time.Timer
	timer = time.AfterFunc(2*time.Minute, func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		if m.worker == w && w.timer == timer {
			m.closeWorker()
		}
	})
	w.timer = timer
}

// Only the current installation or transcription reads from the worker.
// The "ready" message may already be buffered from Prepare.
func (w *worker) exchange(req *job) (string, error) {
	var text string
	if !w.ready {
		if err := w.read.Decode(&text); err != nil {
			return "", err
		}
		if text != "ready" {
			return "", ErrMissing
		}
	}
	if req != nil {
		if err := w.send.Encode(req); err != nil {
			return "", err
		}
		if err := w.read.Decode(&text); err != nil {
			return "", err
		}
	}
	return strings.TrimSpace(text), nil
}

func (m *Manager) apple(ctx context.Context, req *job) (string, error) {
	for {
		m.mu.Lock()
		if err := ctx.Err(); err != nil {
			m.mu.Unlock()
			return "", err
		}
		prepared := m.worker != nil && !m.worker.ready
		w, err := m.takeWorker()
		m.mu.Unlock()
		if err != nil {
			return "", err
		}

		stop := context.AfterFunc(ctx, func() { _ = w.cmd.Process.Kill() })
		text, err := w.exchange(req)
		m.mu.Lock()
		if stop() && ctx.Err() == nil && err == nil {
			w.ready = true
			m.idleWorker(w)
			m.mu.Unlock()
			return text, nil
		}
		m.closeWorker()
		m.mu.Unlock()
		if err := ctx.Err(); err != nil {
			return "", err
		}
		// If speculative startup failed, fall back once to a normal cold
		// start. This caller owns the manager until apple returns.
		if !prepared {
			return "", errors.New("local Whisper worker failed. Check macOS and available memory")
		}
	}
}
