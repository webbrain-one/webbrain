//go:build windows && (amd64 || arm64)

package main

import (
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"os"
	"os/signal"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"time"
	"unsafe"

	"github.com/esokullu/webbrain-systray/internal/app"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
	"github.com/esokullu/webbrain-systray/internal/windictation"
	"golang.org/x/sys/windows"
)

var (
	consoleID  = regexp.MustCompile(`^[a-f0-9]{32}$`)
	errConsole = errors.New("use the WebBrain shortcut in a local PowerShell console with terminal titles enabled")
	user32     = windows.NewLazySystemDLL("user32.dll")
	getKey     = user32.NewProc("GetAsyncKeyState")
	getTitle   = user32.NewProc("GetWindowTextW")
)

// Run outside the proxy, app instance lock, account setup and log files.
// The speech manager spawns the current executable for local x64 inference.
func terminalHelper(args []string) (bool, error) {
	if len(args) == 1 && args[0] == "--whisper-worker" {
		return true, speech.Worker()
	}
	if len(args) == 0 || args[0] != "--terminal-dictation" {
		return false, nil
	}
	if len(args) != 2 || !consoleID.MatchString(args[1]) || !interactivePowerShell() {
		return true, errConsole
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	return true, dictateAtPrompt(ctx, args[1])
}

// Both input and diagnostics must be attached to the console. Only the
// process that launched this helper may own the private transcript pipe.
func interactivePowerShell() bool {
	var mode, owner uint32
	if os.Getenv("SSH_CONNECTION") != "" || os.Getenv("SSH_CLIENT") != "" ||
		windows.GetConsoleMode(windows.Stdin, &mode) != nil || windows.GetConsoleMode(windows.Stderr, &mode) != nil ||
		windows.GetNamedPipeServerProcessId(windows.Stdout, &owner) != nil || owner == 0 || int(owner) != os.Getppid() {
		return false
	}
	var clients [32]uint32
	count, _, _ := windows.NewLazySystemDLL("kernel32.dll").NewProc("GetConsoleProcessList").Call(
		uintptr(unsafe.Pointer(&clients[0])), uintptr(len(clients)))
	if count > uintptr(len(clients)) || !slices.Contains(clients[:count], owner) {
		return false
	}
	parent, err := windows.OpenProcess(windows.PROCESS_QUERY_LIMITED_INFORMATION, false, owner)
	if err != nil {
		return false
	}
	defer windows.CloseHandle(parent)
	var file [1024]uint16
	n := uint32(len(file))
	if windows.QueryFullProcessImageName(parent, 0, &file[0], &n) != nil {
		return false
	}
	name := filepath.Base(windows.UTF16ToString(file[:n]))
	return strings.EqualFold(name, "pwsh.exe") || strings.EqualFold(name, "powershell.exe")
}

// A one-use marker in the active tab title binds this gesture to the actual
// PowerShell tab. GetConsoleWindow alone is insufficient under ConPTY.
func activePrompt(window windows.HWND, marker string) bool {
	if window == 0 || windows.GetForegroundWindow() != window || !windows.IsWindowVisible(window) {
		return false
	}
	var title [512]uint16
	n, _, _ := getTitle.Call(uintptr(window), uintptr(unsafe.Pointer(&title[0])), uintptr(len(title)))
	return n > 0 && strings.Contains(windows.UTF16ToString(title[:n]), marker)
}

func heldKey(key uintptr) bool {
	state, _, _ := getKey.Call(key)
	return state&0x8000 != 0
}

func dictateAtPrompt(ctx context.Context, marker string) error {
	window := windows.GetForegroundWindow()
	active := func() bool { return activePrompt(window, marker) && !heldKey(0x1b) }
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	choice, err := settings.ReadSpeechEngine()
	if err != nil {
		return err
	}
	engine := speech.New(ctx, func() {})
	defer engine.CloseIdleWorker()
	native := engine.Native(choice)
	if !native.Ready() {
		return speech.ErrMissing
	}

	// Require a fresh Ctrl press after the PSReadLine chord has been released.
	// Ignore AltGr and never read the shell input buffer.
	tick := time.NewTicker(15 * time.Millisecond)
	defer tick.Stop()
	armed := false
	startBy := time.Now().Add(7 * time.Second)
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-tick.C:
			if heldKey(0x1b) {
				return context.Canceled
			}
			if !activePrompt(window, marker) {
				return errConsole
			}
			if time.Now().After(startBy) {
				return context.Canceled
			}
			if !heldKey(0x11) {
				armed = !heldKey(0x10) && !heldKey(0x78)
				continue
			}
			if !armed || heldKey(0x12) {
				continue
			}
		}
		break
	}

	release := make(chan struct{})
	done := make(chan error, 1)
	var line string
	go func(released <-chan struct{}) {
		if choice == settings.Whisper {
			go native.Prepare(ctx)
		}
		pcm, err := tray.RecordDictation(ctx, released)
		if err == nil {
			err = app.LocalDictation(ctx, pcm, native.Transcribe, func(_ context.Context, text string) error {
				if !windictation.Literal(text) {
					return windictation.ErrText
				}
				line = text
				return nil
			})
		}
		done <- err
	}(release)
	var expires, cancelBy time.Time
	for {
		select {
		case err := <-done:
			if err != nil {
				return err
			}
			if ctx.Err() != nil || !active() {
				return context.Canceled
			}
			if !time.Now().Before(expires) {
				return errors.New("dictation expired. Try again")
			}
			// An ASCII frame also survives Windows PowerShell 5.1 code pages.
			_, err = fmt.Fprint(os.Stdout, "WB1:"+base64.StdEncoding.EncodeToString([]byte(line)))
			return err
		case <-ctx.Done():
			// Let WinMM return the input buffer before exiting.
			select {
			case <-done:
			case <-time.After(2 * time.Second):
			}
			return ctx.Err()
		case <-tick.C:
			if !active() || (!cancelBy.IsZero() && !time.Now().Before(cancelBy)) {
				cancel()
				continue
			}
			if release != nil && !heldKey(0x11) {
				released := time.Now()
				expires = released.Add(15 * time.Second)
				cancelBy = released.Add(native.Timeout(15 * time.Second))
				close(release)
				release = nil
			}
		}
	}
}
