package tray

import (
	"context"
	"testing"
)

// Resolve the shipped macOS APIs without registering keys or opening a mic.
func TestVoiceBindings(t *testing.T) {
	n, err := loadVoice()
	if err != nil || n.keyCallback == 0 || n.audioCallback == 0 {
		t.Fatalf("voice bindings: %v", err)
	}
}

func TestAudioCallbackCopiesOnlyOwnedQueue(t *testing.T) {
	buf := []byte{123, 45, 67, 89}
	requeued := 0
	n := &nativeVoice{enqueue: func(uintptr, *audioBuffer, uint32, uintptr) int32 { requeued++; return 0 }}
	r := &recording{native: n, queue: 1, pcm: make([]byte, 0, 4)}
	audioInput.Store(r)
	defer audioInput.Store(nil)
	frame := &audioBuffer{capacity: 4, size: 4, data: &buf[0]}
	collectAudio(0, 2, frame, 0, 0, 0)
	if len(r.pcm) != 0 {
		t.Fatal("accepted disconnected device")
	}
	collectAudio(0, 1, frame, 0, 0, 0)
	buf[0] = 0
	if len(r.pcm) != 4 || r.pcm[0] != 123 || requeued != 1 {
		t.Fatal("did not copy and requeue buffer")
	}
	collectAudio(0, 1, frame, 0, 0, 0)
	if !r.failed || len(r.pcm) != 4 || requeued != 1 {
		t.Fatal("accepted recording past memory limit")
	}
}

// Simulate Carbon and AudioQueue on the test thread. No real shortcut,
// microphone, status item, or AppKit run loop is used.
type simulatedShortcut struct {
	*shortcut
	keys                  map[uintptr]uint32
	eventID               uint64
	failInput, conflict   bool
	finished, interrupted int
	captureErr            error
}

func newSimulatedShortcut(t *testing.T) *simulatedShortcut {
	ctx, cancel := context.WithCancel(t.Context())
	t.Cleanup(cancel)
	s := &simulatedShortcut{keys: map[uintptr]uint32{}}
	n := &nativeVoice{
		target: func() uintptr { return 1 },
		register: func(code, mods uint32, id uint64, _ uintptr, _ uint32, ref *uintptr) int32 {
			if code != 0x35 || id == hotKeyID {
				t.Fatal("expected temporary Escape registration")
			}
			if s.conflict && mods == shiftKey {
				return -1
			}
			*ref = uintptr(mods) + 1
			s.keys[*ref] = mods
			return 0
		},
		unregister: func(ref uintptr) int32 {
			if _, ok := s.keys[ref]; !ok {
				t.Fatalf("unexpected unregistration %d", ref)
			}
			delete(s.keys, ref)
			return 0
		},
		parameter: func(_ uintptr, _, _ uint32, _, _, _ uintptr, id *uint64) int32 {
			*id = s.eventID
			return 0
		},
		eventKind: func(event uintptr) uint32 { return uint32(event) },
		input: func(_ *pcmFormat, _, _, _, _ uintptr, _ uint32, queue *uintptr) int32 {
			if s.failInput {
				return -1
			}
			*queue = 1
			return 0
		},
		allocate: func(uintptr, uint32, **audioBuffer) int32 { return 0 },
		enqueue:  func(uintptr, *audioBuffer, uint32, uintptr) int32 { return 0 },
		start:    func(uintptr, uintptr) int32 { return 0 },
		dispose:  func(uintptr, bool) int32 { return 0 },
	}

	s.shortcut = &shortcut{
		nativeVoice: n, ctx: ctx,
		begin: func() bool { return true },
		finish: func(pcm []byte, err error) {
			if err != nil && pcm != nil {
				t.Fatal("passed failed or cancelled audio to processor")
			}
			s.finished++
			s.captureErr = err
		},
		interrupt: func() { s.interrupted++ },
	}

	current = s.shortcut
	t.Cleanup(func() {
		if current == s.shortcut {
			s.close()
		}
		runQueued(0, 0, 0)
	})
	return s
}

func (s *simulatedShortcut) send(id uint64, kind uintptr) int32 {
	s.eventID = id
	return handleHotKey(0, kind, 0)
}

func TestEscapeCancelsCaptureThenProcessing(t *testing.T) {
	s := newSimulatedShortcut(t)
	s.send(hotKeyID, hotKeyDown)
	escape := s.escapeID
	if escape == 0 || len(s.keys) != 4 || s.clip == nil {
		t.Fatal("recording must bind Escape with either, both or neither modifier")
	}
	frame := []byte{0x00, 0x40, 0x00, 0x80}
	collectAudio(0, 1, &audioBuffer{data: &frame[0], size: 4, capacity: 4}, 0, 0, 0)
	if VoiceLevel() != 1 {
		t.Fatal("expected full scale for -32768")
	}
	collectAudio(0, 1, &audioBuffer{data: &frame[0], size: 2, capacity: 4}, 0, 0, 0)
	if VoiceLevel() != 0.5 {
		t.Fatal("expected latest frame peak")
	}
	s.send(escape, hotKeyDown)
	s.send(hotKeyID, hotKeyDown) // A repeat while still held must not restart.
	s.send(hotKeyID, hotKeyUp)
	if s.finished != 1 || s.captureErr != context.Canceled || s.interrupted != 0 || len(s.keys) != 0 || VoiceLevel() != 0 {
		t.Fatal("Escape did not discard the recording and release its keys")
	}

	s.send(hotKeyID, hotKeyDown)
	s.send(hotKeyID, hotKeyUp)
	if s.finished != 2 || s.captureErr != nil || len(s.keys) != 4 {
		t.Fatal("release must leave Escape available during processing")
	}
	if s.send(escape, hotKeyDown) == 0 {
		t.Fatal("accepted stale Escape from previous gesture")
	}
	s.send(s.escapeID, hotKeyUp)
	s.send(s.escapeID, hotKeyDown)
	if s.interrupted != 1 || s.finished != 2 || len(s.keys) != 0 || s.ctx.Err() != nil {
		t.Fatal("processing should be interrupted once without disabling push-to-talk")
	}
}

func TestVoiceHUDStopAndDelayedCompletion(t *testing.T) {
	s := newSimulatedShortcut(t)
	s.conflict = true
	s.send(hotKeyID, hotKeyDown)
	CancelVoiceCommand(t.Context()) // Different shortcut session.
	runQueued(0, 0, 0)
	if s.clip == nil || len(s.keys) != 3 {
		t.Fatal("lost recording or other keys after a single registration conflict")
	}
	CancelVoiceCommand(s.ctx)
	runQueued(0, 0, 0)
	if s.finished != 1 || s.captureErr != context.Canceled || len(s.keys) != 0 {
		t.Fatal("HUD stop did not cancel capture")
	}
	s.send(hotKeyID, hotKeyUp)
	EndVoiceCommand(s.ctx) // Delayed cleanup for the cancelled command.
	s.send(hotKeyID, hotKeyDown)
	s.send(hotKeyID, hotKeyUp)
	runQueued(0, 0, 0)
	if len(s.keys) != 3 || s.finished != 2 {
		t.Fatal("delayed cleanup disarmed a newer command")
	}
	EndVoiceCommand(s.ctx)
	runQueued(0, 0, 0)
	if len(s.keys) != 0 || s.interrupted != 0 {
		t.Fatal("normal completion did not release Escape")
	}
}

func TestEscapeReleasedOnFailureAndTeardown(t *testing.T) {
	s := newSimulatedShortcut(t)
	s.begin = func() bool { return false }
	s.send(hotKeyID, hotKeyDown)
	s.send(hotKeyID, hotKeyUp)
	if len(s.keys) != 0 || s.clip != nil {
		t.Fatal("rejected command registered Escape or started capture")
	}
	s.begin = func() bool { return true }
	s.send(hotKeyID, hotKeyDown)
	s.stop(errTimeout)
	s.send(hotKeyID, hotKeyUp)
	if s.captureErr != errTimeout || len(s.keys) != 0 {
		t.Fatal("recording timeout left Escape armed")
	}
	s.failInput = true
	s.send(hotKeyID, hotKeyDown)
	s.send(hotKeyID, hotKeyUp)
	if s.captureErr != errOpen || len(s.keys) != 0 {
		t.Fatal("microphone error left Escape armed")
	}
	s.failInput = false
	s.send(hotKeyID, hotKeyDown)
	s.send(hotKeyID, hotKeyUp)
	s.close()
	if len(s.keys) != 0 || current != nil {
		t.Fatal("shortcut teardown left Escape armed")
	}
}

func TestShouldYieldVoiceShortcutToBrowser(t *testing.T) {
	for _, id := range []string{
		"com.google.Chrome",
		"com.google.Chrome.canary",
		"org.mozilla.firefox",
		"one.webbrain.murshid",
		"com.brave.Browser",
		"company.thebrowser.Browser",
		"com.microsoft.edgemac",
	} {
		if !shouldYieldVoiceShortcutToBrowser(id) {
			t.Fatalf("expected %q to yield Ctrl+Shift+Space to browser overlay", id)
		}
	}
	for _, id := range []string{
		"",
		"com.apple.finder",
		"com.apple.Notes",
		"com.apple.Safari",
		"com.microsoft.VSCode",
		"one.webbrain.companion",
	} {
		if shouldYieldVoiceShortcutToBrowser(id) {
			t.Fatalf("expected %q to keep Companion Ctrl+Shift+Space active", id)
		}
	}
}

func TestBrowserFocusYieldsAndReclaimsHotKeyWithoutInterruptingActiveCommand(t *testing.T) {
	s := newSimulatedShortcut(t)
	var nextRef uintptr = 100
	s.nativeVoice.register = func(code, mods uint32, id uint64, _ uintptr, _ uint32, ref *uintptr) int32 {
		nextRef++
		*ref = nextRef
		s.keys[*ref] = code<<16 | mods
		return 0
	}
	s.nativeVoice.remove = func(uintptr) int32 { return 0 }
	s.handler = 1
	s.reclaimHotKey()
	if s.key == 0 || s.yielded {
		t.Fatal("expected initial hotkey registration")
	}

	// Switching to Chrome yields Ctrl+Shift+Space to the browser extension.
	s.syncBrowserYield("com.google.Chrome")
	if s.key != 0 || !s.yielded {
		t.Fatal("switching to Chrome must unregister Companion hotkey")
	}

	// Switching to Finder reclaims Ctrl+Shift+Space for Companion.
	s.syncBrowserYield("com.apple.finder")
	if s.key == 0 || s.yielded {
		t.Fatal("switching back to Finder must re-register Companion hotkey")
	}

	// Safari does not ship the in-page overlay, so Companion keeps the hotkey.
	s.syncBrowserYield("com.apple.Safari")
	if s.key == 0 || s.yielded {
		t.Fatal("Safari must keep Companion hotkey active")
	}

	// Switching into Firefox mid-command defers yield until EndVoiceCommand.
	s.send(hotKeyID, hotKeyDown)
	s.syncBrowserYield("org.mozilla.firefox")
	if s.key == 0 || s.clip == nil || !s.pendingYield {
		t.Fatal("browser switch during recording must defer yield without aborting")
	}
	s.send(hotKeyID, hotKeyUp)
	if s.key == 0 || !s.pendingYield {
		t.Fatal("browser switch during processing must keep deferring yield until completion")
	}
	EndVoiceCommand(s.ctx)
	runQueued(0, 0, 0)
	if s.key != 0 || !s.yielded || s.pendingYield {
		t.Fatal("deferred browser yield did not release hotkey after command finished")
	}

	// Switching back to Notes reclaims the hotkey cleanly.
	s.syncBrowserYield("com.apple.Notes")
	if s.key == 0 || s.yielded {
		t.Fatal("switching to Notes after deferred yield did not reclaim hotkey")
	}
}
