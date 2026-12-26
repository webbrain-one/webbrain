package app

import (
	"context"
	"errors"
	"testing"
)

func TestVoiceFastPathAndAutomaticFallback(t *testing.T) {
	for _, tc := range []struct {
		heard, route string
		want         voiceCommand
	}{
		{"scroll down.", "", voiceCommand{"scroll_down", ""}},
		{"Önceki sekme!", "", voiceCommand{"prev_tab", ""}},
		{"Open Finder", "", voiceCommand{"open", "com.apple.finder"}},
		{"Masaüstü, bu notu oku.", "", voiceCommand{"desktop", "bu notu oku."}},
		{"Desktop. Type, meet at the north gate.", "", voiceCommand{"desktop", "Type, meet at the north gate."}},
		{"Sor. Bu ne?", "", voiceCommand{"ask", "Bu ne?"}},
		{"Act. Open Finder.", "", voiceCommand{"act", "Open Finder."}},
		{"Ask: summarize this.", "", voiceCommand{"ask", "summarize this."}},
		{"Act, find this.", "", voiceCommand{"act", "find this."}},
		{"[BLANK_AUDIO]", "", voiceCommand{}},
		{" ", "", voiceCommand{}},
		{"Could you scroll down a bit?", "scroll_down", voiceCommand{"scroll_down", ""}},
		{"Bir sonraki sekmeye geçebilir misin?", "next_tab", voiceCommand{"next_tab", ""}},
		{"Abre Calculadora.", "open_app", voiceCommand{"open_app", ""}},
		{"このページを要約して。", "ask", voiceCommand{"ask", "このページを要約して。"}},
		{"Clique sur les détails.", "act", voiceCommand{"act", "Clique sur les détails."}},
		{"Scroll down and put the total into Notes.", "desktop", voiceCommand{"desktop", "Scroll down and put the total into Notes."}},
	} {
		t.Run(tc.heard, func(t *testing.T) {
			calls := 0
			actual, err := resolveVoice(context.Background(), tc.heard, func(_ context.Context, speech string) (string, error) {
				calls++
				if speech != tc.heard {
					t.Error("modified speech")
				}
				return tc.route, nil
			})
			if err != nil || actual != tc.want || calls > 1 || (calls == 0) != (tc.route == "") {
				t.Fatalf("got %+v, %d calls, %v", actual, calls, err)
			}
		})
	}
}

func TestVoiceFallbackNeverGuessesOrReplays(t *testing.T) {
	for _, route := range []string{"", "stop", "open", "unsupported", "cancel", "failure"} {
		ctx, cancel := context.WithCancel(context.Background())
		got, err := resolveVoice(ctx, "open ... something", func(context.Context, string) (string, error) {
			switch route {
			case "cancel":
				cancel()
				return "next_tab", nil
			case "failure":
				return "act", errors.New("model unavailable")
			}
			return route, nil
		})
		cancel()
		if err == nil || got != (voiceCommand{}) {
			t.Errorf("executed %q: %+v", route, got)
		}
	}
}
