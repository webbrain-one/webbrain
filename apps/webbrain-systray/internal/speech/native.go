package speech

import (
	"context"
	"errors"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/tinyasr"
)

// Native binds one shortcut or terminal session to its chosen local engine.
// The browser's /v1/audio routes always call Manager's Whisper methods directly.
type Native struct {
	m      *Manager
	engine string
}

const tinyTimeout = 3 * time.Minute

func (m *Manager) Native(engine string) Native {
	return Native{m: m, engine: engine}
}

func (n Native) Ready() bool {
	if n.engine == settings.TinyASR {
		// Check the shared install reservation without verifying Whisper files.
		n.m.mu.Lock()
		defer n.m.mu.Unlock()
		return n.m.cancel == nil
	}
	return n.engine == settings.Whisper && n.m.Status().Ready
}

func (s Status) NativeReady() bool {
	return !s.Installing && (s.Engine == settings.TinyASR || s.Ready)
}

// TinyASR can need a language download on first use. This only extends the
// recognition timeout, never the period when the original target is valid.
func (n Native) Timeout(usual time.Duration) time.Duration {
	if n.engine == settings.TinyASR {
		return tinyTimeout
	}
	return usual
}

// Prepare runs only for an explicitly armed shortcut or a terminal gesture.
// TinyASR fetches shared resources here and chooses a language pack from speech.
func (n Native) Prepare(ctx context.Context) {
	if n.engine == settings.TinyASR {
		_, _ = n.m.runTiny(ctx, nil)
	} else if n.engine == settings.Whisper {
		n.m.Prepare(ctx)
	}
}

func (n Native) Transcribe(ctx context.Context, wav []byte, language string) (string, error) {
	if n.engine == settings.Whisper {
		return n.m.Transcribe(ctx, wav, language)
	}
	if n.engine != settings.TinyASR || language != "auto" || !ValidWAV(wav) {
		return "", ErrInvalid
	}
	return n.m.runTiny(ctx, wav)
}

func (n Native) TranscribeCommand(ctx context.Context, wav []byte) (string, error) {
	if n.engine == settings.Whisper {
		return n.m.TranscribeCommand(ctx, wav)
	}
	return n.Transcribe(ctx, wav, "auto")
}

type tinyEngine interface {
	Prepare(context.Context, func(download.Progress)) error
	Transcribe(context.Context, []byte, string, func(download.Progress)) (string, error)
	HasFiles() bool
	Remove() error
}

var errTiny = errors.New("TinyASR could not transcribe. Check Offline dictation and try again.")

type tinyPreparation struct {
	done chan struct{}
	err  error
}

// A nil recording prepares shared assets. A real gesture can wait for that
// preparation, but never queue behind another recording or an installation.
func (m *Manager) runTiny(ctx context.Context, wav []byte) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, tinyTimeout)
	defer cancel()
	stop := context.AfterFunc(m.parent, cancel)
	defer stop()
	m.mu.Lock()
	if pending := m.tinyPreparing; wav != nil && pending != nil {
		m.mu.Unlock()
		select {
		case <-ctx.Done():
			return "", ctx.Err()
		case <-pending.done:
			if pending.err != nil {
				return "", pending.err
			}
		}
		m.mu.Lock()
	}
	if ctx.Err() != nil {
		m.mu.Unlock()
		return "", ctx.Err()
	}
	if m.running || m.cancel != nil || m.parent.Err() != nil {
		m.mu.Unlock()
		return "", ErrBusy
	}
	m.running = true
	m.tinyCancel = cancel
	m.progress = download.Progress{}
	m.tinyError = ""
	if wav == nil {
		m.tinyPreparing = &tinyPreparation{done: make(chan struct{})}
	}
	m.mu.Unlock()
	m.changed()

	var text string
	var err error
	if wav == nil {
		err = m.tiny.Prepare(ctx, m.report)
	} else {
		text, err = m.tiny.Transcribe(ctx, wav, "auto", m.report)
	}

	m.mu.Lock()
	if ctx.Err() != nil {
		text, err = "", ctx.Err()
	} else if m.parent.Err() != nil {
		text, err = "", m.parent.Err()
	} else if err != nil {
		// Native error strings can contain filenames or decoder details.
		text = ""
		switch {
		case errors.Is(err, tinyasr.ErrSilence):
			err = tinyasr.ErrSilence
		case errors.Is(err, tinyasr.ErrLanguage):
			err = tinyasr.ErrLanguage
		case errors.Is(err, tinyasr.ErrDownload):
			err = tinyasr.ErrDownload
		default:
			err = errTiny
		}
		m.tinyError = err.Error()
	}
	if m.tinyPreparing != nil {
		m.tinyPreparing.err = err
		close(m.tinyPreparing.done)
		m.tinyPreparing = nil
	}
	m.running = false
	m.tinyCancel = nil
	m.progress = download.Progress{}
	m.mu.Unlock()
	m.changed()
	return text, err
}

func (m *Manager) CancelTiny() {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.tinyCancel != nil {
		m.tinyCancel()
	}
}

func (m *Manager) RemoveTiny() error {
	m.mu.Lock()
	if m.running || m.cancel != nil {
		m.mu.Unlock()
		return ErrBusy
	}
	err := m.tiny.Remove()
	if err == nil {
		m.tinyError = ""
	}
	m.mu.Unlock()
	m.changed()
	return err
}
