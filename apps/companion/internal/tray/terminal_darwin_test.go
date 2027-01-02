package tray

import (
	"bytes"
	"context"
	"errors"
	"testing"
	"time"
)

func TestTerminalRecording(t *testing.T) {
	for _, failure := range []error{nil, context.Canceled, errMic} {
		s := newSimulatedShortcut(t)
		released := false
		s.dispose = func(uintptr, bool) int32 { released = true; return 0 }
		buf := []byte{33, 3, 44, 4}
		data, err := recordClip(t.Context(), s.nativeVoice, func(ctx context.Context) error {
			if deadline, ok := ctx.Deadline(); !ok || time.Until(deadline) > maxRecording {
				t.Fatal("unbounded recording")
			}
			collectAudio(0, 1, &audioBuffer{capacity: 4, size: 4, data: &buf[0]}, 0, 0, 0)
			return failure
		})
		if !released || audioInput.Load() != nil || len(s.keys) != 0 || !errors.Is(err, failure) {
			t.Fatal("did not release the microphone cleanly", err)
		}
		if failure != nil && len(data) > 0 || failure == nil && !bytes.Equal(data, buf) {
			t.Fatal("unexpected audio returned", data)
		}
	}
}

func TestTerminalRefusesCancelledOrUnavailableDevice(t *testing.T) {
	s := newSimulatedShortcut(t)
	s.failInput = true
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	for _, expected := range []error{errOpen, context.Canceled} {
		data, err := recordClip(ctx, s.nativeVoice, func(context.Context) error { t.Fatal("waited for unavailable audio"); return nil })
		if data != nil || !errors.Is(err, expected) {
			t.Fatal("unexpected capture", err)
		}
		cancel()
	}
}
