package desktop

import (
	"errors"
	"os"
	"runtime"
	"strings"
	"structs"
	"sync"
	"unsafe"

	"github.com/ebitengine/purego"
	"github.com/ebitengine/purego/objc"
)

// Companion's universal and cross-platform release builds disable cgo.
// Bind only on explicit invocation; unsupported systems keep the tray working.
type id = objc.ID
type point struct {
	_    structs.HostLayout
	X, Y float64
}
type rect struct {
	_            structs.HostLayout
	Origin, Size point
}

func sel(name string) objc.SEL { return objc.RegisterName(name) }
func cls(name string) id       { return id(objc.GetClass(name)) }
func ns(s string) id           { return cls("NSString").Send(sel("stringWithUTF8String:"), s) }
func str(s id) string {
	if s == 0 {
		return ""
	}
	p := objc.Send[*byte](s, sel("UTF8String"))
	if p == nil {
		return ""
	}
	n := 0
	for n < 4096 && *(*byte)(unsafe.Add(unsafe.Pointer(p), n)) != 0 {
		n++
	}
	return string(unsafe.Slice(p, n))
}

var (
	trusted, secureInput, canCapture, requestCapture func() bool
	createApp                                        func(int32) id
	setTimeout                                       func(id, float32) int32
	copyAttribute                                    func(id, id, *id) int32
	setAttribute                                     func(id, id, id) int32
	settable                                         func(id, id, *bool) int32
	numberID                                         func() uintptr
	hitTest                                          func(id, float32, float32, *id) int32
	perform                                          func(id, id) int32
	getValue                                         func(id, uint32, unsafe.Pointer) bool
	retain                                           func(id) id
	release                                          func(id)
	equal                                            func(id, id) bool
	typeID                                           func(id) uintptr
	stringID, elementID, valueID, arrayID            func() uintptr
	elementPID                                       func(id, *int32) int32
	destination                                      func(id, id, uintptr, id) id
	addImage                                         func(id, id, id)
	finalize                                         func(id) bool
)

// Text routing and launching apps need native review panels, even on Macs
// that cannot capture a window with ScreenCaptureKit.
var setupPanels = sync.OnceValue(func() error {
	for _, fw := range []string{"AppKit", "ApplicationServices", "Carbon", "ImageIO"} {
		if _, err := purego.Dlopen("/System/Library/Frameworks/"+fw+".framework/"+fw, purego.RTLD_GLOBAL|purego.RTLD_NOW); err != nil {
			return errUnavailable
		}
	}
	for name, fn := range map[string]any{
		"AXIsProcessTrusted": &trusted, "IsSecureEventInputEnabled": &secureInput,
		"CGPreflightScreenCaptureAccess": &canCapture, "CGRequestScreenCaptureAccess": &requestCapture,
		"AXUIElementGetPid": &elementPID, "CFArrayGetTypeID": &arrayID,
		"AXUIElementCreateApplication": &createApp, "AXUIElementSetMessagingTimeout": &setTimeout,
		"AXUIElementCopyAttributeValue": &copyAttribute, "AXUIElementSetAttributeValue": &setAttribute,
		"AXUIElementIsAttributeSettable": &settable, "CFNumberGetTypeID": &numberID,
		"AXUIElementCopyElementAtPosition": &hitTest, "AXUIElementPerformAction": &perform,
		"AXValueGetValue": &getValue, "AXValueGetTypeID": &valueID, "AXUIElementGetTypeID": &elementID,
		"CFRetain": &retain, "CFRelease": &release, "CFEqual": &equal, "CFGetTypeID": &typeID, "CFStringGetTypeID": &stringID,
		"CGImageDestinationCreateWithData": &destination, "CGImageDestinationAddImage": &addImage, "CGImageDestinationFinalize": &finalize,
	} {
		p, err := purego.Dlsym(purego.RTLD_DEFAULT, name)
		if err != nil {
			return errUnavailable
		}
		purego.RegisterFunc(fn, p)
	}
	return installButtons()
})

var setup = sync.OnceValue(func() error {
	if err := setupPanels(); err != nil {
		return err
	}
	if _, err := purego.Dlopen("/System/Library/Frameworks/ScreenCaptureKit.framework/ScreenCaptureKit", purego.RTLD_GLOBAL|purego.RTLD_NOW); err != nil || cls("SCScreenshotManager") == 0 {
		return errUnavailable
	}
	return nil
})

type mac struct {
	pool, app, window id
	pid               int32
	bundle            string
	windowID          uint32
	bounds            rect
}

func front() (int32, string) {
	app := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	info, pid := runningInfo(app)
	return pid, info.bundle
}

func newPilot() (pilot, error) {
	runtime.LockOSThread()
	if err := setup(); err != nil {
		runtime.UnlockOSThread()
		return nil, err
	}
	if objc.Send[bool](cls("NSThread"), sel("isMainThread")) {
		runtime.UnlockOSThread()
		return nil, errors.New("desktop control must run off the AppKit thread")
	}
	m := &mac{pool: cls("NSAutoreleasePool").Send(sel("new"))}
	m.pid, m.bundle = front()
	return m, nil
}

func (m *mac) unbind() {
	if m.window != 0 {
		release(m.window)
	}
	if m.app != 0 {
		release(m.app)
	}
	*m = mac{pool: m.pool}
}

func (m *mac) close() {
	m.unbind()
	m.pool.Send(sel("drain"))
	runtime.UnlockOSThread()
}

func (m *mac) check() error { return m.checkWindow(true) }

// Live Voice also inspects native controls without capturing an image. Keep
// all window and protected-focus checks, even for local-only observations.
func (m *mac) checkWindow(capture bool) error {
	pid, bundle := front()
	if m.pid <= 0 || int(m.pid) == os.Getpid() || pid != m.pid || bundle != m.bundle || !permitted(bundle) {
		return errChanged
	}
	if !trusted() || (capture && !canCapture()) || secureInput() {
		return errUnsafe
	}
	if m.app == 0 {
		m.app = createApp(m.pid)
		if m.app == 0 {
			return errUnsafe
		}
		setTimeout(m.app, 1.5)
	}
	window := element(m.app, "AXFocusedWindow")
	if window == 0 {
		return errChanged
	}
	defer release(window)
	if m.window == 0 {
		m.window = retain(window)
	}
	if !equal(window, m.window) {
		return errChanged
	}
	if _, ok := windowTitle(window, m.pid); !ok {
		return errUnsafe
	}
	if focus := element(m.app, "AXFocusedUIElement"); focus != 0 {
		defer release(focus)
		if protected(focus) {
			return errUnsafe
		}
	}
	return nil
}

func element(e id, name string) id {
	var out id
	if e == 0 || copyAttribute(e, ns(name), &out) != 0 || out == 0 {
		return 0
	}
	if typeID(out) != elementID() {
		release(out)
		return 0
	}
	return out
}

func attr(e id, name string) string {
	var out id
	if e == 0 || copyAttribute(e, ns(name), &out) != 0 || out == 0 {
		return ""
	}
	defer release(out)
	if typeID(out) != stringID() {
		return ""
	}
	return str(out)
}

func protected(e id) bool {
	role := attr(e, "AXRole")
	if role == "" || strings.Contains(role, "Secure") || strings.Contains(attr(e, "AXSubrole"), "Secure") {
		return true
	}
	return sensitive.MatchString(attr(e, "AXTitle") + " " + attr(e, "AXDescription") + " " + attr(e, "AXPlaceholderValue"))
}

func windowBounds(win id) (rect, error) {
	return elementBounds(win, 64)
}

func elementBounds(win id, minimum float64) (rect, error) {
	var r rect
	for i, key := range []string{"AXPosition", "AXSize"} {
		var v id
		if copyAttribute(win, ns(key), &v) != 0 || v == 0 {
			return r, errChanged
		}
		defer release(v)
		dst := &r.Origin
		if i == 1 {
			dst = &r.Size
		}
		if typeID(v) != valueID() || !getValue(v, uint32(i+1), unsafe.Pointer(dst)) {
			return r, errChanged
		}
	}
	if !(r.Size.X >= minimum && r.Size.Y >= minimum && r.Size.X <= 16384 && r.Size.Y <= 16384) {
		return r, errChanged
	}
	return r, nil
}

var errPermission = errors.New("allow Accessibility and Screen & System Audio Recording for WebBrain Companion in System Settings, then restart Companion")

// The insertion point (including a nonempty selection) is part of the
// approval. Never read the selected text or the value of a text field.
func selection(e id) ([2]int64, bool) {
	return textRange(e, "AXSelectedTextRange")
}

func textRange(e id, name string) ([2]int64, bool) {
	var v id
	var result [2]int64 // CFRange on both supported architectures
	if copyAttribute(e, ns(name), &v) != 0 || v == 0 {
		return result, false
	}
	defer release(v)
	if typeID(v) != valueID() || !getValue(v, 4, unsafe.Pointer(&result)) {
		return result, false
	}
	return result, result[0] >= 0 && result[1] >= 0
}
