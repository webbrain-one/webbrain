package app

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
	"golang.org/x/sys/unix"
)

var errClipCancelled = errors.New("dictation cancelled")

// ZLE keeps its terminal foreground, unbuffered and without echo. Do not
// change its modes or use a pipe, file, background process or remote session.
func lineEditor(fd int) bool {
	term, err := unix.IoctlGetTermios(fd, unix.TIOCGETA)
	if err != nil || term.Lflag&(unix.ICANON|unix.ECHO) != 0 {
		return false
	}
	pgrp, err := unix.IoctlGetInt(fd, unix.TIOCGPGRP)
	return err == nil && pgrp == unix.Getpgrp() && os.Getenv("SSH_TTY") == "" && os.Getenv("SSH_CONNECTION") == ""
}

func pendingKey(fd, ms int) bool {
	// Darwin reports POLLNVAL for /dev/tty even when it is readable.
	var read unix.FdSet
	read.Set(fd)
	timeout := unix.NsecToTimeval(int64(ms) * int64(time.Millisecond))
	n, err := unix.Select(fd+1, &read, nil, nil, &timeout)
	return n > 0 || (err != nil && err != unix.EINTR)
}

// Read a single control key, never the command line. Only Space finishes
// recording. Escape, Return, a lost terminal and the one-minute limit cancel.
func finishOnSpace(ctx context.Context, fd int) error {
	for ctx.Err() == nil && lineEditor(fd) {
		if !pendingKey(fd, 50) {
			continue
		}
		if readFinishKey(fd) {
			return nil
		}
		break
	}
	return errClipCancelled
}

func readFinishKey(fd int) bool {
	var key [1]byte
	n, err := unix.Read(fd, key[:])
	return err == nil && n == 1 && key[0] == ' '
}

func terminalText(text string) (string, error) {
	text = strings.Trim(text, " ")
	switch strings.ToUpper(text) {
	case "", "...", "…", "[BLANK_AUDIO]", "[SILENCE]", "(SILENCE)", "[MUSIC]", "(MUSIC)":
		return "", errors.New("no speech detected")
	}
	if len(text) > 4096 || !utf8.ValidString(text) || strings.ContainsFunc(text, func(r rune) bool {
		return !unicode.IsPrint(r)
	}) {
		return "", errors.New("expected one printable line of speech")
	}
	return text, nil
}

// TerminalDictation runs in an isolated invocation of the signed Mac app.
// The only stdout payload is the completed transcript, without a newline.
func TerminalDictation(ctx context.Context, in *os.File, out, status io.Writer) error {
	fd := int(in.Fd())
	if !lineEditor(fd) || pendingKey(fd, 0) {
		return errors.New("use the dictation shortcut at a local zsh prompt")
	}
	choice, err := settings.ReadSpeechEngine()
	if err != nil {
		return err
	}
	engine := speech.New(ctx, func() {})
	native := engine.Native(choice)
	if !native.Ready() {
		return errors.New("install Whisper in Companion under Models → Offline dictation")
	}
	// The initial model verification can take long enough for a cancellation.
	if ctx.Err() != nil || !lineEditor(fd) || pendingKey(fd, 0) {
		return errClipCancelled
	}
	defer engine.CloseIdleWorker()
	pcm, err := tray.RecordTerminal(ctx, func(recording context.Context) error {
		fmt.Fprintln(status, "WebBrain listening · Space to finish · Esc to cancel")
		if choice == settings.Whisper {
			go native.Prepare(recording)
		}
		return finishOnSpace(recording, fd)
	})
	if err != nil {
		return err
	}
	wav := voiceWAV(pcm)
	if wav == nil {
		return errors.New("no speech detected")
	}
	expires := time.Now().Add(time.Minute)
	ctx, cancel := context.WithTimeout(ctx, native.Timeout(time.Minute))
	defer cancel()
	if choice == settings.TinyASR {
		fmt.Fprintln(status, "Transcribing on this Mac · TinyASR downloads new languages on first use · Esc to cancel")
		go func() {
			tick := time.NewTicker(50 * time.Millisecond)
			defer tick.Stop()
			for {
				select {
				case <-ctx.Done():
					return
				case <-tick.C:
					if !lineEditor(fd) || pendingKey(fd, 0) {
						cancel()
						return
					}
				}
			}
		}()
	} else {
		fmt.Fprintln(status, "Transcribing on this Mac…")
	}
	text, err := native.Transcribe(ctx, wav, "auto")
	if ctx.Err() != nil || !lineEditor(fd) || pendingKey(fd, 0) {
		return errClipCancelled
	}
	if err != nil {
		if choice == settings.TinyASR {
			return err
		}
		return errors.New("local transcription failed")
	}
	if !time.Now().Before(expires) {
		return errors.New("dictation expired. Try again")
	}
	text, err = terminalText(text)
	if err != nil {
		return err
	}
	_, err = io.WriteString(out, text)
	return err
}
