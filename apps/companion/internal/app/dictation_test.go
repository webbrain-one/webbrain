package app

import (
	"context"
	"errors"
	"testing"
)

func TestSpokenDictationKeepsLiteral(t *testing.T) {
	for heard, want := range map[string]string{
		"Desktop type meet at the north gate.":     "meet at the north gate.",
		"Desktop, Type, Meet at  the north gate.":  "Meet at  the north gate.",
		"Desktop: TYPE:  Where is Zürich?":         "Where is Zürich?",
		"Masaüstü, Kuzey kapısında buluşalım yaz.": "Kuzey kapısında buluşalım",
		"Masaüstü, Yaz, İstanbul güzel!":           "İstanbul güzel!",
	} {
		got, err := resolveSpokenCommand(context.Background(), heard, nil)
		if err != nil || got != (voiceCommand{"dictate", want}) {
			t.Errorf("%q: got %+v, %v", heard, got, err)
		}
	}
}

func TestSpokenDictationRequiresExplicitLocalRequest(t *testing.T) {
	for heard, want := range map[string]voiceCommand{
		"Desktop, select the first line.": {"desktop", "select the first line."},
		"Desktop, typewriter test":        {"desktop", "typewriter test"},
		"Ask, type hello":                 {"ask", "type hello"},
		"Open Notes":                      {"open", "com.apple.Notes"},
	} {
		if got, err := resolveSpokenCommand(context.Background(), heard, nil); err != nil || got != want {
			t.Errorf("%q: got %+v, %v", heard, got, err)
		}
	}
	// A classifier cannot opt in, even when the command text starts with "type".
	const request = "Type this for me."
	for _, kind := range []string{"desktop", "dictate"} {
		got, err := resolveSpokenCommand(context.Background(), request, func(context.Context, string) (string, error) {
			return kind, nil
		})
		if kind == "desktop" && (err != nil || got != (voiceCommand{"desktop", request})) {
			t.Errorf("lost desktop review: %+v, %v", got, err)
		}
		if kind == "dictate" && (err == nil || got != (voiceCommand{})) {
			t.Errorf("accepted model dictation: %+v, %v", got, err)
		}
	}
}

func TestSpokenDictationStopsLocally(t *testing.T) {
	for _, text := range []string{"Desktop type", "Desktop type.", "Desktop, type,: hello", "Desktop, Type:\nhello", "Masaüstü, yaz,"} {
		if got, err := resolveSpokenCommand(context.Background(), text, nil); err == nil || got != (voiceCommand{}) {
			t.Errorf("%q: got %+v, %v", text, got, err)
		}
	}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	if got, err := resolveSpokenCommand(ctx, "Desktop, type hello", nil); !errors.Is(err, context.Canceled) || got != (voiceCommand{}) {
		t.Errorf("ignored cancellation: %+v, %v", got, err)
	}
}
