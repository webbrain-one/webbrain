package tray

import "testing"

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
