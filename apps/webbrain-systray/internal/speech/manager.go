// Package speech manages local dictation. Whisper installation is explicit.
// Native TinyASR downloads only on voice activation or local dictation.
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
	"github.com/esokullu/webbrain-systray/internal/tinyasr"
)

const (
	appleSilicon      = runtime.GOOS == "darwin" && runtime.GOARCH == "arm64"
	Model             = "whisper-large-v3-turbo"
	modelFile         = "ggml-large-v3-turbo-q5_0.bin"
	modelURL          = "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/" + modelFile
	modelSHA          = "394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2"
	modelBytes        = 574041195
	MaxBytes          = 44 + 5*60*16000*2
	MaxDetectionBytes = 44 + 3*16000*2
)

var (
	verified     download.Verifier
	ErrBusy      = errors.New("speech engine is busy")
	ErrMissing   = errors.New("install offline speech in WebBrain Companion")
	ErrInvalid   = errors.New("expected a mono PCM16 16 kHz WAV up to 5 minutes and an optional language code")
	languageCode = regexp.MustCompile("^(auto|[a-z]{2,3})$")
)

func validLanguage(lang string) bool { return languageCode.MatchString(lang) }

// NewWAV allocates a silent mono PCM16 recording at 16 kHz.
func NewWAV(samples int) []byte {
	wav := make([]byte, 44+samples*2)
	copy(wav, "RIFF")
	binary.LittleEndian.PutUint32(wav[4:], uint32(len(wav)-8))
	copy(wav[8:], "WAVEfmt ")
	binary.LittleEndian.PutUint32(wav[16:], 16)
	binary.LittleEndian.PutUint16(wav[20:], 1)
	binary.LittleEndian.PutUint16(wav[22:], 1)
	binary.LittleEndian.PutUint32(wav[24:], 16000)
	binary.LittleEndian.PutUint32(wav[28:], 32000)
	binary.LittleEndian.PutUint16(wav[32:], 2)
	binary.LittleEndian.PutUint16(wav[34:], 16)
	copy(wav[36:], "data")
	binary.LittleEndian.PutUint32(wav[40:], uint32(samples*2))
	return wav
}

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
	// Ready, Model and the installation fields describe the extension's
	// explicit Whisper endpoint even when native dictation uses TinyASR.
	Engine         string            `json:"engine"`
	TinyFiles      bool              `json:"tiny_files"`
	TinyRunning    bool              `json:"tiny_running"`
	TinyError      string            `json:"tiny_error,omitempty"`
	Ready          bool              `json:"ready"`
	Model          string            `json:"model"`
	Installing     bool              `json:"installing"`
	Running        bool              `json:"running"`
	DownloadBytes  int64             `json:"download_bytes"`
	HasFiles       bool              `json:"has_files"`
	Progress       download.Progress `json:"progress"`
	Error          string            `json:"error,omitempty"`
	CUDAAvailable  bool              `json:"cuda_available"`
	CUDAInstalled  bool              `json:"cuda_installed"`
	CUDAInstalling bool              `json:"cuda_installing"`
	CUDABytes      int64             `json:"cuda_bytes"`
	CUDAError      string            `json:"cuda_error,omitempty"`
}

// Recording identifies one browser dictation. The zero value is an
// independent request and cannot interrupt another transcription.
type Recording struct {
	Origin, ID string
	Preview    bool
	Detect     bool
}

func (r Recording) matches(other Recording) bool {
	return r.ID != "" && r.Origin != "" && r.ID == other.ID && r.Origin == other.Origin
}

type recordingLanguage struct {
	recording Recording
	code      string
}

type activePreview struct {
	recording Recording
	cancel    context.CancelFunc
	done      chan struct{}
	reserved  bool // a matching final owns the next turn
}

type Manager struct {
	parent         context.Context
	changed        func()
	mu             sync.Mutex
	running        bool
	preview        *activePreview
	detected       *recordingLanguage
	cancel         context.CancelFunc
	progress       download.Progress
	failure        string
	cudaInstalling bool
	cudaFailure    string
	worker         *worker
	tiny           tinyEngine
	tinyCancel     context.CancelFunc
	tinyPreparing  *tinyPreparation
	tinyError      string
}

func New(ctx context.Context, changed func()) *Manager {
	return &Manager{parent: ctx, changed: changed, tiny: &tinyasr.Engine{}}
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
		TinyFiles: m.tiny.HasFiles(), TinyRunning: m.tinyCancel != nil, TinyError: m.tinyError,
		CUDAInstalled: cudaReady(), CUDAInstalling: m.cudaInstalling, CUDABytes: cudaAsset.bytes, CUDAError: m.cudaFailure,
		DownloadBytes: modelBytes + runtimeAsset().bytes, HasFiles: err == nil, Progress: m.progress, Error: m.failure}
}

func (m *Manager) Install() error {
	return m.install(false)
}

func (m *Manager) install(cuda bool) error {
	m.mu.Lock()
	if m.running || m.cancel != nil || m.parent.Err() != nil {
		m.mu.Unlock()
		return ErrBusy
	}
	if cuda {
		if m.failure != "" || !ready() {
			m.mu.Unlock()
			return errors.New("Install offline speech before adding CUDA")
		}
		if cudaReady() {
			m.mu.Unlock()
			return nil
		}
	}
	// An idle child may hold the model or runtime DLLs open on Windows.
	m.closeWorker()
	ctx, cancel := context.WithCancel(m.parent)
	m.cancel = cancel
	m.cudaInstalling = cuda
	m.cudaFailure = ""
	m.progress = download.Progress{}
	m.failure = ""
	m.mu.Unlock()
	m.changed()
	go func() {
		defer cancel()
		var err error
		if cuda {
			err = installCUDA(ctx, m.report)
		} else {
			err = m.installSpeech(ctx)
		}
		m.finishInstall(ctx, err)
	}()
	return nil
}

func (m *Manager) finishInstall(ctx context.Context, err error) {
	m.mu.Lock()
	// Serialize the last cancellation check with Cancel. The CUDA executable
	// is already in place while the driver is probed and warmed.
	if m.cudaInstalling && ctx.Err() != nil && err == nil {
		_ = os.RemoveAll(cudaDir())
	}
	if ctx.Err() == nil && err != nil {
		// An optional accelerator failure must not disable the CPU runtime.
		if m.cudaInstalling {
			m.cudaFailure = err.Error()
		} else {
			m.failure = err.Error()
		}
	}
	m.cancel = nil
	m.cudaInstalling = false
	m.mu.Unlock()
	m.changed()
}

func (m *Manager) installSpeech(ctx context.Context) error {
	if err := installRuntime(ctx, m.report); err != nil {
		return err
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if download.File(ctx, modelURL, modelPath(), modelBytes, modelSHA, m.report) != nil {
		return errors.New("Whisper model download or verification failed. Check your connection and storage")
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	m.report(download.Progress{})
	if !ready() {
		return ErrMissing
	}
	if appleSilicon {
		// Prepare Metal pipelines during the explicit install instead of the first utterance.
		warm, cancel := context.WithTimeout(ctx, 3*time.Minute)
		defer cancel()
		_, err := m.runWorker(warm, nil)
		return err
	}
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
	m.cudaFailure = ""
	m.mu.Unlock()
	m.changed()
	return err
}

// TranscribeCommand is only for the native push-to-talk gesture.
func (m *Manager) TranscribeCommand(ctx context.Context, wav []byte) (string, error) {
	return m.transcribe(ctx, wav, "auto", true, Recording{})
}

func (m *Manager) Transcribe(ctx context.Context, wav []byte, language string) (string, error) {
	return m.TranscribeRecording(ctx, wav, language, Recording{})
}

// TranscribeRecording permits only a matching final to supersede a preview
// or reserve the engine while early language detection finishes.
func (m *Manager) TranscribeRecording(ctx context.Context, wav []byte, language string, recording Recording) (string, error) {
	return m.transcribe(ctx, wav, language, false, recording)
}

func (m *Manager) beginTranscription(ctx context.Context, cancel context.CancelFunc, recording Recording) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.cancel != nil || m.parent.Err() != nil {
		return ErrBusy
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if m.running {
		p := m.preview
		if p == nil || p.reserved || recording.Preview || recording.Detect || !recording.matches(p.recording) {
			return ErrBusy
		}
		// Keep running true across teardown. The worker may need m.mu
		// to close, so neither cancellation nor waiting holds it.
		p.reserved = true
		m.mu.Unlock()
		// A preview can be discarded. A detector is already doing the
		// first part of the final's work, so let it publish its result.
		if !p.recording.Detect {
			p.cancel()
		}
		select {
		case <-p.done:
		case <-ctx.Done():
			if p.recording.Detect {
				p.cancel()
			}
		}
		m.mu.Lock()
		if m.preview == p {
			// The final was abandoned before the preview finished.
			p.reserved = false
			return ctx.Err()
		}
		// The preview already handed over ownership. Even a cancelled
		// final must now release it via endTranscription.
		return nil
	}
	if m.failure != "" || !ready() {
		return ErrMissing
	}
	m.running = true
	if recording.Preview || recording.Detect {
		m.preview = &activePreview{recording: recording, cancel: cancel, done: make(chan struct{})}
	}
	return nil
}

func (m *Manager) endTranscription() {
	m.mu.Lock()
	p := m.preview
	m.preview = nil
	m.running = p != nil && p.reserved
	if p != nil {
		close(p.done)
	}
	m.mu.Unlock()
	m.changed()
}

// Keep only one language code, never the audio. A final consumes the hint
// even if it later fails. Closing the idle worker also drops abandoned hints.
func (m *Manager) recordingLanguage(r Recording, language string) string {
	m.mu.Lock()
	defer m.mu.Unlock()
	if hint := m.detected; hint != nil {
		if !r.Detect && language == "auto" && r.matches(hint.recording) {
			language = hint.code
		}
		if !r.Preview || !r.matches(hint.recording) {
			m.detected = nil
		}
	}
	return language
}

func (m *Manager) transcribe(ctx context.Context, wav []byte, language string, command bool, recording Recording) (string, error) {
	if language == "" {
		language = "auto"
	}
	if !ValidWAV(wav) || !validLanguage(language) ||
		(recording.Detect && (!CanDetectLanguage || recording.Preview || language != "auto" || len(wav) > MaxDetectionBytes)) ||
		(recording != (Recording{}) && (recording.ID == "" || recording.Origin == "")) {
		return "", ErrInvalid
	}
	timeout := 3 * time.Minute
	if recording.Detect {
		timeout = 12 * time.Second
	}
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	stop := context.AfterFunc(m.parent, cancel)
	defer stop()
	if err := m.beginTranscription(ctx, cancel, recording); err != nil {
		return "", err
	}
	defer m.endTranscription()
	language = m.recordingLanguage(recording, language)
	// The parent's AfterFunc may still be queued when teardown completes.
	if err := m.parent.Err(); err != nil {
		return "", err
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	m.changed()
	request := job{
		WAV: wav, Language: language, Command: command,
		Preview: recording.Preview, Detect: recording.Detect,
	}
	if CanPrepare {
		text, err := m.runWorker(ctx, &request)
		if recording.Detect {
			// Never turn a failed or uncertain probe into a CLI decode.
			// Normal Auto inference on the full recording is the fallback.
			if err == nil && validLanguage(text) && text != "auto" {
				m.mu.Lock()
				if ctx.Err() == nil && m.worker != nil {
					m.detected = &recordingLanguage{recording: recording, code: text}
				}
				m.mu.Unlock()
			}
			return "", err
		}
		if err == nil || appleSilicon || ctx.Err() != nil || m.parent.Err() != nil {
			return text, err
		}
		// Older or incomplete Windows installs may only support whisper-cli.
	}
	return decode(ctx, cudaDevice(ctx), request.audioContext(), func(device string, audioCtx int32) (string, error) {
		return runCLI(ctx, wav, language, device, audioCtx)
	})
}
