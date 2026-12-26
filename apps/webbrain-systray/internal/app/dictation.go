package app

import (
	"context"
	"errors"
	"strings"
	"unicode"
)

// Only the original Whisper transcript can opt into literal insertion. A
// classifier returning "desktop" still enters the normal vision workflow.
func resolveSpokenCommand(ctx context.Context, transcript string, interpret func(context.Context, string) (string, error)) (voiceCommand, error) {
	if err := ctx.Err(); err != nil {
		return voiceCommand{}, err
	}
	command := parseVoice(transcript)
	if command.Type != "desktop" {
		return resolveVoice(ctx, transcript, interpret)
	}

	// parseVoice recognizes the address but folds whitespace. Keep the original
	// case, punctuation and internal spaces of the text being reviewed.
	fields := strings.Fields(transcript)
	task := strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(transcript), fields[0]))
	verb := strings.ToLower(fields[1])
	var literal string
	switch verb {
	case "type", "type,", "type:", "yaz", "yaz,", "yaz:":
		literal = strings.TrimSpace(strings.TrimPrefix(task, fields[1]))
	default:
		// Turkish also puts the verb last, e.g. “Masaüstü, Merhaba yaz.”
		last := fields[len(fields)-1]
		switch {
		case strings.HasPrefix(strings.ToLower(fields[0]), "masaüstü") && strings.EqualFold(strings.TrimSuffix(last, "."), "yaz"):
			literal = strings.TrimSpace(strings.TrimSuffix(task, last))
		case strings.TrimRight(verb, ":,.") == "type", strings.TrimRight(verb, ":,.") == "yaz":
			return voiceCommand{}, errors.New("invalid dictation command")
		default:
			return command, nil
		}
	}
	if literal == "" || strings.IndexFunc(transcript, unicode.IsControl) >= 0 {
		return voiceCommand{}, errors.New("dictate a single line of text")
	}
	return voiceCommand{Type: "dictate", Text: literal}, nil
}
