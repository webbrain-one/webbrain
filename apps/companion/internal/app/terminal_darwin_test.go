package app

import (
	"bytes"
	"context"
	"os"
	"strings"
	"testing"

	"golang.org/x/sys/unix"
)

func TestTerminalTextIsOnePrintableLine(t *testing.T) {
	for _, text := range []string{
		"", "  ", "[BLANK_AUDIO]", "(silence)", "[Music]", "…", "a\nb", "clear\r",
		"\x1b[2J", "\t", "\x00", "a\u0085b", "a\u2028b", "a\u2029b", "a\u202eb",
		"a\u200bb", "bad\xff", strings.Repeat("a", 4097),
	} {
		if got, err := terminalText(text); err == nil || got != "" {
			t.Errorf("accepted unsafe or empty text %q", text)
		}
	}
	for _, text := range []string{"Bir çay, lütfen.", "東京", "$(printf hello) && whoami; $HOME", "next tab", "open Finder"} {
		if got, err := terminalText(" " + text + " "); err != nil || got != text {
			t.Errorf("changed text %q to %q (%v)", text, got, err)
		}
	}
}

func TestTerminalDictationRejectsRedirectedInput(t *testing.T) {
	reader, writer, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	defer writer.Close()
	var out, status bytes.Buffer
	if err := TerminalDictation(t.Context(), reader, &out, &status); err == nil || out.Len() != 0 || status.Len() != 0 {
		t.Fatalf("expected early refusal with no output, got %v, %q, %q", err, out.String(), status.String())
	}
}

func TestTerminalFinishKey(t *testing.T) {
	t.Setenv("SSH_TTY", "")
	t.Setenv("SSH_CONNECTION", "")
	for _, key := range []byte{' ', '\x1b', '\r', '\n', 'a'} {
		reader, writer, err := os.Pipe()
		if err != nil {
			t.Fatal(err)
		}
		if _, err := writer.Write([]byte{key}); err != nil {
			t.Fatal(err)
		}
		if !pendingKey(int(reader.Fd()), 0) {
			t.Fatal("missed pending input")
		}
		if ok := readFinishKey(int(reader.Fd())); ok != (key == ' ') {
			t.Errorf("finish %q = %v", key, ok)
		}
		reader.Close()
		writer.Close()
	}
	if lineEditor(-1) {
		t.Fatal("invalid terminal")
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if finishOnSpace(ctx, unix.Stdin) == nil {
		t.Fatal("cancelled context accepted")
	}
}
