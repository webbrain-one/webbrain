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

func TestCommandWindow(t *testing.T) {
	for _, tc := range []struct {
		command bool
		samples int
		window  int32
	}{
		{false, 16000, 0},
		{true, 16000, 768},
		{true, 5 * 16000, 768},
		{true, 5*16000 + 1, 0},
		{true, 60 * 16000, 0},
	} {
		j := job{Command: tc.command, WAV: canonicalWAV(tc.samples), Language: "auto"}
		if got := j.audioContext(); got != tc.window {
			t.Errorf("command=%v samples=%d got %d want %d", tc.command, tc.samples, got, tc.window)
		}
	}
}

func TestRetryCommand(t *testing.T) {
	for text, want := range map[string]bool{
		"": true, "  ": true,
		"Önceki sekme.":                 false,
		"Önceki sekme. Önceki sekme.":   true,
		"Next tab. Next tab. Next tab.": true,
		"Click click here.":             false,
		"Open Notes and open Calendar.": false,
		"次のタブに切り替えてください。":               false,
	} {
		if retryCommand(text) != want {
			t.Errorf("unexpected retry for %q", text)
		}
	}
}
