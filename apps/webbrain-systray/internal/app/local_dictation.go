package app

import (
	"context"
	"errors"
	"strings"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/tinyasr"
)

// LocalDictation has no command interpreter, preconnection, browser,
// clipboard or provider fallback. Only an existing pinned target can insert.
func LocalDictation(ctx context.Context, pcm []byte,
	transcribe func(context.Context, []byte, string) (string, error),
	insert func(context.Context, string) error) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	wav := voiceWAV(pcm)
	if wav == nil {
		return errors.New(i18n.T("dictation_quiet"))
	}
	text, err := transcribe(ctx, wav, "auto")
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if err != nil {
		// Avoid copying arbitrary process output into the status HUD or panel.
		switch err {
		case tinyasr.ErrSilence:
			return errors.New(i18n.T("dictation_quiet"))
		case tinyasr.ErrLanguage, tinyasr.ErrDownload:
			return err
		}
		return errors.New(i18n.T("dictation_failed"))
	}
	text = strings.TrimSpace(text)
	switch strings.ToUpper(text) {
	case "", "...", "…", "[BLANK_AUDIO]", "[SILENCE]", "(SILENCE)", "[MUSIC]", "(MUSIC)":
		return errors.New(i18n.T("dictation_quiet"))
	}
	return insert(ctx, text)
}
