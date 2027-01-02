package speech

import (
	"slices"
	"strings"
	"unicode"
)

func (j job) audioContext() int32 {
	return j.audioContextFor(appleSilicon)
}

// Whisper encodes 20 ms per position. Leave some silence in the 7.68 s
// and 15.36 s windows. Zero selects the model's full context.
func (j job) audioContextFor(apple bool) int32 {
	const bytesPerSecond = 16000 * 2 // validated mono PCM16
	size := len(j.WAV) - 44
	switch {
	case size <= 0:
		return 0
	case j.Command || (apple && !j.Preview):
		// Longer dictation can repeat just the last sentence in a short
		// window, which the whole-transcript retry cannot detect. Use the
		// command cutoff for Apple Silicon finals and keep previews fast.
		if size <= 5*bytesPerSecond {
			return 768
		}
		return 0
	case !apple && size <= 6*bytesPerSecond:
		// Smaller windows on Apple Silicon made the pinned turbo model
		// repeat or drop words in some multilingual recordings.
		return 384
	case size <= 12*bytesPerSecond:
		return 768
	default:
		return 0
	}
}

// Retry with full context for empty, punctuation-only or looping output.
// Keep the transcript intact in case the speaker intended the repetition.
func retryShortTranscript(text string) bool {
	if !strings.ContainsFunc(text, func(r rune) bool {
		return !unicode.IsSpace(r) && !unicode.IsPunct(r)
	}) {
		return true
	}
	words := strings.Fields(text)
	for n := 1; n <= len(words)/2; n++ {
		if len(words)%n == 0 && slices.Equal(words[n:], words[:len(words)-n]) {
			return true
		}
	}
	return false
}
