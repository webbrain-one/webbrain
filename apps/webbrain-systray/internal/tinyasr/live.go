package tinyasr

import (
	"context"
	"errors"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/download"
)

// LiveText is a replacement for the current partial, or one new committed
// clause. A partial is provisional and must never authorize an action.
type LiveText struct {
	Text  string
	Final bool
}

type liveSession interface {
	push(context.Context, []byte) ([]LiveText, error)
	end(context.Context) error
}

// Live consumes little-endian PCM16 mono at 16 kHz. A language is required
// before opening a session. Never guess it from tiny microphone fragments.
// Neither cancellation nor closing the frame stream flushes partial speech.
func (e *Engine) Live(ctx context.Context, language string, frames <-chan []byte, ready func(), emit func(LiveText), report func(download.Progress)) (err error) {
	pair, ok := models.Languages[language]
	if !ok {
		return ErrLanguage
	}
	e.mu.Lock()
	defer e.release()
	defer func() {
		if ctx.Err() != nil {
			err = ctx.Err()
		}
		if ctx.Err() != nil || errors.Is(err, errRuntime) {
			// Never reuse a worker with an interrupted protocol exchange.
			e.close()
		}
	}()
	if err = e.prepare(ctx, report); err != nil {
		return err
	}
	if err = e.selectPack(ctx, pair[0], report); err != nil {
		return err
	}
	session, err := e.active.openLive(ctx, pair[1])
	if err != nil {
		return err
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if ready != nil {
		ready()
	}
	var lastPartial, prefix string
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case pcm, ok := <-frames:
			if ctx.Err() != nil {
				return ctx.Err()
			}
			if !ok {
				return session.end(ctx)
			}
			if len(pcm) == 0 || len(pcm)%2 != 0 || len(pcm) > 32000 {
				return errRuntime
			}
			events, err := session.push(ctx, pcm)
			if err != nil {
				return err
			}
			for _, event := range events {
				if ctx.Err() != nil {
					return ctx.Err()
				}
				event.Text = strings.TrimSpace(prefix + " " + event.Text)
				// Session::commit also freezes a prefix after 20 seconds
				// without sentence punctuation. Keep it provisional until
				// end_sentence adds a terminator, even across pushes.
				if event.Final && !sentenceEnd(event.Text, language) {
					if len(event.Text) > 4096 {
						return errRuntime
					}
					prefix, event.Final = event.Text, false
				}
				if event.Final {
					lastPartial, prefix = "", ""
				} else {
					if event.Text == lastPartial {
						continue
					}
					lastPartial = event.Text
				}
				emit(event)
			}
		}
	}
}

func sentenceEnd(text, language string) bool {
	last, _ := utf8.DecodeLastRuneInString(strings.TrimRight(text, "\"»”」』"))
	return unicode.Is(unicode.STerm, last) || last == '…' || language == "el" && last == ';'
}
