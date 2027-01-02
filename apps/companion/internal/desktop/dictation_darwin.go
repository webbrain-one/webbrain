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
	role, identifier, placeholder                string
	windowBounds, fieldBounds                    rect
	selected, visible                            [2]int64
	length                                       int64
}

type editor struct {
	app             application
	pid             int32
	window, control id
	note            noteSelection
	state           editorState
}

func (e editor) close() {
	e.note.close()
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

func textEditorRole(role string) bool {
	return role == "AXTextArea" || role == "AXTextField"
}

func (e *editor) inspect() error {
	field := e.control
	var owner int32
	s := &e.state
	if field == 0 || elementPID(field, &owner) != 0 || owner != e.pid || protected(field) {
		return errUnsafe
	}
	s.role = attr(field, "AXRole")
	if !textEditorRole(s.role) {
		return errUnsafe
	}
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
	s.identifier, s.placeholder = attr(field, "AXIdentifier"), attr(field, "AXPlaceholderValue")
	for _, value := range []string{s.label, s.description, s.subrole, s.identifier, s.placeholder} {
		if value != "" && (!plain(value, 120) || sensitive.MatchString(value)) {
			return errUnsafe
		}
	}
	var err error
	if s.windowBounds, err = windowBounds(e.window); err != nil {
		return err
	}
	if s.fieldBounds, err = elementBounds(field, 1); err != nil {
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
	if e.app.bundle == "com.apple.Notes" && s.role == "AXTextArea" {
		e.note = selectedNote(field)
	}
	return nil
}

// Recheck the live focus after file and window verification. Components
// in the same window may have identical caret positions and bounds.
func (e editor) stillFocused() bool {
	ax := createApp(e.pid)
	if ax == 0 {
		return false
	}
	defer release(ax)
	field := element(ax, "AXFocusedUIElement")
	if field == 0 {
		return false
	}
	defer release(field)
	return equal(field, e.control) && !protected(field)
}

func (e editor) needsReview() bool {
	// Notes can reuse the very same text area for a different note.
	return e.app.bundle == "com.apple.Notes" && e.state.role == "AXTextArea" && e.note.row == 0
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
		equal(e.control, other.control) && e.state == other.state && e.note.same(other.note)
}

// Dictate is called only from the native shortcut worker. It does not create
// a vision pilot, request screen access, contact a model or dispatch keys.
func Dictate(ctx context.Context, text string, target *DictationTarget) error {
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
	var before editor
	if target != nil {
		if err := target.check(); err != nil {
			return err
		}
		before = target.editor
	} else {
		before, err = focusedEditor()
		if err != nil {
			return err
		}
		defer before.close()
	}
	if target == nil || before.needsReview() {
		if _, err := ask(ctx, before.review(text)); err != nil {
			return err
		}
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
	// Checking the note and the focused control can block on the editor.
	// Read the caret last so a new selection cannot pass on a stale range.
	if !before.note.unchanged() || !before.stillFocused() || !singleSelection(before.control) {
		return errChanged
	}
	if pos, ok := selection(before.control); !ok || pos != before.state.selected {
		return errChanged
	}
	app := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	if objc.Send[int32](app, sel("processIdentifier")) != before.pid || secureInput() {
		return errChanged
	}
	if target != nil {
		if err := target.check(); err != nil {
			return err
		}
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if setAttribute(before.control, ns("AXSelectedText"), ns(text)) != 0 {
		return errChanged
	}
	return nil
}
