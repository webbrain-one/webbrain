package speech

import (
	"os"
	"slices"
	"strings"
	"testing"
)

func TestWhisperCLIStdio(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	for _, language := range []string{"auto", "tr"} {
		t.Run(language, func(t *testing.T) {
			// Pin the non-dash basename and the absence of file output flags.
			want := []string{"-m", modelPath(), "-l", language, "-np", "-nt", "-of", "stdout", "-f", "-"}
			if got := command(t.Context(), language).Args[1:]; !slices.Equal(got, want) {
				t.Fatalf("whisper-cli arguments = %q, want %q", got, want)
			}
		})
	}
}

// Use a local spoken sample and an already installed model. As in
// test/dictation-installed.mjs, TEST_SPEECH_WAV must be mono PCM16 at 16 kHz.
func TestWhisperCLIRealSpeech(t *testing.T) {
	sample := os.Getenv("TEST_SPEECH_WAV")
	if appleSilicon || sample == "" {
		t.Skip("requires whisper-cli and TEST_SPEECH_WAV")
	}
	wav, err := os.ReadFile(sample)
	if err != nil {
		t.Fatal(err)
	}
	m := New(t.Context(), func() {})
	text, err := m.Transcribe(t.Context(), wav, "auto")
	if err != nil {
		t.Fatal(err)
	}
	if strings.TrimSpace(text) == "" {
		t.Fatal("Whisper succeeded but returned no transcript for the speech sample")
	}
}
