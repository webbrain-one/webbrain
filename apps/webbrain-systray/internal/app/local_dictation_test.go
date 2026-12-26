package app

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

func TestLocalDictationLiteralOnly(t *testing.T) {
	for _, spoken := range []string{"Open Notes", "Ask, summarize this", "Desktop, type hello.", "Say  Merhaba, İstanbul!"} {
		count := 0
		err := localDictation(t.Context(), []byte(strings.Repeat("a", 9600)), func(_ context.Context, wav []byte, language string) (string, error) {
			if string(wav[:4]) != "RIFF" || language != "auto" {
				t.Fatal("expected a WAV and local language detection")
			}
			return spoken, nil
		}, func(_ context.Context, text string) error {
			count++
			if text != spoken {
				t.Fatalf("changed %q to %q", spoken, text)
			}
			return nil
		})
		if err != nil || count != 1 {
			t.Fatalf("dictated %d times: %v", count, err)
		}
	}
}

func TestLocalDictationStopsWithoutInsertion(t *testing.T) {
	if err := localDictation(t.Context(), make([]byte, 32000), nil, nil); err == nil {
		t.Fatal("accepted silence")
	}
	pcm := []byte(strings.Repeat("a", 9600))
	for _, bad := range []string{"", "...", "…", "[blank_audio]", "(SILENCE)", "[MUSIC]"} {
		err := localDictation(t.Context(), pcm, func(context.Context, []byte, string) (string, error) {
			return bad, nil
		}, nil)
		if err == nil {
			t.Errorf("accepted %q", bad)
		}
	}
	ctx, cancel := context.WithCancel(t.Context())
	err := localDictation(ctx, pcm, func(context.Context, []byte, string) (string, error) {
		cancel()
		return "late speech", nil
	}, nil)
	if !errors.Is(err, context.Canceled) {
		t.Fatalf("ignored cancellation during transcription: %v", err)
	}
	if !errors.Is(localDictation(ctx, pcm, nil, nil), context.Canceled) {
		t.Fatal("transcribed cancelled request")
	}
	err = localDictation(t.Context(), pcm, func(context.Context, []byte, string) (string, error) {
		return "private speech", errors.New("private process output")
	}, nil)
	if err == nil || strings.Contains(err.Error(), "private") {
		t.Fatal("exposed speech engine error")
	}
}

func TestLocalDictationNeverRetries(t *testing.T) {
	attempts := 0
	moved := errors.New("changed target")
	err := localDictation(t.Context(), []byte(strings.Repeat("a", 9600)), func(context.Context, []byte, string) (string, error) {
		return "hello", nil
	}, func(context.Context, string) error {
		attempts++
		return moved
	})
	if !errors.Is(err, moved) || attempts != 1 {
		t.Fatalf("got %d attempts and %v", attempts, err)
	}
}

func TestLocalDictationMenu(t *testing.T) {
	original := i18n.Lang()
	t.Cleanup(func() { i18n.Set(original) })
	for _, lang := range []string{"en", "tr"} {
		i18n.Set(lang)
		var s Snapshot
		s.Voice.Available, s.Voice.DictationOnly = true, true
		var start, stop int
		items := func() []tray.Item {
			return voiceItems(s, MenuActions{}, func() error { start++; return nil }, func() { stop++ })
		}
		if setup := items(); len(setup) != 1 || setup[0].Title != i18n.T("dictation_setup") {
			t.Fatal("missing offline setup")
		}
		s.Speech.Ready = true
		off := items()
		if len(off) != 2 || !strings.Contains(off[0].Title, "Ctrl+Alt+") || off[1].Title != i18n.T("dictation_settings") {
			t.Fatalf("wrong Windows controls: %+v", off)
		}
		off[0].OnClick()
		s.Voice.Enabled = true
		s.Voice.Error = "could not record"
		on := items()
		if on[0].Title != i18n.T("dictation_stop") || on[1].Title != i18n.T("dictation_issue") {
			t.Fatal("missing Stop or issue link")
		}
		s.Voice.Enabled = false
		on[0].OnClick()
		if start != 1 || stop != 1 {
			t.Fatal("stale Stop re-enabled the microphone")
		}
	}
}
