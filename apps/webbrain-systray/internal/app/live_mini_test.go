package app

import (
	"slices"
	"testing"
	"time"
)

func TestMiniInterruptBeforeFirstReply(t *testing.T) {
	for _, action := range []string{"stop", "pause", "stop_speaking"} {
		t.Run(action, func(t *testing.T) {
			var spoken []string
			l := newLive(t.Context(), "one", "mini", "en", func(text string) {
				if text != "" {
					spoken = append(spoken, text)
				}
			})
			l.onset(0)
			if action == "stop_speaking" {
				l.miniSpeak("")
			} else if err := l.control(liveControl{Action: action}); err != nil {
				t.Fatal(err)
			}
			if action == "pause" {
				if err := l.control(liveControl{Action: "resume"}); err != nil {
					t.Fatal(err)
				}
			}

			// Sustained speech renews the hold. No reply had arrived when
			// the user cleared, so even a first delta must remain silent.
			l.onset(1)
			l.holdUntil = time.Time{}
			l.miniTurn(1)
			l.miniSpeak("First late phrase.")
			l.miniTurn(2)
			l.miniSpeak("Late final only.")
			if len(spoken) != 0 || l.snapshot().Reply != "" {
				t.Fatal("interruption undone by server output", spoken)
			}

			// A new utterance starts while two older units are in flight.
			// Their output may span even the first unit of new input.
			l.onset(5)
			l.holdUntil = time.Time{}
			l.miniTurn(3)
			l.miniSpeak("Earlier.")
			l.miniTurn(4)
			l.miniSpeak("Partial.")
			l.miniSpeak("Partial. Late tail.")
			l.miniTurn(6)
			l.miniSpeak("Current.")
			l.miniSpeak("Current. More.")
			if !slices.Equal(spoken, []string{"Current.", "More."}) {
				t.Fatal(spoken)
			}
		})
	}
}
