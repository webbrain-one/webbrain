package tray

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestLiveBridgeCancelDropsLateSpeech(t *testing.T) {
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	var audio LiveAudio
	var ready, closed, frames, spoken int
	var buttons []string
	lib := liveBridge{
		begin: func(tr int32) uintptr {
			if tr != 1 {
				t.Fatal("language")
			}
			return 99
		},
		action: func(h uintptr) int32 {
			if frames > 0 {
				return 4
			}
			return 1
		},
		read: func(h uintptr, buf *byte) int32 {
			if frames > 0 {
				return 0
			}
			*buf = 42
			return 320
		},
		speak: func(h uintptr, text string) {
			if h != 99 {
				t.Fatal("handle")
			}
			spoken++
		},
		close: func(h uintptr) { closed++ },
	}
	err := audio.capture(ctx, lib, "tr", func() { ready++ }, func(pcm []byte) error {
		if len(pcm) != 640 || pcm[0] != 42 {
			t.Fatal("wrong PCM")
		}
		frames++
		audio.Speak("Merhaba")
		return nil
	}, func(action string) {
		buttons = append(buttons, action)
		if action == "end" {
			cancel()
		}
	}, func() {})
	audio.Speak("late speech")
	if !errors.Is(err, context.Canceled) || frames != 1 || closed != 1 || ready != 1 || spoken != 1 ||
		len(buttons) != 2 || buttons[0] != "pause" || buttons[1] != "end" {
		t.Fatalf("unexpected capture: %v %d %d %d %d %v", err, frames, closed, ready, spoken, buttons)
	}
}

func TestLiveBridgeFailsClosed(t *testing.T) {
	for _, status := range []int32{-2, -3, -4} {
		var audio LiveAudio
		closed := false
		err := audio.capture(t.Context(), liveBridge{
			begin: func(int32) uintptr { return 1 }, action: func(uintptr) int32 { return 0 },
			read:  func(uintptr, *byte) int32 { return status },
			close: func(uintptr) { closed = true },
		}, "en", func() { t.Fatal("unexpected readiness") }, nil, nil, func() {})
		if err == nil || !closed {
			t.Fatalf("capture status %d", status)
		}
	}
}
