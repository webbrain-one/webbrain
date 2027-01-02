package desktop

import "strings"

// ValidLiveText applies the same local sensitivity and input limits before
// an utterance can be displayed, queued, or forwarded to a provider.
func ValidLiveText(text string) bool { return safeSpeech(text) }

// IsLiveControl recognizes only the opening verb (or Turkish suffix). The
// complete grammar, target checks and review still run inside RunLive.
func IsLiveControl(text string) bool {
	s := normalizeName(text)
	s = strings.TrimRight(s, ".!?")
	s = strings.TrimPrefix(strings.TrimPrefix(s, "please "), "lütfen ")
	kind, _ := liveVerb(s)
	return kind != ""
}
