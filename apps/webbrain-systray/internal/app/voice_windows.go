//go:build windows && (amd64 || arm64)

package app

import (
	"context"
	"errors"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/tray"
	"github.com/esokullu/webbrain-systray/internal/windictation"
)

func (a *App) startWindowsDictation(s *voiceSession) {
	tray.RunDictation(s.ctx, func(err error) {
		if err != nil {
			s.stop()
		} else {
			go a.Speech.Prepare(s.ctx)
		}
		a.voicePhase(s, "ready", err)
	}, func() func(context.Context, <-chan struct{}) error {
		pin := windictation.AtPress()
		return func(ctx context.Context, released <-chan struct{}) error {
			// Bind to the original caret before opening the microphone. Never
			// take focus, retry insertion, or choose a new target after release.
			target, err := pin(ctx)
			if err != nil {
				return dictationError(err)
			}
			defer target.Close()
			a.voicePhase(s, "recording", nil)
			go a.Speech.Prepare(ctx)
			pcm, err := tray.RecordDictation(ctx, released)
			if err != nil {
				return err
			}
			a.voicePhase(s, "processing", nil)
			return dictationError(LocalDictation(ctx, pcm, a.Speech.Transcribe, target.Insert))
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
