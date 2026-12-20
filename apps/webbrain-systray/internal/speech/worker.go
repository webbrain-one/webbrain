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
}

type worker struct {
	cmd   *exec.Cmd
	send  *json.Encoder
	read  *json.Decoder
	timer *time.Timer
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

// One caller (install or transcription) at a time. A separate, disposable
// process isolates the native framework. Release its GPU memory after idle.
func (m *Manager) apple(ctx context.Context, req *job) (string, error) {
	m.mu.Lock()
	w := m.worker
	if w != nil && w.timer != nil {
		w.timer.Stop()
		w.timer = nil
	}
	fresh := w == nil
	if fresh {
		var err error
		w, err = startWorker(m.parent)
		if err != nil {
			m.mu.Unlock()
			return "", errors.New("could not start the local Whisper worker")
		}
		m.worker = w
	}
	m.mu.Unlock()
	stop := context.AfterFunc(ctx, func() { _ = w.cmd.Process.Kill() })
	var text string
	var err error
	if fresh {
		err = w.read.Decode(&text)
		if err == nil && text != "ready" {
			err = ErrMissing
		}
	}
	if req != nil && err == nil {
		if err = w.send.Encode(req); err == nil {
			err = w.read.Decode(&text)
		}
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if !stop() || ctx.Err() != nil || err != nil {
		m.closeWorker()
		if ctx.Err() != nil {
			return "", ctx.Err()
		}
		return "", errors.New("local Whisper worker failed. Check macOS and available memory")
	}
	// A stale timer must never interrupt a new recording.
	var timer *time.Timer
	timer = time.AfterFunc(2*time.Minute, func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		if m.worker == w && w.timer == timer {
			m.closeWorker()
		}
	})
	w.timer = timer
	return strings.TrimSpace(text), nil
}
