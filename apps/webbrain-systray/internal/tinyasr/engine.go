package tinyasr

import (
	"context"
	"errors"
	"math"
	"os"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
)

type decoder interface {
	identify(context.Context, []byte) (string, float32, error)
	loadModel(context.Context, []byte) error
	decode(context.Context, []byte, string) (string, error)
	openLive(context.Context, string) (liveSession, error)
	close()
}

func candidates() string {
	codes := make([]string, 0, len(models.Languages))
	for _, pair := range models.Languages {
		codes = append(codes, pair[1])
	}
	sort.Strings(codes)
	return strings.Join(codes, ",")
}

func detected(code string, probability float32) (string, float32, error) {
	if probability < 0 || probability > 1.001 || math.IsNaN(float64(probability)) {
		return "", 0, errRuntime
	}
	for short, pair := range models.Languages {
		if pair[1] == code {
			return short, probability, nil
		}
	}
	return "", 0, ErrLanguage
}

// Engine keeps one language pack warm. The zero value is ready for use.
// The caller owns microphone permission, focus validation and cancellation.
type Engine struct {
	mu     sync.Mutex
	active decoder
	file   string
	last   string
	idle   *time.Timer
}

func (e *Engine) close() {
	if e.active != nil {
		e.active.close()
		e.file = ""
		e.active = nil
	}
	if e.idle != nil {
		e.idle.Stop()
		e.idle = nil
	}
}

func (e *Engine) Remove() error {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.close()
	e.last = ""
	return os.RemoveAll(dir())
}

func (e *Engine) release() {
	if e.active != nil {
		if e.idle != nil {
			e.idle.Stop()
		}
		var timer *time.Timer
		timer = time.AfterFunc(90*time.Second, func() {
			e.mu.Lock()
			defer e.mu.Unlock()
			if e.idle == timer {
				e.close()
			}
		})
		e.idle = timer
	}
	e.mu.Unlock()
}

// Prepare only the small common files. Recognition selects the much
// larger language pack after hearing speech.
func (e *Engine) Prepare(ctx context.Context, report func(download.Progress)) error {
	e.mu.Lock()
	defer e.release()
	return e.prepare(ctx, report)
}

func (e *Engine) prepare(ctx context.Context, report func(download.Progress)) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if e.active != nil {
		return nil
	}
	vad, err := load(ctx, "silero_vad.onnx", report)
	if err != nil {
		return err
	}
	para, err := load(ctx, "tinypar.tpar", report)
	if err != nil {
		return err
	}
	lid, err := load(ctx, "tinylid.bin", report)
	if err != nil {
		return err
	}
	if path := workerPath(); path != "" {
		w, err := startWorker(ctx, path, vad, para, lid)
		if err != nil {
			return err
		}
		e.active = w
		return nil
	}
	r, err := open(ctx)
	if err != nil {
		return err
	}
	r.vad, r.para = vad, para
	c := call{recognizer: r, ctx: ctx}
	if err = c.setDetector(lid); err != nil {
		r.runtime.Close(context.Background())
		return err
	}
	e.active = r
	return nil
}

// Transcribe accepts the canonical, validated 16 kHz mono PCM16 WAV used
// by Companion. No samples, hypotheses or language history are persisted.
func (e *Engine) Transcribe(ctx context.Context, wav []byte, language string, report func(download.Progress)) (text string, err error) {
	if len(wav) <= 44 || len(wav) > 44+5*60*16000*2 || len(wav)%2 != 0 {
		return "", ErrSilence
	}
	if _, ok := models.Languages[language]; !ok && language != "auto" && language != "" {
		return "", ErrLanguage
	}
	e.mu.Lock()
	defer e.release()
	if err = e.prepare(ctx, report); err != nil {
		return "", err
	}
	var confident string
	defer func() {
		if ctx.Err() != nil || errors.Is(err, errRuntime) {
			e.close()
			text, err = "", errRuntime
		}
		if ctx.Err() != nil {
			text, err = "", ctx.Err()
		} else if err == nil && text != "" && confident != "" {
			e.last = confident
		}
	}()
	pcm := wav[44:]
	if language == "" || language == "auto" {
		guess, prob, detectErr := e.active.identify(ctx, pcm)
		if detectErr != nil {
			return "", detectErr
		}
		switch {
		case prob < 0.4 && e.last != "":
			language = e.last
		case prob < 0.1:
			return "", ErrLanguage
		default:
			language = guess
			if prob >= 0.6 {
				confident = guess
			}
		}
	}
	pair := models.Languages[language]
	if err = e.selectPack(ctx, pair[0], report); err != nil {
		return "", err
	}
	text, err = e.active.decode(ctx, pcm, pair[1])
	if err == nil && text == "" {
		err = ErrSilence
	}
	return text, err
}

func (e *Engine) selectPack(ctx context.Context, file string, report func(download.Progress)) error {
	if e.file == file {
		return nil
	}
	data, err := load(ctx, file, report)
	if err != nil {
		return err
	}
	if err = e.active.loadModel(ctx, data); err != nil {
		return err
	}
	e.file = file
	return nil
}
