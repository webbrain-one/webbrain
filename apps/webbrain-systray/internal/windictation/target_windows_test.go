//go:build windows && (amd64 || arm64)

package windictation

import (
	"context"
	"crypto/rand"
	"errors"
	"os"
	"os/exec"
	"runtime"
	"testing"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

func TestClosedOrCancelledTarget(t *testing.T) {
	closed := new(Target)
	closed.Close()
	if !errors.Is(closed.Insert(t.Context(), "hello"), ErrChanged) {
		t.Fatal("closed target accepted")
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if _, err := Pin(ctx); !errors.Is(err, context.Canceled) {
		t.Fatal(err)
	}
	invalid := new(Target)
	if !errors.Is(invalid.Insert(t.Context(), "hello\r"), ErrText) || !errors.Is(invalid.Insert(t.Context(), "hello"), ErrChanged) {
		t.Fatal("invalid input did not consume the gesture")
	}
}

const fixtureTitle = "WebBrain isolated native editor fixture"
const fixtureMode = 0x8001 // WM_APP + 1, intercepted only by the test window's pump.
const (
	normal = iota
	masked
	disabled
	hung
)

// Run only on an isolated test desktop. The helper owns the only window this
// test may modify, and the main process must discover its caret via Pin.
func TestNativeDictation(t *testing.T) {
	if os.Getenv("WB_TEST_WINDOWS_DICTATION") != "1" {
		t.Skip("requires an isolated Windows desktop")
	}
	if class := os.Getenv("WB_TEST_EDITOR_CHILD"); class != "" {
		runEditor(t, class)
		return
	}
	for _, class := range []string{"SingleLine", "Edit", "RICHEDIT50W"} {
		t.Run(class, func(t *testing.T) { testEditor(t, class) })
	}
}

func testEditor(t *testing.T, class string) {
	eventName := "WebBrainEditor" + rand.Text()
	ready, err := windows.CreateEvent(nil, 0, 0, windows.StringToUTF16Ptr(eventName))
	if err != nil {
		t.Fatal(err)
	}
	defer windows.CloseHandle(ready)
	ctx, cancel := context.WithTimeout(t.Context(), 15*time.Second)
	defer cancel()
	child := exec.CommandContext(ctx, os.Args[0], "-test.run=^TestNativeDictation$")
	child.Env = append(os.Environ(), "WB_TEST_EDITOR_CHILD="+class, "WB_TEST_EDITOR_EVENT="+eventName)
	child.Stderr = os.Stderr
	child.Stdout = os.Stdout
	if err := child.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() { _ = child.Process.Kill(); _ = child.Wait() }()
	pid := uint32(child.Process.Pid)
	var target *Target
	for deadline := time.Now().Add(8 * time.Second); time.Now().Before(deadline); {
		if f, ok := foreground(); ok && f.pid == pid {
			target, _ = Pin(ctx)
			if target != nil && target.pinned.pid == pid && target.pinned.title == fixtureTitle && target.pinned.at == 2 {
				break
			}
		}
		time.Sleep(50 * time.Millisecond)
	}
	if target == nil || target.pinned.pid != pid || target.pinned.title != fixtureTitle || target.pinned.at != 2 {
		t.Fatal("could not pin the fixture editor at its initial caret")
	}
	defer target.Close()
	field := target.pinned.field
	edit := func(msg, w, l uintptr) {
		var p uint32
		if _, err := windows.GetWindowThreadProcessId(field, &p); err != nil || p != pid {
			t.Fatal("fixture lost")
		}
		var result uintptr
		ok, _, _ := sendTimeout.Call(uintptr(field), msg, w, l, sendFlags, 200, uintptr(unsafe.Pointer(&result)))
		if ok == 0 {
			t.Fatal("fixture message failed")
		}
	}
	const emSetSel = 0x00B1
	atPress := AtPress()
	edit(emSetSel, 1, 1)
	if _, err := atPress(ctx); !errors.Is(err, ErrChanged) {
		t.Fatalf("retargeted a queued press: %v", err)
	}
	if err := target.Insert(ctx, "stale"); !errors.Is(err, ErrChanged) {
		t.Fatalf("moved caret: %v", err)
	}
	edit(emSetSel, 0, 2)
	if _, err := Pin(ctx); !errors.Is(err, ErrTarget) {
		t.Fatalf("selection: %v", err)
	}
	edit(emSetSel, 2, 2)
	live, err := AtPress()(ctx)
	if err != nil || live.pinned.field != field || live.pinned.pid != pid || live.pinned.title != fixtureTitle {
		t.Fatalf("repin: %v", err)
	}
	defer live.Close()
	const sentence = "Kuzey kapısında buluşalım. 🌍"
	began := time.Now()
	if err := live.Insert(ctx, sentence); err != nil {
		elapsed := time.Since(began)
		pos, gotCaret := caret(ctx, field)
		count, gotLength := query(ctx, field, wmGetTextLength)
		t.Fatalf("fixture insert after %s: %v (caret %d valid %v, length %d valid %v)", elapsed, err, pos, gotCaret, count, gotLength)
	}
	if !errors.Is(live.Insert(ctx, "again"), ErrChanged) {
		t.Fatal("reused target")
	}
	var buffer [128]uint16
	var copied uintptr
	ok, _, _ := sendTimeout.Call(uintptr(field), 0x000D, uintptr(len(buffer)), uintptr(unsafe.Pointer(&buffer[0])),
		sendFlags, 200, uintptr(unsafe.Pointer(&copied)))
	if ok == 0 || windows.UTF16ToString(buffer[:]) != "A "+sentence+" B" {
		t.Fatal("text was not inserted at the original caret")
	}
	edit(0x0304, 0, 0) // WM_UNDO
	if n, ok := query(ctx, field, wmGetTextLength); !ok || n != 4 {
		t.Fatal("undo failed")
	}

	mode := func(state uintptr) {
		t.Helper()
		var p uint32
		if _, err := windows.GetWindowThreadProcessId(target.pinned.root, &p); err != nil || p != pid {
			t.Fatal("fixture lost")
		}
		sent, _, _ := user32.NewProc("PostMessageW").Call(uintptr(target.pinned.root), fixtureMode, state, 0)
		if sent == 0 {
			t.Fatal("could not set fixture mode")
		}
		if status, err := windows.WaitForSingleObject(ready, 3000); err != nil || status != windows.WAIT_OBJECT_0 {
			t.Fatal("helper did not switch modes")
		}
	}
	mode(normal)
	edit(0x00CF, 1, 0) // EM_SETREADONLY
	if _, err := Pin(ctx); !errors.Is(err, ErrTarget) {
		t.Fatalf("read-only: %v", err)
	}
	edit(0x00CF, 0, 0)
	for _, state := range []uintptr{masked, disabled} {
		mode(state)
		if _, err := Pin(ctx); !errors.Is(err, ErrTarget) {
			t.Fatalf("masked or disabled: %v", err)
		}
		mode(normal)
	}
	restored, err := Pin(ctx)
	if err != nil || restored.pinned.field != field || restored.pinned.pid != pid {
		t.Fatalf("could not restore editor: %v", err)
	}
	defer restored.Close()
	mode(hung)
	start := time.Now()
	if _, err := Pin(ctx); err == nil || time.Since(start) > 750*time.Millisecond {
		t.Fatalf("unresponsive editor check: %s, %v", time.Since(start), err)
	}
}

func runEditor(t *testing.T, class string) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if class == "RICHEDIT50W" {
		if err := windows.NewLazySystemDLL("Msftedit.dll").Load(); err != nil {
			t.Fatal(err)
		}
	}
	ready, err := windows.OpenEvent(windows.EVENT_MODIFY_STATE, false, windows.StringToUTF16Ptr(os.Getenv("WB_TEST_EDITOR_EVENT")))
	if err != nil {
		t.Fatal(err)
	}
	defer windows.CloseHandle(ready)
	create := user32.NewProc("CreateWindowExW")
	window := func(class, text string, style, parent uintptr) uintptr {
		h, _, err := create.Call(0, uintptr(unsafe.Pointer(windows.StringToUTF16Ptr(class))),
			uintptr(unsafe.Pointer(windows.StringToUTF16Ptr(text))), style, 20, 20, 540, 160, parent, 0, 0, 0)
		if h == 0 {
			t.Fatal(err)
		}
		return h
	}
	root := window("Static", fixtureTitle, 0x10CF0000, 0)
	password := window("Edit", "", wsChild|esPassword|0x10800000, root)
	style := uintptr(wsChild | esMultiline | 0x10800000)
	if class == "SingleLine" {
		class = "Edit"
		style = wsChild | 0x10800080 // ES_AUTOHSCROLL
	}
	field := window(class, "A  B", style, root)
	user32.NewProc("SetForegroundWindow").Call(root)
	user32.NewProc("SetFocus").Call(field)
	user32.NewProc("SendMessageW").Call(field, 0x00B1, 2, 2)
	getMessage := user32.NewProc("GetMessageW")
	dispatch := user32.NewProc("DispatchMessageW")
	var msg struct {
		hwnd           windows.HWND
		message        uint32
		wParam, lParam uintptr
		time           uint32
		x, y           int32
		private        uint32
	}
	for {
		ok, _, _ := getMessage.Call(uintptr(unsafe.Pointer(&msg)), 0, 0, 0)
		if int32(ok) <= 0 {
			return
		}
		if msg.message == fixtureMode {
			switch msg.wParam {
			case normal:
				user32.NewProc("EnableWindow").Call(field, 1)
				user32.NewProc("SetFocus").Call(field)
				user32.NewProc("SendMessageW").Call(field, 0x00B1, 2, 2)
			case masked:
				user32.NewProc("SetFocus").Call(password)
			case disabled:
				user32.NewProc("EnableWindow").Call(field, 0)
			}
			if err := windows.SetEvent(ready); err != nil {
				t.Fatal(err)
			}
			if msg.wParam == hung {
				time.Sleep(5 * time.Second)
			}
			continue
		}
		dispatch.Call(uintptr(unsafe.Pointer(&msg)))
	}
}
