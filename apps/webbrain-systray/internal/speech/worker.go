package speech

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"os"
	"os/exec"
	"runtime"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"github.com/esokullu/webbrain-systray/internal/osutil"
)

const windowsWorker = runtime.GOOS == "windows" && runtime.GOARCH == "amd64"
const workerLifetime = 2 * time.Minute

// CanPrepare indicates that dictation can load a resident model during capture.
const CanPrepare = appleSilicon || windowsWorker

// CanDetectLanguage gates the optional, recording-scoped Auto probe.
const CanDetectLanguage = windowsWorker

type job struct {
	WAV      []byte
	Language string
	Command  bool
	Detect   bool `json:",omitempty"`
	Cancel   bool `json:",omitempty"`
}

// Pipe order ties each cancel to the preceding job. Reading on a separate
// goroutine lets the native callback see Stop during inference.
func serveJobs(in io.Reader, out io.Writer, cuda bool, transcribe func(job, *atomic.Bool) (string, error)) error {
	write := json.NewEncoder(out)
	greeting := "ready"
	if cuda {
		greeting = "ready:cuda"
	}
	if err := write.Encode(greeting); err != nil {
		return err
	}
	type work struct {
		job
		cancelled *atomic.Bool
	}
	jobs := make(chan work)
	done := make(chan struct{})
	defer close(done)
	go func() {
		defer close(jobs)
		read := json.NewDecoder(in)
		var current *atomic.Bool
		for {
			var req job
			err := read.Decode(&req)
			if err != nil || req.Cancel {
				if current != nil {
					current.Store(true)
				}
				if err != nil {
					return
				}
				continue
			}
			current = new(atomic.Bool)
			select {
			case jobs <- work{req, current}:
			case <-done:
				return
			}
		}
	}()
	for item := range jobs {
		text, err := transcribe(item.job, item.cancelled)
		if errors.Is(err, context.Canceled) {
			text = ""
		} else if err != nil {
			return err
		}
		if err := write.Encode(text); err != nil {
			return err
		}
	}
	return nil
}

type worker struct {
	cmd       *exec.Cmd
	send      *json.Encoder
	read      *json.Decoder
	timer     *time.Timer
	cuda      bool // CUDA requested on spawn, then confirmed by the greeting
	retryCUDA time.Time
	ready     bool // startup greeting consumed
}

func startWorker(ctx context.Context, cuda bool) (*worker, error) {
	cmd := osutil.CommandContext(ctx, osutil.Executable(), "--whisper-worker")
	if windowsWorker {
		// Only the pinned directory may supply backends to this child.
		cmd.Env = append(whisperEnv(), "WBC_WHISPER_CUDA="+strconv.FormatBool(cuda))
	}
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
	return &worker{cmd: cmd, send: json.NewEncoder(in), read: json.NewDecoder(out), cuda: cuda}, nil
}

// closeWorker is called with m.mu held. Wait reaps the process, including
// when the worker has already exited after a cancelled or failed request.
func (m *Manager) closeWorker() {
	m.detected = nil
	if w := m.worker; w != nil {
		if w.timer != nil {
			w.timer.Stop()
			w.timer = nil
		}
		_ = w.cmd.Process.Kill()
		_ = w.cmd.Wait()
		m.worker = nil
	}
}

// CloseIdleWorker reaps a prepared or idle model during Companion shutdown.
// The owner of an active pipe is responsible for draining and closing it.
func (m *Manager) CloseIdleWorker() {
	m.mu.Lock()
	defer m.mu.Unlock()
	if !m.running && m.cancel == nil {
		m.closeWorker()
	}
}

// Prepare overlaps model loading with microphone capture. This
// is an optional head start; the next transcription owns the pipe handshake.
// Never tie the shared worker to a shortcut that might be disabled while
// another caller (such as browser dictation) is using it.
func (m *Manager) Prepare(ctx context.Context) {
	if !CanPrepare {
		return
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.running || m.cancel != nil || m.failure != "" || ctx.Err() != nil || m.parent.Err() != nil || !ready() {
		return
	}
	// If VRAM was scarce at startup, allow a fresh probe on a later
	// microphone start without switching devices mid-recording.
	if w := m.worker; w != nil && !w.retryCUDA.IsZero() && time.Now().After(w.retryCUDA) {
		m.closeWorker()
	}
	if w, err := m.takeWorker(false); err == nil {
		m.idleWorker(w)
	}
}

// takeWorker and idleWorker require m.mu. Invalidate the old timer even if
// its callback has already started and is waiting for the lock.
func (m *Manager) takeWorker(cpuOnly bool) (*worker, error) {
	if m.worker == nil {
		mask, masked := os.LookupEnv("CUDA_VISIBLE_DEVICES")
		useCUDA := windowsWorker && !cpuOnly && (!masked || (mask != "" && mask != "-1")) && cudaReady()
		w, err := startWorker(m.parent, useCUDA)
		if err != nil {
			return nil, errors.New("could not start the local Whisper worker")
		}
		if cpuOnly {
			w.retryCUDA = time.Now().Add(workerLifetime)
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
	timer = time.AfterFunc(workerLifetime, func() {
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
func (w *worker) exchange(ctx context.Context, req *job, sent chan struct{}) (string, error) {
	var text string
	if !w.ready {
		if err := w.read.Decode(&text); err != nil {
			return "", err
		}
		if text == "ready" && w.cuda {
			w.cuda = false
			w.retryCUDA = time.Now().Add(workerLifetime)
		} else if text != "ready" && !(w.cuda && text == "ready:cuda") {
			return "", ErrMissing
		}
	}
	if req != nil && ctx.Err() == nil {
		if err := w.send.Encode(req); err != nil {
			return "", err
		}
		close(sent)
		if err := w.read.Decode(&text); err != nil {
			return "", err
		}
	}
	return strings.TrimSpace(text), nil
}

// Only one request owns the pipes. Finish sending its WAV before sending
// a cancel message, then drain the reply before accepting another request.
func (w *worker) process(ctx context.Context, req *job) (string, error) {
	grace := time.Second
	if !w.cuda && req != nil && req.Language == "auto" && !req.Detect {
		// CPU language detection makes a full encoder pass even for a short
		// clip. Allow it to reach its abort check without unloading the model.
		grace = 3 * time.Second
	}
	sent, done := make(chan struct{}), make(chan struct{})
	var text string
	var err error
	go func() {
		text, err = w.exchange(ctx, req, sent)
		close(done)
	}()
	select {
	case <-done:
		return text, err
	case <-ctx.Done():
	}
	if !windowsWorker {
		_ = w.cmd.Process.Kill()
		<-done
		return "", ctx.Err()
	}
	// Some native graphs only check for cancellation between operations.
	// A stalled child (including a blocked pipe) must not hang Stop.
	kill := time.AfterFunc(grace, func() { _ = w.cmd.Process.Kill() })
	select {
	case <-sent:
		if sendErr := w.send.Encode(job{Cancel: true}); sendErr != nil {
			_ = w.cmd.Process.Kill()
			<-done
			kill.Stop()
			return "", sendErr
		}
		<-done
	case <-done:
	}
	if !kill.Stop() {
		return "", ctx.Err()
	}
	return text, err
}

func (m *Manager) runWorker(ctx context.Context, req *job) (string, error) {
	cpuOnly := false
	for {
		m.mu.Lock()
		if err := ctx.Err(); err != nil {
			m.mu.Unlock()
			return "", err
		}
		prepared := m.worker != nil && !m.worker.ready
		w, err := m.takeWorker(cpuOnly)
		m.mu.Unlock()
		if err != nil {
			return "", err
		}
		text, err := w.process(ctx, req)
		m.mu.Lock()
		if err == nil && m.parent.Err() == nil {
			w.ready = true
			m.idleWorker(w)
			m.mu.Unlock()
			if ctx.Err() != nil {
				return "", ctx.Err()
			}
			return text, nil
		}
		m.closeWorker()
		m.mu.Unlock()
		if err := m.parent.Err(); err != nil {
			return "", err
		}
		if err := ctx.Err(); err != nil {
			return "", err
		}
		if w.cuda {
			// Unload the failed CUDA libraries with the child before using CPU.
			cpuOnly = true
		} else if !prepared {
			return "", errors.New("local Whisper worker failed. Check the runtime and available memory")
		}
		// Retry a failed speculative startup once on a fresh worker.
	}
}
