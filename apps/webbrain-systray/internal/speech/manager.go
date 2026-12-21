// Package speech installs and runs an optional, offline transcription engine.
// Installation is only requested by the authenticated Companion panel.
package speech

import (
	"context"
	"encoding/binary"
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"sync"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/paths"
)

const (
	appleSilicon = runtime.GOOS == "darwin" && runtime.GOARCH == "arm64"
	Model        = "whisper-large-v3-turbo"
	modelFile    = "ggml-large-v3-turbo-q5_0.bin"
	modelURL     = "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/" + modelFile
	modelSHA     = "394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2"
	modelBytes   = 574041195
	MaxBytes     = 44 + 5*60*16000*2
)

var (
	verified     download.Verifier
	ErrBusy      = errors.New("speech engine is busy")
	ErrMissing   = errors.New("install offline speech in WebBrain Companion")
	ErrInvalid   = errors.New("expected a mono PCM16 16 kHz WAV up to 5 minutes and an optional language code")
	languageCode = regexp.MustCompile("^(auto|[a-z]{2,3})$")
)

func validLanguage(lang string) bool { return languageCode.MatchString(lang) }

// ValidWAV accepts canonical 44-byte-header PCM only. No additional chunks,
// metadata, arbitrary media formats or unbounded native decoder inputs.
func ValidWAV(b []byte) bool {
	if len(b) <= 44 || len(b) > MaxBytes || len(b)%2 != 0 {
		return false
	}
	u32 := func(at int) int { return int(binary.LittleEndian.Uint32(b[at:])) }
	u16 := func(at int) int { return int(binary.LittleEndian.Uint16(b[at:])) }
	return string(b[:4]) == "RIFF" && u32(4) == len(b)-8 && string(b[8:16]) == "WAVEfmt " &&
		u32(16) == 16 && u16(20) == 1 && u16(22) == 1 && u32(24) == 16000 && u32(28) == 32000 &&
		u16(32) == 2 && u16(34) == 16 && string(b[36:40]) == "data" && u32(40) == len(b)-44
}

func dir() string       { return filepath.Join(paths.Models(), Model) }
func modelPath() string { return filepath.Join(dir(), modelFile) }
func ready() bool       { return runtimeReady() && verified.Valid(modelPath(), modelBytes, modelSHA) }

type Status struct {
	Ready         bool              `json:"ready"`
	Model         string            `json:"model"`
	Installing    bool              `json:"installing"`
	Running       bool              `json:"running"`
	DownloadBytes int64             `json:"download_bytes"`
	HasFiles      bool              `json:"has_files"`
	Progress      download.Progress `json:"progress"`
	Error         string            `json:"error,omitempty"`
}

type Manager struct {
	parent   context.Context
	changed  func()
	mu       sync.Mutex
	running  bool
	cancel   context.CancelFunc
	progress download.Progress
	failure  string
	worker   *worker
}

func New(ctx context.Context, changed func()) *Manager {
	return &Manager{parent: ctx, changed: changed}
}
func (m *Manager) Busy() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.running || m.cancel != nil
}
func (m *Manager) Status() Status {
	m.mu.Lock()
	defer m.mu.Unlock()
	_, err := os.Stat(dir())
	return Status{Ready: m.cancel == nil && m.failure == "" && ready(), Model: Model, Installing: m.cancel != nil, Running: m.running,
		DownloadBytes: modelBytes + runtimeAsset().bytes, HasFiles: err == nil, Progress: m.progress, Error: m.failure}
}

func (m *Manager) Install() error {
	m.mu.Lock()
	if m.running || m.cancel != nil || m.parent.Err() != nil {
		m.mu.Unlock()
		return ErrBusy
	}
	ctx, cancel := context.WithCancel(m.parent)
	m.cancel = cancel
	m.progress = download.Progress{}
	m.failure = ""
	m.mu.Unlock()
	m.changed()
	go func() {
		defer cancel()
		err := installRuntime(ctx, m.report)
		if err == nil && ctx.Err() == nil {
			if download.File(ctx, modelURL, modelPath(), modelBytes, modelSHA, m.report) != nil {
				err = errors.New("Whisper model download or verification failed. Check your connection and storage")
			}
		}
		if err == nil && ctx.Err() == nil {
			m.report(download.Progress{})
			if !ready() {
				err = ErrMissing
			} else if appleSilicon {
				// Prepare Metal pipelines during the explicit install instead of the first utterance.
				warm, cancelWarm := context.WithTimeout(ctx, 3*time.Minute)
				_, err = m.apple(warm, nil)
				cancelWarm()
			}
		}
		m.mu.Lock()
		m.cancel = nil
		if ctx.Err() == nil && err != nil {
			m.failure = err.Error()
		}
		m.mu.Unlock()
		m.changed()
	}()
	return nil
}

func (m *Manager) report(p download.Progress) {
	m.mu.Lock()
	m.progress = p
	m.mu.Unlock()
	m.changed()
}

func (m *Manager) Cancel() {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.cancel != nil {
		m.cancel()
	}
}

func (m *Manager) Remove() error {
	m.mu.Lock()
	if m.running || m.cancel != nil {
		m.mu.Unlock()
		return ErrBusy
	}
	m.closeWorker()
	err := os.RemoveAll(dir())
	m.failure = ""
	m.mu.Unlock()
	m.changed()
	return err
}

// TranscribeCommand is only for the native push-to-talk gesture. Browser
// dictation and long recordings always keep Whisper's default context.
func (m *Manager) TranscribeCommand(ctx context.Context, wav []byte) (string, error) {
	return m.transcribe(ctx, wav, "auto", true)
}

func (m *Manager) Transcribe(ctx context.Context, wav []byte, language string) (string, error) {
	return m.transcribe(ctx, wav, language, false)
}

func (m *Manager) transcribe(ctx context.Context, wav []byte, language string, command bool) (string, error) {
	if language == "" {
		language = "auto"
	}
	if !ValidWAV(wav) || !validLanguage(language) {
		return "", ErrInvalid
	}
	m.mu.Lock()
	if m.running || m.cancel != nil || m.parent.Err() != nil {
		m.mu.Unlock()
		return "", ErrBusy
	}
	if m.failure != "" || !ready() {
		m.mu.Unlock()
		return "", ErrMissing
	}
	m.running = true
	m.mu.Unlock()
	m.changed()
	defer func() {
		m.mu.Lock()
		m.running = false
		m.mu.Unlock()
		m.changed()
	}()
	ctx, cancel := context.WithTimeout(ctx, 3*time.Minute)
	defer cancel()
	stop := context.AfterFunc(m.parent, cancel)
	defer stop()
	if appleSilicon {
		return m.apple(ctx, &job{WAV: wav, Language: language, Command: command})
	}
	return decode(ctx, wav, language)
}
