//go:build windows && (amd64 || arm64)

package windictation

import (
	"context"
	"errors"
	"path/filepath"
	"sync/atomic"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

var (
	ErrTarget      = errors.New("Place the cursor in an editable text area with no selection, then try again.")
	ErrChanged     = errors.New("The window or cursor changed. Dictate again.")
	ErrText        = errors.New("Use up to 500 characters of non-sensitive text on one line.")
	ErrUnconfirmed = errors.New("Could not verify the insertion. Check the text before trying again.")

	user32          = windows.NewLazySystemDLL("user32.dll")
	getAncestor     = user32.NewProc("GetAncestor")
	getWindowLong   = user32.NewProc("GetWindowLongW")
	getWindowText   = user32.NewProc("GetWindowTextW")
	isWindowEnabled = user32.NewProc("IsWindowEnabled")
	sendTimeout     = user32.NewProc("SendMessageTimeoutW")
)

const (
	wmGetTextLength   = 0x000E
	emGetSel          = 0x00B0
	emReplaceSel      = 0x00C2
	emGetPasswordChar = 0x00D2
	emGetLimitText    = 0x00D5
	// SMTO_BLOCK | SMTO_ABORTIFHUNG | SMTO_ERRORONEXIT. Never retry a
	// timed-out edit: the receiver may still have executed it.
	sendFlags = 0x01 | 0x02 | 0x20
)

type focus struct {
	root, field windows.HWND
	thread, pid uint32
	caret       windows.Rect
}

func foreground() (focus, bool) {
	var info windows.GUIThreadInfo
	info.Size = uint32(unsafe.Sizeof(info))
	if windows.GetGUIThreadInfo(0, &info) != nil || info.Active == 0 || info.Active != windows.GetForegroundWindow() ||
		info.Focus == 0 || info.Focus == info.Active || info.Flags&^1 != 0 ||
		info.Capture != 0 || info.MoveSize != 0 || info.MenuOwner != 0 ||
		info.CaretHandle != info.Focus || info.CaretRect.Bottom <= info.CaretRect.Top {
		return focus{}, false
	}
	f := focus{root: info.Active, field: info.Focus, caret: info.CaretRect}
	var pid uint32
	f.thread, _ = windows.GetWindowThreadProcessId(f.root, &f.pid)
	thread, _ := windows.GetWindowThreadProcessId(f.field, &pid)
	return f, f.thread != 0 && pid != 0 && pid != windows.GetCurrentProcessId() && thread == f.thread && pid == f.pid
}

type snapshot struct {
	focus
	started           windows.Filetime
	title, class      string
	style             uint32
	at, length, limit uintptr
}

// Target represents a single push-to-talk gesture, including the caret at
// key-down. A failed or uncertain insertion always requires another gesture.
type Target struct {
	pinned snapshot
	done   atomic.Bool
}

// AtPress binds the foreground process, focused window and system caret
// synchronously on WM_HOTKEY. The worker does the potentially blocking
// editor checks. It must never adopt a new destination while queued.
func AtPress() func(context.Context) (*Target, error) {
	original, ok := foreground()
	return func(ctx context.Context) (*Target, error) {
		if !ok {
			return nil, ErrTarget
		}
		t, err := Pin(ctx)
		if err != nil {
			return nil, err
		}
		if t.pinned.focus != original {
			t.Close()
			return nil, ErrChanged
		}
		return t, nil
	}
}

func Pin(ctx context.Context) (*Target, error) {
	ctx, cancel := context.WithTimeout(ctx, 150*time.Millisecond)
	defer cancel()
	s, ok := inspect(ctx)
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	if !ok {
		return nil, ErrTarget
	}
	return &Target{pinned: s}, nil
}

func (t *Target) Close() { t.done.Store(true) }

func (t *Target) Insert(ctx context.Context, text string) error {
	if t == nil || t.done.Swap(true) {
		return ErrChanged
	}
	if !literal(text) {
		return ErrText
	}
	buf, err := windows.UTF16FromString(text)
	if err != nil {
		return ErrText
	}
	n := uintptr(len(buf) - 1)
	ctx, cancel := context.WithTimeout(ctx, 1500*time.Millisecond)
	defer cancel()
	s, ok := inspect(ctx)
	if err := ctx.Err(); err != nil {
		return err
	}
	if !ok || s != t.pinned {
		return ErrChanged
	}
	if s.length+n > s.limit {
		return ErrText
	}

	// EM_REPLACESEL at a collapsed selection is an undoable insertion at
	// this control only. Give the editor time to load fonts and render
	// Unicode on first use. This is a single bounded call, never a retry.
	var result uintptr
	sent, _, _ := sendTimeout.Call(uintptr(s.field), emReplaceSel, 1, uintptr(unsafe.Pointer(&buf[0])),
		sendFlags, 1000, uintptr(unsafe.Pointer(&result)))
	if sent == 0 {
		return ErrUnconfirmed
	}
	at, ok := caret(ctx, s.field)
	length, measured := query(ctx, s.field, wmGetTextLength)
	if !ok || !measured || at != s.at+n || length != s.length+n {
		return ErrUnconfirmed
	}
	return nil
}

func inspect(ctx context.Context) (snapshot, bool) {
	var s snapshot
	f, ok := foreground()
	if !ok || ctx.Err() != nil {
		return s, false
	}
	s.focus = f
	s.class = className(f.field)
	style, _, _ := getWindowLong.Call(uintptr(f.field), ^uintptr(15)) // GWL_STYLE (-16)
	s.style = uint32(style)
	if !editable(s.class, s.style) || !windows.IsWindowUnicode(f.field) || !ordinaryParents(f) {
		return s, false
	}

	proc, err := windows.OpenProcess(windows.PROCESS_QUERY_LIMITED_INFORMATION, false, f.pid)
	if err != nil {
		return s, false
	}
	defer windows.CloseHandle(proc)
	var exit, kernel, user windows.Filetime
	var path [1024]uint16
	size := uint32(len(path))
	if windows.GetProcessTimes(proc, &s.started, &exit, &kernel, &user) != nil ||
		windows.QueryFullProcessImageName(proc, 0, &path[0], &size) != nil {
		return s, false
	}
	var title [1024]uint16
	n, _, _ := getWindowText.Call(uintptr(f.root), uintptr(unsafe.Pointer(&title[0])), uintptr(len(title)))
	if n == 0 || n >= uintptr(len(title)-1) {
		return s, false
	}
	s.title = windows.UTF16ToString(title[:n])
	if !ordinaryWindow(filepath.Base(windows.UTF16ToString(path[:size])), s.title) {
		return s, false
	}

	if mask, ok := query(ctx, f.field, emGetPasswordChar); !ok || mask != 0 {
		return s, false
	}
	s.limit, ok = query(ctx, f.field, emGetLimitText)
	if !ok || s.limit == 0 {
		return s, false
	}
	s.length, ok = query(ctx, f.field, wmGetTextLength)
	if !ok || s.length >= s.limit {
		return s, false
	}
	s.at, ok = caret(ctx, f.field)
	if !ok || s.at > s.length {
		return s, false
	}
	current, ok := foreground()
	return s, ok && current == f && ctx.Err() == nil
}

func className(hwnd windows.HWND) string {
	var name [256]uint16
	n, err := windows.GetClassName(hwnd, &name[0], int32(len(name)))
	if err != nil || n <= 0 || n >= int32(len(name)-1) {
		return ""
	}
	return windows.UTF16ToString(name[:n])
}

func ordinaryParents(f focus) bool {
	h := f.field
	for depth := 0; depth < 24 && h != 0; depth++ {
		enabled, _, _ := isWindowEnabled.Call(uintptr(h))
		if enabled == 0 || !windows.IsWindowVisible(h) {
			return false
		}
		if h != f.field {
			name := className(h)
			var pid uint32
			thread, _ := windows.GetWindowThreadProcessId(h, &pid)
			if name == "" || unsafeWindow.MatchString(name) || pid != f.pid || thread != f.thread {
				return false
			}
		}
		if h == f.root {
			return true
		}
		parent, _, _ := getAncestor.Call(uintptr(h), 1) // GA_PARENT
		h = windows.HWND(parent)
	}
	return false
}

func query(ctx context.Context, hwnd windows.HWND, msg uintptr) (uintptr, bool) {
	if ctx.Err() != nil {
		return 0, false
	}
	var result uintptr
	ok, _, _ := sendTimeout.Call(uintptr(hwnd), msg, 0, 0, sendFlags, 35, uintptr(unsafe.Pointer(&result)))
	return result, ok != 0 && ctx.Err() == nil
}

func caret(ctx context.Context, hwnd windows.HWND) (uintptr, bool) {
	if ctx.Err() != nil {
		return 0, false
	}
	// Use the two DWORD outputs. The packed return overflows at position 65536.
	start, end := ^uint32(0), ^uint32(0)
	var packed uintptr
	sent, _, _ := sendTimeout.Call(uintptr(hwnd), emGetSel, uintptr(unsafe.Pointer(&start)), uintptr(unsafe.Pointer(&end)),
		sendFlags, 35, uintptr(unsafe.Pointer(&packed)))
	return uintptr(start), sent != 0 && start != ^uint32(0) && start == end && ctx.Err() == nil
}
