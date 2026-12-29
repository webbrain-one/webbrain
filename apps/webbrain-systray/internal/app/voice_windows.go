//go:build windows && (amd64 || arm64)

package app

import (
	"context"
	"errors"
	"time"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/tray"
	"github.com/esokullu/webbrain-systray/internal/windictation"
)

func (a *App) startWindowsDictation(s *voiceSession) {
	engine := a.Store.Get().SpeechEngine
	native := a.Speech.Native(engine)
	tray.RunDictation(s.ctx, native.Timeout(15*time.Second), func(err error) {
		if err != nil {
			s.stop()
		} else {
			go native.Prepare(s.ctx)
		}
		a.voicePhase(s, "ready", err)
	}, func() func(context.Context, *tray.DictationRelease) error {
		pin := windictation.AtPress()
		return func(ctx context.Context, released *tray.DictationRelease) error {
			// Bind to the original caret before opening the microphone. Never
			// take focus, retry insertion, or choose a new target after release.
			target, err := pin(ctx)
			if err != nil {
				return dictationError(err)
			}
			defer target.Close()
			a.voicePhase(s, "recording", nil)
			if engine == settings.Whisper {
				go native.Prepare(ctx)
			}
			pcm, err := tray.RecordDictation(ctx, released.Done)
			if err != nil {
				return err
			}
			a.voicePhase(s, "processing", nil)
			return dictationError(LocalDictation(ctx, pcm, native.Transcribe, func(ctx context.Context, text string) error {
				insert, cancel := context.WithDeadline(ctx, released.Expires)
				defer cancel()
				if err := insert.Err(); err != nil {
					return err
				}
				return target.Insert(insert, text)
			}))
		}
	}, func(err error) {
		a.voicePhase(s, "ready", err)
	})
}

func dictationError(err error) error {
	switch err {
	case windictation.ErrTarget:
		return errors.New(i18n.T("dictation_target"))
	case windictation.ErrChanged:
		return errors.New(i18n.T("dictation_changed"))
	case windictation.ErrText:
		return errors.New(i18n.T("dictation_text"))
	case windictation.ErrUnconfirmed:
		return errors.New(i18n.T("dictation_unconfirmed"))
	default:
		return err
	}
}
