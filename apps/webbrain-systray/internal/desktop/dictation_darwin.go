package desktop

import (
	"context"
	"errors"
	"path/filepath"
	"strings"
	"time"

	"github.com/ebitengine/purego/objc"
)

// This snapshot contains only local AX metadata. Never read the document's
// contents or selected text in order to validate a dictation.
type editorState struct {
	title, document, label, description, subrole string
	windowBounds, fieldBounds                    rect
	selected, visible                            [2]int64
	length                                       int64
}

type editor struct {
	app             application
	pid             int32
	window, control id
	state           editorState
}

func (e editor) close() {
	if e.window != 0 {
		release(e.window)
	}
	if e.control != 0 {
		release(e.control)
	}
}

func focusedEditor() (editor, error) {
	process := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	app, pid := runningInfo(process)
	if pid <= 0 || !permitted(app.bundle) || !trusted() || secureInput() {
		return editor{}, errUnsafe
	}
	ax := createApp(pid)
	if ax == 0 {
		return editor{}, errUnsafe
	}
	defer release(ax)
	if setTimeout(ax, 1.5) != 0 {
		return editor{}, errUnsafe
	}
	e := editor{app: app, pid: pid, window: element(ax, "AXFocusedWindow"), control: element(ax, "AXFocusedUIElement")}
	if err := e.inspect(); err != nil {
		e.close()
		return editor{}, err
	}
	return e, nil
}

func (e *editor) inspect() error {
	field := e.control
	var owner int32
	if field == 0 || elementPID(field, &owner) != 0 || owner != e.pid || protected(field) ||
		attr(field, "AXRole") != "AXTextArea" {
		return errUnsafe
	}
	s := &e.state
	var ok bool
	s.title, ok = windowTitle(e.window, e.pid)
	if !ok || !plain(s.title, 120) {
		return errUnsafe
	}
	win := element(field, "AXWindow")
	if win == 0 {
		return errChanged
	}
	defer release(win)
	if !equal(win, e.window) || !nativeEditor(field, e.window) {
		return errUnsafe
	}
	var writable bool
	if settable(field, ns("AXSelectedText"), &writable) != 0 || !writable {
		return errUnsafe
	}
	s.document = attr(e.window, "AXDocument")
	s.label, s.description, s.subrole = attr(field, "AXTitle"), attr(field, "AXDescription"), attr(field, "AXSubrole")
	for _, value := range []string{s.label, s.description, s.subrole} {
		if value != "" && (!plain(value, 120) || sensitive.MatchString(value)) {
			return errUnsafe
		}
	}
	var err error
	if s.windowBounds, err = windowBounds(e.window); err != nil {
		return err
	}
	if s.fieldBounds, err = windowBounds(field); err != nil {
		return err
	}
	var count id
	if copyAttribute(field, ns("AXNumberOfCharacters"), &count) != 0 || count == 0 {
		return errUnsafe
	}
	defer release(count)
	if typeID(count) != numberID() {
		return errUnsafe
	}
	s.length = objc.Send[int64](count, sel("longLongValue"))
	if s.visible, ok = textRange(field, "AXVisibleCharacterRange"); !ok {
		return errUnsafe
	}
	if s.selected, ok = selection(field); !ok || !s.hasCaret() || !singleSelection(field) {
		return errors.New(tr("Place the cursor in the editor without selecting text.", "Metin seçmeden imleci düzenleyiciye yerleştir."))
	}
	return nil
}

func (s editorState) hasCaret() bool {
	position := s.selected[0]
	return s.selected[1] == 0 && position <= s.length &&
		position >= s.visible[0] && position-s.visible[0] <= s.visible[1]
}

// Editors with multiple cursors can expose a single primary selection.
// Check the full list too whenever the editor supports it.
func singleSelection(field id) bool {
	const unsupported = -25205 // kAXErrorAttributeUnsupported
	var ranges id
	err := copyAttribute(field, ns("AXSelectedTextRanges"), &ranges)
	if err == unsupported {
		return true
	}
	if err != 0 || ranges == 0 {
		return false
	}
	defer release(ranges)
	return typeID(ranges) == arrayID() && objc.Send[int](ranges, sel("count")) == 1
}

// Require a native editor in the focused window, never a web area or sheet.
func nativeEditor(field, window id) bool {
	for range 12 {
		parent := element(field, "AXParent")
		if parent == 0 {
			return false
		}
		defer release(parent)
		if equal(parent, window) {
			return true
		}
		switch attr(parent, "AXRole") {
		case "AXScrollArea", "AXGroup", "AXSplitGroup", "AXLayoutArea":
			field = parent
		default:
			return false
		}
	}
	return false
}

func (e editor) review(text string) card {
	name := strings.TrimSuffix(filepath.Base(e.app.path), ".app")
	title := name + " · " + e.state.title
	if e.state.label != "" {
		title += " · " + e.state.label
	}
	return card{title: title, body: text, button: tr("Insert", "Ekle")}
}

func (e editor) matches(other editor) bool {
	return e.pid == other.pid && e.app.same(other.app) && equal(e.window, other.window) &&
		equal(e.control, other.control) && e.state == other.state
}

// Dictate is called only from the native shortcut worker. It does not create
// a vision pilot, request screen access, contact a model or dispatch keys.
func Dictate(ctx context.Context, text string) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if !plain(text, 280) || !safeSpeech(text) {
		return errUnsafe
	}
	if !running.CompareAndSwap(false, true) {
		return errors.New("another command is already active")
	}
	defer running.Store(false)
	panel, err := newVoiceReview()
	if err != nil {
		return err
	}
	defer panel.close()
	if !trusted() {
		return errors.New(tr("Allow Companion in System Settings → Privacy & Security → Accessibility.",
			"Sistem Ayarları → Gizlilik ve Güvenlik → Erişilebilirlik bölümünde Companion’a izin ver."))
	}
	ctx, cancel := context.WithTimeout(ctx, 20*time.Second)
	defer cancel()
	before, err := focusedEditor()
	if err != nil {
		return err
	}
	defer before.close()
	if _, err := ask(ctx, before.review(text)); err != nil {
		return err
	}
	current, err := focusedEditor()
	if err != nil {
		return err
	}
	defer current.close()
	if !before.matches(current) {
		return errChanged
	}
	if pid, bundle := front(); pid != before.pid || bundle != before.app.bundle || !trusted() || secureInput() {
		return errChanged
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if setAttribute(before.control, ns("AXSelectedText"), ns(text)) != 0 {
		return errChanged
	}
	return nil
}
