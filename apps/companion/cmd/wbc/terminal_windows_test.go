//go:build windows && (amd64 || arm64)

package main

import (
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

func TestTerminalDictationRejectsPipedInvocation(t *testing.T) {
	if os.Getenv("WBC_PIPE_TEST") == "1" {
		handled, err := terminalHelper([]string{"--terminal-dictation", strings.Repeat("a", 32)})
		if !handled || !errors.Is(err, errConsole) {
			os.Exit(2)
		}
		os.Exit(0)
	}
	cmd := exec.Command(os.Args[0], "-test.run=^TestTerminalDictationRejectsPipedInvocation$")
	cmd.Env = append(os.Environ(), "WBC_PIPE_TEST=1")
	cmd.Stdin = strings.NewReader("Ctrl")
	if out, err := cmd.Output(); err != nil || len(out) != 0 {
		t.Fatalf("redirected child: %q, %v", out, err)
	}
}

func TestTerminalDictationRequiresMarker(t *testing.T) {
	for _, args := range [][]string{
		{"--terminal-dictation"}, {"--terminal-dictation", "anything"},
		{"--terminal-dictation", strings.Repeat("a", 32), "extra"},
	} {
		if handled, err := terminalHelper(args); !handled || !errors.Is(err, errConsole) {
			t.Fatalf("accepted %q", args)
		}
	}
	for _, args := range [][]string{nil, {"serve"}, {"--version"}} {
		if handled, _ := terminalHelper(args); handled {
			t.Fatalf("intercepted %q", args)
		}
	}
}

// Only the test executable can return this synthetic frame. The real binding
// launches it with CreateProcess via .NET, inheriting console stdin + stderr.
func TestMain(m *testing.M) {
	if os.Getenv("WB_TEST_WINDOWS_DICTATION") == "1" && len(os.Args) == 3 &&
		os.Args[1] == "--terminal-dictation" && os.Args[2] == strings.Repeat("a", 32) {
		if !interactivePowerShell() {
			os.Exit(2)
		}
		_, _ = os.Stdout.WriteString("WB1:Y29uc29sZSBvaw==")
		return
	}
	os.Exit(m.Run())
}

func TestTerminalDictationPowerShellHandoff(t *testing.T) {
	if os.Getenv("WB_TEST_WINDOWS_DICTATION") != "1" {
		t.Skip("requires a dedicated Windows test console")
	}
	pwsh, err := exec.LookPath("pwsh.exe")
	if err != nil {
		t.Fatal(err)
	}
	probe, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	script, err := filepath.Abs("../../packaging/windows/Test-WebBrainDictation.ps1")
	if err != nil {
		t.Fatal(err)
	}
	args := []string{pwsh, "-NoProfile", "-NonInteractive", "-File", script, "-Probe", probe}
	cmd, err := windows.UTF16PtrFromString(windows.ComposeCommandLine(args))
	if err != nil {
		t.Fatal(err)
	}
	// No inherited stdio or STARTF_USESTDHANDLES. Allocate a private
	// console for this test, independent of the CI runner's pipes.
	var info windows.StartupInfo
	info.Cb = uint32(unsafe.Sizeof(info))
	info.Flags, info.ShowWindow = windows.STARTF_USESHOWWINDOW, windows.SW_HIDE
	var process windows.ProcessInformation
	if err := windows.CreateProcess(nil, cmd, nil, nil, false, windows.CREATE_NEW_CONSOLE, nil, nil, &info, &process); err != nil {
		t.Fatal(err)
	}
	defer windows.CloseHandle(process.Process)
	defer windows.CloseHandle(process.Thread)
	if result, err := windows.WaitForSingleObject(process.Process, uint32(30*time.Second/time.Millisecond)); err != nil || result != windows.WAIT_OBJECT_0 {
		_ = windows.TerminateProcess(process.Process, 1)
		t.Fatalf("PowerShell probe timed out: %v", err)
	}
	var status uint32
	if err := windows.GetExitCodeProcess(process.Process, &status); err != nil || status != 0 {
		t.Fatalf("PowerShell handoff failed, exit %d: %v", status, err)
	}
}
