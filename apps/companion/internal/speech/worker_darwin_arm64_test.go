package speech

import (
	"testing"
	"unsafe"
)

func TestWhisperParamsLayout(t *testing.T) {
	// Verified with sizeof and offsetof from b5907 whisper.h on Apple Silicon.
	var p fullParams
	if unsafe.Sizeof(p) != 304 || unsafe.Offsetof(p.printProgress) != 25 ||
		unsafe.Offsetof(p.audioCtx) != 56 || unsafe.Offsetof(p.language) != 104 {
		t.Fatal("whisper_full_params does not match the pinned framework")
	}
}
