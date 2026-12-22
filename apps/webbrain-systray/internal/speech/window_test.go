package speech

import "testing"

func TestAudioContext(t *testing.T) {
	const second = 16000
	for _, tc := range []struct {
		command    bool
		samples    int
		cli, apple int32
	}{
		{true, second, 768, 768},
		{true, 5 * second, 768, 768},
		{true, 5*second + 1, 0, 0},
		{true, 60 * second, 0, 0},
		{false, second, 384, 768},
		{false, 6 * second, 384, 768},
		{false, 6*second + 1, 768, 768},
		{false, 12 * second, 768, 768},
		{false, 12*second + 1, 0, 0},
		{false, 60 * second, 0, 0},
	} {
		j := job{Command: tc.command, WAV: NewWAV(tc.samples), Language: "auto"}
		for _, apple := range []bool{false, true} {
			want := tc.cli
			if apple {
				want = tc.apple
			}
			if got := j.audioContextFor(apple); got != want {
				t.Errorf("apple=%v command=%v samples=%d got %d want %d", apple, tc.command, tc.samples, got, want)
			}
			if apple == appleSilicon && j.audioContext() != want {
				t.Errorf("native window for command=%v samples=%d got %d want %d", tc.command, tc.samples, j.audioContext(), want)
			}
		}
	}
}

func TestRetryShortTranscript(t *testing.T) {
	for text, want := range map[string]bool{
		"":                              true,
		" \t\n\u00a0":                   true,
		"...":                           true,
		" 。 …！\n":                       true,
		"Önceki sekme.":                 false,
		"Önceki sekme. Önceki sekme.":   true,
		"Next tab. Next tab. Next tab.": true,
		"\tNext tab.\nNext  tab.  ":     true,
		"Next tab. Next tab. Please.":   false,
		"Click click here.":             false,
		"Open Notes and open Calendar.": false,
		"次のタブに切り替えてください。": false,
		"42!": false,
	} {
		if got := retryShortTranscript(text); got != want {
			t.Errorf("retryShortTranscript(%q) = %v, want %v", text, got, want)
		}
	}
}
