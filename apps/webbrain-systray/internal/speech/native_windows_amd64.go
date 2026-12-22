package speech

import (
	"context"
	"encoding/binary"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"

	"github.com/ebitengine/purego"
	"golang.org/x/sys/windows"
)

// b5907 include/whisper.h, Microsoft x64 ABI. whisper_full_with_state
// receives this 304-byte value indirectly. Use the DLL's allocated copy
// and leave all unused fields at their defaults.
type nativeFullParams struct {
	strategy        int32
	threads         int32
	_               [13]byte
	noContext       byte
	noTimestamps    byte
	_               [2]byte
	printProgress   byte
	_               byte
	printTimestamps byte
	_               [28]byte
	audioCtx        int32
	_               [44]byte
	language        *byte
	_               [32]byte
	bestOf          int32
	beamSize        int32
	_               [56]byte
	abort           uintptr
	abortData       *atomic.Bool
	_               [80]byte
}

// Windows callback slots are never reclaimed. Share the code across all
// requests and pass the pinned cancellation flag as user data.
var nativeAbort = sync.OnceValue(func() uintptr {
	return syscall.NewCallback(func(cancelled *atomic.Bool) uintptr {
		if cancelled.Load() {
			return 1
		}
		return 0
	})
})

type nativeWhisper struct {
	directory    uintptr
	ggml, dll    windows.Handle
	model, state uintptr
	previousCtx  int32

	initState     func(uintptr) uintptr
	freeState     func(uintptr)
	freeModel     func(uintptr)
	defaults      func(int32) *nativeFullParams
	freeParams    func(*nativeFullParams)
	languageID    func(string) int32
	languageCode  func(int32) string
	maxLanguageID func() int32
	pcmToMel      func(uintptr, uintptr, *float32, int32, int32) int32
	detect        func(uintptr, uintptr, int32, int32, *float32) int32
	full          func(uintptr, uintptr, *nativeFullParams, *float32, int32) int32
	count         func(uintptr) int32
	segment       func(uintptr, int32) string
}

// The dedicated worker loads one runtime. Restrict both explicit DLLs
// and dependencies of GGML's dynamically selected CPU/CUDA plugins.
func loadNativeWhisper(cuda bool) (*nativeWhisper, error) {
	if !ready() || (cuda && !cudaReady()) {
		return nil, ErrMissing
	}
	// b5907 honors this override even with an explicit backend directory.
	if os.Getenv("GGML_BACKEND_PATH") != "" {
		return nil, errors.New("unexpected Whisper backend override")
	}
	dir := runtimeDir()
	if cuda {
		dir = cudaDir()
	}
	dir, err := filepath.Abs(dir)
	if err != nil {
		return nil, err
	}
	path, err := windows.UTF16PtrFromString(dir)
	if err != nil {
		return nil, err
	}
	if err := windows.SetDefaultDllDirectories(windows.LOAD_LIBRARY_SEARCH_SYSTEM32 | windows.LOAD_LIBRARY_SEARCH_USER_DIRS); err != nil {
		return nil, err
	}
	w := new(nativeWhisper)
	if w.directory, err = windows.AddDllDirectory(path); err != nil {
		return nil, err
	}
	if err := w.open(dir, cuda); err != nil {
		w.close()
		return nil, err
	}
	return w, nil
}

func (w *nativeWhisper) open(dir string, cuda bool) error {
	const flags = windows.LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR | windows.LOAD_LIBRARY_SEARCH_SYSTEM32
	var err error
	w.ggml, err = windows.LoadLibraryEx(filepath.Join(dir, "ggml.dll"), 0, flags)
	if err != nil {
		return err
	}
	w.dll, err = windows.LoadLibraryEx(filepath.Join(dir, "whisper.dll"), 0, flags)
	if err != nil {
		return err
	}
	var loadBackends func(string)
	var deviceByType func(int32) uintptr
	var loadModel func(string) uintptr
	for _, entry := range []struct {
		dll  windows.Handle
		name string
		fn   any
	}{
		{w.ggml, "ggml_backend_load_all_from_path", &loadBackends},
		{w.ggml, "ggml_backend_dev_by_type", &deviceByType},
		{w.dll, "whisper_init_from_file_no_state", &loadModel},
		{w.dll, "whisper_init_state", &w.initState},
		{w.dll, "whisper_free_state", &w.freeState},
		{w.dll, "whisper_free", &w.freeModel},
		{w.dll, "whisper_full_default_params_by_ref", &w.defaults},
		{w.dll, "whisper_free_params", &w.freeParams},
		{w.dll, "whisper_lang_id", &w.languageID},
		{w.dll, "whisper_lang_str", &w.languageCode},
		{w.dll, "whisper_lang_max_id", &w.maxLanguageID},
		{w.dll, "whisper_pcm_to_mel_with_state", &w.pcmToMel},
		{w.dll, "whisper_lang_auto_detect_with_state", &w.detect},
		{w.dll, "whisper_full_with_state", &w.full},
		{w.dll, "whisper_full_n_segments_from_state", &w.count},
		{w.dll, "whisper_full_get_segment_text_from_state", &w.segment},
	} {
		addr, err := windows.GetProcAddress(entry.dll, entry.name)
		if err != nil {
			return err
		}
		purego.RegisterFunc(entry.fn, addr)
	}
	loadBackends(dir)
	const cpuDevice, gpuDevice = 0, 1 // ggml_backend_dev_type
	if deviceByType(cpuDevice) == 0 || (cuda && deviceByType(gpuDevice) == 0) {
		return errors.New("Whisper backend unavailable")
	}
	w.model = loadModel(modelPath())
	if w.model == 0 {
		return errors.New("Whisper could not load the model")
	}
	return w.resetState()
}

func (w *nativeWhisper) resetState() error {
	if w.state != 0 {
		w.freeState(w.state)
	}
	w.previousCtx = 0
	w.state = w.initState(w.model)
	if w.state == 0 {
		return errors.New("Whisper could not initialize its inference state")
	}
	return nil
}

func (w *nativeWhisper) close() {
	if w.state != 0 {
		w.freeState(w.state)
	}
	if w.model != 0 {
		w.freeModel(w.model)
	}
	if w.dll != 0 {
		_ = windows.FreeLibrary(w.dll)
	}
	if w.ggml != 0 {
		_ = windows.FreeLibrary(w.ggml)
	}
	if w.directory != 0 {
		_ = windows.RemoveDllDirectory(w.directory)
	}
	*w = nativeWhisper{}
}

func nativeSamples(wav []byte) []float32 {
	samples := make([]float32, (len(wav)-44)/2)
	for i := range samples {
		samples[i] = float32(int16(binary.LittleEndian.Uint16(wav[44+i*2:]))) / 32768
	}
	return samples
}

// Require one second of audio and 650 ms above the preview's RMS floor.
// Remove the DC component so a stuck microphone cannot select a language.
func enoughForLanguage(samples []float32) bool {
	const frame = 800 // 50 ms at 16 kHz
	if len(samples) < 16000 {
		return false
	}
	active := 0
	for len(samples) >= frame {
		var sum, energy float64
		for _, s := range samples[:frame] {
			x := float64(s) * 32768
			sum += x
			energy += x * x
		}
		if energy-sum*sum/frame > frame*160*160 {
			active++
			if active >= 13 {
				return true
			}
		}
		samples = samples[frame:]
	}
	return false
}

// b5907's standalone detector returns probabilities but takes no abort
// callback. Check cancellation on both sides of the native call.
func (w *nativeWhisper) detectLanguage(req job, cancelled *atomic.Bool) (string, error) {
	if cancelled.Load() {
		return "", context.Canceled
	}
	if len(req.WAV) > MaxDetectionBytes || !ValidWAV(req.WAV) || req.Language != "auto" {
		return "", ErrInvalid
	}
	samples := nativeSamples(req.WAV)
	if !enoughForLanguage(samples) {
		return "", nil
	}
	if w.state == 0 || w.previousCtx != 0 {
		if err := w.resetState(); err != nil {
			return "", err
		}
	}
	threads := int32(whisperThreads(runtime.GOMAXPROCS(0)))
	if w.pcmToMel(w.model, w.state, &samples[0], int32(len(samples)), threads) != 0 {
		return "", errors.New("Whisper could not process speech")
	}
	if cancelled.Load() {
		return "", context.Canceled
	}
	maxID := w.maxLanguageID()
	if maxID < 0 {
		return "", errors.New("Whisper has no supported languages")
	}
	// b5907 whisper.h requires one float per language, including ID zero.
	probs := make([]float32, int(maxID)+1)
	id := w.detect(w.model, w.state, 0, threads, &probs[0])
	if cancelled.Load() {
		return "", context.Canceled
	}
	if id < 0 || id > maxID {
		return "", errors.New("Whisper could not detect language")
	}
	if p := probs[id]; p >= 0.85 && p <= 1 {
		code := w.languageCode(id)
		if validLanguage(code) && code != "auto" && w.languageID(code) == id {
			return code, nil
		}
	}
	return "", nil
}

func (w *nativeWhisper) transcribe(req job, cancelled *atomic.Bool) (string, error) {
	if cancelled.Load() {
		return "", context.Canceled
	}
	if !ValidWAV(req.WAV) || !validLanguage(req.Language) || (req.Language != "auto" && w.languageID(req.Language) < 0) {
		return "", ErrInvalid
	}
	samples := nativeSamples(req.WAV)
	lang := append([]byte(req.Language), 0)
	var pins runtime.Pinner
	defer pins.Unpin()
	pins.Pin(&samples[0])
	pins.Pin(&lang[0])
	pins.Pin(cancelled)
	for audioCtx := req.audioContext(); ; audioCtx = 0 {
		// Auto-detection runs before b5907 sets audio_ctx. It must never
		// see a short window left by the preceding recording.
		if w.state == 0 || (w.previousCtx != 0 && req.Language == "auto") {
			if err := w.resetState(); err != nil {
				return "", err
			}
		}
		if cancelled.Load() {
			return "", context.Canceled
		}
		params := w.defaults(0)
		if params == nil {
			return "", errors.New("Whisper could not allocate parameters")
		}
		// Match b5907 examples/cli/cli.cpp with -nt -np. The CLI combines
		// greedy best_of with beam search for the initial decoding pass.
		params.strategy, params.beamSize = 1, 5
		params.threads = int32(whisperThreads(runtime.GOMAXPROCS(0)))
		params.noContext, params.noTimestamps = 1, 1
		params.printProgress, params.printTimestamps = 0, 0
		params.audioCtx, params.language = audioCtx, &lang[0]
		params.abort, params.abortData = nativeAbort(), cancelled
		result := w.full(w.model, w.state, params, &samples[0], int32(len(samples)))
		w.freeParams(params)
		w.previousCtx = audioCtx
		if result != 0 || cancelled.Load() {
			// Never reuse partially updated scratch after an abort or failure.
			w.freeState(w.state)
			w.state = 0
			if cancelled.Load() {
				return "", context.Canceled
			}
			if audioCtx != 0 {
				continue
			}
			return "", errors.New("local Whisper inference failed")
		}
		var text strings.Builder
		for i, n := int32(0), w.count(w.state); i < n; i++ {
			text.WriteString(w.segment(w.state, i))
		}
		out := strings.TrimSpace(text.String())
		if audioCtx != 0 && retryShortTranscript(out) {
			continue
		}
		return out, nil
	}
}
