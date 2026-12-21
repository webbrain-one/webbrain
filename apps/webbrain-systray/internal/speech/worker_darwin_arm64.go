package speech

import (
	"encoding/binary"
	"encoding/json"
	"errors"
	"io"
	"os"
	"runtime"
	"slices"
	"strings"

	"github.com/ebitengine/purego"
)

// b5907 whisper.h, Apple arm64 only. Apple's arm64 ABI passes the 304-byte
// whisper_full_params indirectly. Use the pointer returned by the library
// with print_progress, audio_ctx and language set below. Verify these
// offsets with offsetof() if changing the pinned framework or version.
type fullParams struct {
	_             [25]byte
	printProgress byte
	_             [30]byte
	audioCtx      int32
	_             [44]byte
	language      *byte
	_             [192]byte
}

// At 20 ms per token, 768 positions cover 15.36 seconds instead of 30.
// Keep ample silence after a short command. Smaller windows made some
// multilingual recordings repeat or drop words in the pinned turbo model.
func (j job) audioContext() int32 {
	if j.Command && len(j.WAV) <= 44+5*16000*2 {
		return 768
	}
	return 0
}

// If a shorter window yields an empty or looping transcript, retry with
// normal context. Never trim a repetition that the speaker may have intended.
func retryCommand(text string) bool {
	words := strings.Fields(text)
	for n := 1; n <= len(words)/2; n++ {
		if len(words)%n == 0 && slices.Equal(words[n:], words[:len(words)-n]) {
			return true
		}
	}
	return len(words) == 0
}

func Worker() error {
	if !runtimeReady() {
		return ErrMissing
	}
	lib, err := purego.Dlopen(runtimePath(), purego.RTLD_NOW|purego.RTLD_LOCAL)
	if err != nil {
		return err
	}
	var load func(string) uintptr
	var defaults func(int32) *fullParams
	var full func(uintptr, uintptr, *fullParams, *float32, int32) int32
	var initState func(uintptr) uintptr
	var freeState func(uintptr)
	var languageID func(string) int32
	var count func(uintptr) int32
	var segment func(uintptr, int32) string
	var free func(uintptr)
	var freeParams func(*fullParams)
	purego.RegisterLibFunc(&load, lib, "whisper_init_from_file_no_state")
	purego.RegisterLibFunc(&initState, lib, "whisper_init_state")
	purego.RegisterLibFunc(&freeState, lib, "whisper_free_state")
	purego.RegisterLibFunc(&defaults, lib, "whisper_full_default_params_by_ref")
	purego.RegisterLibFunc(&full, lib, "whisper_full_with_state")
	purego.RegisterLibFunc(&languageID, lib, "whisper_lang_id")
	purego.RegisterLibFunc(&count, lib, "whisper_full_n_segments_from_state")
	purego.RegisterLibFunc(&segment, lib, "whisper_full_get_segment_text_from_state")
	purego.RegisterLibFunc(&free, lib, "whisper_free")
	purego.RegisterLibFunc(&freeParams, lib, "whisper_free_params")
	model := load(modelPath())
	if model == 0 {
		return errors.New("Whisper could not load the model")
	}
	defer free(model)
	state := initState(model)
	if state == 0 {
		return errors.New("Whisper could not initialize its inference state")
	}
	defer func() {
		if state != 0 {
			freeState(state)
		}
	}()
	var previousCtx int32
	read := json.NewDecoder(os.Stdin)
	write := json.NewEncoder(os.Stdout)
	if err := write.Encode("ready"); err != nil {
		return err
	}
	for {
		var request job
		if err := read.Decode(&request); err != nil {
			if errors.Is(err, io.EOF) {
				return nil
			}
			return err
		}
		wav, language := request.WAV, request.Language
		if !ValidWAV(wav) || !validLanguage(language) || (language != "auto" && languageID(language) < 0) {
			return ErrInvalid
		}
		samples := make([]float32, (len(wav)-44)/2)
		for i := range samples {
			samples[i] = float32(int16(binary.LittleEndian.Uint16(wav[44+i*2:]))) / 32768
		}
		lang := append([]byte(language), 0)
		for audioCtx := request.audioContext(); ; audioCtx = 0 {
			// b5907 auto-detects language before applying audio_ctx. A full
			// dictation following a short command must not inherit its window.
			// Replace only the scratch state, keeping the model loaded.
			if previousCtx != 0 && audioCtx == 0 {
				freeState(state)
				state = initState(model)
				if state == 0 {
					return errors.New("Whisper could not reset its inference state")
				}
			}
			params := defaults(0) // greedy
			if params == nil {
				return errors.New("Whisper could not allocate parameters")
			}
			params.printProgress = 0
			params.audioCtx = audioCtx
			params.language = &lang[0]
			result := full(model, state, params, &samples[0], int32(len(samples)))
			freeParams(params)
			runtime.KeepAlive(lang)
			previousCtx = audioCtx
			if result != 0 {
				if audioCtx != 0 {
					continue
				}
				return errors.New("Whisper failed")
			}
			var text strings.Builder
			for i, n := int32(0), count(state); i < n; i++ {
				text.WriteString(segment(state, i))
			}
			if audioCtx != 0 && retryCommand(text.String()) {
				continue
			}
			if err := write.Encode(text.String()); err != nil {
				return err
			}
			break
		}
	}
}
