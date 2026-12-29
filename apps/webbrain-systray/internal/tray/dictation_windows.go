//go:build windows && (amd64 || arm64)

package tray

import (
	"context"
	"errors"
	"runtime"
	"time"
	"unsafe"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"golang.org/x/sys/windows"
)

const (
	wmHotkey    = 0x0312
	ctrlAlt     = 0x0002 | 0x0001
	noRepeat    = 0x4000
	spaceKey    = 0x20
	escapeKey   = 0x1b
	dictationID = 0x5742
)

var (
	user32           = windows.NewLazySystemDLL("user32.dll")
	registerHotKey   = user32.NewProc("RegisterHotKey")
	unregisterHotKey = user32.NewProc("UnregisterHotKey")
	keyState         = user32.NewProc("GetAsyncKeyState")
	peekMessage      = user32.NewProc("PeekMessageW")
	dispatchMessage  = user32.NewProc("DispatchMessageW")
	waitMessages     = user32.NewProc("MsgWaitForMultipleObjectsEx")
	tickCount        = windows.NewLazySystemDLL("kernel32.dll").NewProc("GetTickCount")
)

type keyMessage struct {
	window      uintptr
	message     uint32
	param, data uintptr
	when        uint32
	x, y        int32
	private     uint32
}

func down(key uintptr) bool {
	state, _, _ := keyState.Call(key)
	return state&0x8000 != 0
}

// AltGr can report Ctrl+Alt on international keyboards. Do not start a
// recording from AltGr+Space. Only the shortcut keys are checked, and only
// during a gesture initiated by RegisterHotKey.
func chordHeld(isDown func(uintptr) bool) bool {
	return isDown(spaceKey) && isDown(0x11) && isDown(0xa4) && !isDown(0xa5)
}

// DictationRelease.Expires is published by closing Done. Setup may outlast
// this deadline, but text must never be inserted into a stale target.
type DictationRelease struct {
	Done    <-chan struct{}
	Expires time.Time
}

type press struct {
	gesture  DictationRelease
	stop     context.CancelCauseFunc
	deadline *time.Timer
	release  chan struct{}
	done     chan error
	escape   []uintptr
}

func newPress(ctx context.Context, run func(context.Context, *DictationRelease) error) *press {
	ctx, stop := context.WithCancelCause(ctx)
	p := &press{stop: stop, release: make(chan struct{}), done: make(chan error, 1)}
	start := time.Now()
	p.gesture.Done = p.release
	go func() {
		if time.Since(start) > 75*time.Millisecond {
			p.done <- errors.New(i18n.T("dictation_changed"))
			return
		}
		err := run(ctx, &p.gesture)
		switch {
		case errors.Is(err, errMicrophone):
			err = errors.New(i18n.T("dictation_microphone"))
		case errors.Is(err, errRecordingLimit):
			err = errors.New(i18n.T("dictation_limit"))
		case errors.Is(err, context.DeadlineExceeded), errors.Is(err, context.Canceled) && errors.Is(context.Cause(ctx), context.DeadlineExceeded):
			err = errors.New(i18n.T("dictation_timeout"))
		}
		p.done <- err
	}()
	return p
}

func (p *press) armEscape() {
	// Reserve Escape only while recording or transcribing, including when
	// both modifiers from the dictation shortcut are still down.
	for i, mods := range []uintptr{0, ctrlAlt} {
		id := uintptr(dictationID + 1 + i)
		if ok, _, _ := registerHotKey.Call(0, id, noRepeat|mods, escapeKey); ok != 0 {
			p.escape = append(p.escape, id)
		}
	}
}

func (p *press) onRelease(timeout time.Duration) {
	p.gesture.Expires = time.Now().Add(15 * time.Second)
	p.deadline = time.AfterFunc(timeout, func() { p.stop(context.DeadlineExceeded) })
	close(p.release)
	p.release = nil
}

func (p *press) close() {
	if p.deadline != nil {
		p.deadline.Stop()
	}
	p.stop(context.Canceled)
	for _, id := range p.escape {
		unregisterHotKey.Call(0, id)
	}
}

// RunDictation owns a thread message queue for one opt-in session. Never
// install a keyboard hook or run recognition on the tray's UI thread.
func RunDictation(ctx context.Context, timeout time.Duration, ready func(error), bind func() func(context.Context, *DictationRelease) error, finished func(error)) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if ctx.Err() != nil {
		return
	}
	if ok, _, _ := registerHotKey.Call(0, dictationID, noRepeat|ctrlAlt, spaceKey); ok == 0 {
		ready(errors.New(i18n.T("dictation_busy")))
		return
	}
	defer unregisterHotKey.Call(0, dictationID)
	ready(nil)
	var active *press
	var hud dictationHUD
	defer hud.hide()
	for ctx.Err() == nil {
		var msg keyMessage
		for {
			ok, _, _ := peekMessage.Call(uintptr(unsafe.Pointer(&msg)), 0, 0, 0, 1) // PM_REMOVE
			if ok == 0 {
				break
			}
			if msg.message != wmHotkey {
				dispatchMessage.Call(uintptr(unsafe.Pointer(&msg)))
				continue
			}
			if msg.param == dictationID && active == nil && chordHeld(down) {
				now, _, _ := tickCount.Call()
				if uint32(now)-msg.when > 100 { // never replay a queued press
					continue
				}
				active = newPress(ctx, bind())
				active.armEscape()
				hud.show(i18n.T("dictation_recording"), 0)
			} else if active != nil && (msg.param == dictationID+1 || msg.param == dictationID+2) {
				active.stop(context.Canceled)
			}
		}
		wait := uintptr(100)
		if active != nil {
			wait = 10
			if down(escapeKey) {
				active.stop(context.Canceled)
			}
			if active.release != nil && !chordHeld(down) {
				active.onRelease(timeout)
				hud.show(i18n.T("dictation_processing"), 0)
			}
			select {
			case err := <-active.done:
				active.close()
				active = nil
				finished(err)
				switch {
				case errors.Is(err, context.Canceled):
					hud.hide()
				case err != nil:
					hud.show(err.Error(), 4*time.Second)
				default:
					hud.show(i18n.T("dictation_inserted"), 1200*time.Millisecond)
				}
			default:
			}
		}
		if !hud.until.IsZero() && time.Now().After(hud.until) {
			hud.hide()
		}
		waitMessages.Call(0, 0, wait, 0x04ff, 4) // QS_ALLINPUT, MWMO_INPUTAVAILABLE
	}
	if active != nil {
		active.close()
	}
}

// A nonactivating, click-through static label. Never display the transcript,
// target field or window title. Only the hotkey thread owns this window.
type dictationHUD struct {
	window uintptr
	until  time.Time
}

func (h *dictationHUD) hide() {
	if h.window != 0 {
		user32.NewProc("DestroyWindow").Call(h.window)
	}
	*h = dictationHUD{}
}

func (h *dictationHUD) show(text string, duration time.Duration) {
	h.hide()
	var work struct{ left, top, right, bottom int32 }
	if ok, _, _ := user32.NewProc("SystemParametersInfoW").Call(0x30, 0, uintptr(unsafe.Pointer(&work)), 0); ok == 0 {
		return
	}
	const width, height = 520, 48
	x, y := (work.left+work.right-width)/2, work.bottom-height-40
	class, _ := windows.UTF16PtrFromString("STATIC")
	title, _ := windows.UTF16PtrFromString(text)
	// NOACTIVATE | TOOLWINDOW | TOPMOST | TRANSPARENT | LAYERED.
	const style = 0x08000000 | 0x80 | 8 | 0x20 | 0x80000
	const label = 0x80000000 | 0x800000 | 1 | 0x200 | 0x80 // POPUP, BORDER, centered, no prefix
	h.window, _, _ = user32.NewProc("CreateWindowExW").Call(style, uintptr(unsafe.Pointer(class)), uintptr(unsafe.Pointer(title)),
		label, uintptr(x), uintptr(y), width, height, 0, 0, 0, 0)
	if h.window == 0 {
		return
	}
	font, _, _ := windows.NewLazySystemDLL("gdi32.dll").NewProc("GetStockObject").Call(17)
	user32.NewProc("SendMessageW").Call(h.window, 0x30, font, 0)
	user32.NewProc("SetLayeredWindowAttributes").Call(h.window, 0, 245, 2)
	user32.NewProc("ShowWindow").Call(h.window, 4) // SW_SHOWNOACTIVATE
	if duration > 0 {
		h.until = time.Now().Add(duration)
	}
}
