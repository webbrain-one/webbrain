//go:build windows && (amd64 || arm64)

package tray

import (
	"context"
	"errors"
	"testing"
	"time"
	"unsafe"

	"github.com/esokullu/webbrain-systray/internal/i18n"
)

func TestDictationBindings(t *testing.T) {
	var f pcmFormat
	var h waveHeader
	var m keyMessage
	if unsafe.Sizeof(h) != 48 || unsafe.Offsetof(h.flags) != 24 || unsafe.Offsetof(h.next) != 32 ||
		unsafe.Offsetof(f.extra) != 16 || unsafe.Sizeof(m) != 48 || unsafe.Offsetof(m.when) != 32 {
		t.Fatal("unexpected Win32 audio or message layout")
	}
	for _, proc := range []interface{ Find() error }{waveOpen, wavePrepare, waveAdd, waveStart, waveReset, waveUnprepare, waveClose,
		registerHotKey, unregisterHotKey, peekMessage, waitMessages, keyState, tickCount} {
		if err := proc.Find(); err != nil {
			t.Fatal(err)
		}
	}
}

func TestDictationChordExcludesAltGr(t *testing.T) {
	for _, c := range []struct{ space, ctrl, left, right, want bool }{
		{true, true, true, false, true},
		{true, true, false, true, false},
		{true, true, true, true, false},
		{true, false, true, false, false},
		{false, true, true, false, false},
		{true, true, false, false, false},
	} {
		keys := map[uintptr]bool{spaceKey: c.space, 0x11: c.ctrl, 0xa4: c.left, 0xa5: c.right}
		if chordHeld(func(k uintptr) bool { return keys[k] }) != c.want {
			t.Errorf("unexpected result for %+v", c)
		}
	}
}

func TestDictationReleasedBeforeMicrophone(t *testing.T) {
	gone := make(chan struct{})
	close(gone)
	if pcm, err := RecordDictation(t.Context(), gone); !errors.Is(err, context.Canceled) || pcm != nil {
		t.Fatal("opened the microphone for a released shortcut")
	}
}

func TestDictationReleaseDeadline(t *testing.T) {
	entered := make(chan struct{})
	p := newPress(t.Context(), func(ctx context.Context, released *DictationRelease) error {
		close(entered)
		<-released.Done
		if expires := time.Until(released.Expires); expires <= 0 || expires > 15*time.Second {
			t.Errorf("invalid target window: %v", expires)
		}
		<-ctx.Done()
		return ctx.Err()
	})
	defer p.close()
	select {
	case <-entered:
	case err := <-p.done:
		t.Fatal(err)
	case <-time.After(2 * time.Second):
		t.Fatal("worker never started")
	}
	p.onRelease(5 * time.Millisecond)
	select {
	case err := <-p.done:
		if err == nil || err.Error() != i18n.T("dictation_timeout") {
			t.Fatalf("late result: %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("worker stayed active after expiry")
	}
}
