package desktop

import (
	"context"
	"errors"
	"os"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestDictationStopsBeforeOpeningReview(t *testing.T) {
	for _, text := range []string{"", "two\nlines", "hidden\u202etext", "password", "şifre", "/run", strings.Repeat("ü", 281)} {
		if err := Dictate(context.Background(), text, nil); !errors.Is(err, errUnsafe) {
			t.Errorf("unsafe text: %v", err)
		}
	}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	if err := Dictate(ctx, "hello", nil); !errors.Is(err, context.Canceled) {
		t.Errorf("ignored cancellation: %v", err)
	}
}

func TestDictationRequiresVisibleCaret(t *testing.T) {
	if !(editorState{}).hasCaret() {
		t.Fatal("empty document")
	}
	s := editorState{length: 11, visible: [2]int64{2, 7}}
	for selected, want := range map[[2]int64]bool{
		{1, 0}: false, {2, 0}: true, {5, 1}: false, {9, 0}: true, {10, 0}: false,
	} {
		s.selected = selected
		if s.hasCaret() != want {
			t.Errorf("selection %v, want %t", selected, want)
		}
	}
	s.visible = [2]int64{0, 20}
	s.selected = [2]int64{12, 0}
	if s.hasCaret() {
		t.Fatal("cursor outside document")
	}
}

// Synthetic CF strings stand in for AX identities. No TCC checks, windows
// or user input. The app identity uses file metadata from the test directory.
func TestDictationReviewBoundToEditor(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if err := setupPanels(); err != nil {
		t.Fatal(err)
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	info, err := os.Stat(".")
	if err != nil {
		t.Fatal(err)
	}
	before := editor{
		app: application{path: "/System/Applications/TextEdit.app", bundle: "com.apple.TextEdit", dir: info, plist: info, executable: info},
		pid: 100, window: ns("window"), control: ns("editor"),
		state: editorState{title: "Untitled", label: "Body"},
	}
	const text = "meet at  the north gate."
	c := before.review(text)
	if c.title != "TextEdit · Untitled · Body" || c.body != text || c.button != tr("Insert", "Ekle") ||
		c.preview != nil || c.choices != nil || c.canSwitch {
		t.Fatalf("unexpected review: %+v", c)
	}
	if !before.matches(before) {
		t.Fatal("rejected unchanged editor")
	}
	for name, change := range map[string]func(*editor){
		"process":     func(e *editor) { e.pid++ },
		"application": func(e *editor) { e.app.bundle = "com.apple.Notes" },
		"window":      func(e *editor) { e.window = ns("another window") },
		"field":       func(e *editor) { e.control = ns("another editor") },
		"title":       func(e *editor) { e.state.title = "Another document" },
		"document":    func(e *editor) { e.state.document = "file:///different" },
		"label":       func(e *editor) { e.state.label = "Subject" },
		"moved":       func(e *editor) { e.state.windowBounds.Origin.X++ },
		"resized":     func(e *editor) { e.state.fieldBounds.Size.Y++ },
		"cursor":      func(e *editor) { e.state.selected[0]++ },
		"selected":    func(e *editor) { e.state.selected[1]++ },
		"scrolled":    func(e *editor) { e.state.visible[0]++ },
		"edited":      func(e *editor) { e.state.length++ },
		"role":        func(e *editor) { e.state.role = "AXTextField" },
		"identifier":  func(e *editor) { e.state.identifier = "recipient" },
		"placeholder": func(e *editor) { e.state.placeholder = "Subject" },
	} {
		after := before
		change(&after)
		if before.matches(after) {
			t.Errorf("accepted changed %s", name)
		}
	}
}

func TestDirectDictationRequiresNativeTextControl(t *testing.T) {
	for _, role := range []string{"AXTextField", "AXTextArea"} {
		if !textEditorRole(role) {
			t.Errorf("rejected %q", role)
		}
	}
	for _, role := range []string{"AXSecureTextField", "AXStaticText", "AXButton", "AXWebArea", "AXComboBox", ""} {
		if textEditorRole(role) {
			t.Errorf("accepted %q", role)
		}
	}
	for _, bundle := range []string{"com.apple.TextEdit", "com.apple.Stickies", "com.apple.Notes", "org.example.WritingApp", "com.apple.iChat"} {
		e := editor{app: application{bundle: bundle, path: "/Applications/Example.app"}, state: editorState{role: "AXTextField"}}
		target := &DictationTarget{editor: e}
		target.EndRecording()
		if err := target.check(); err != nil || e.needsReview() {
			t.Errorf("unexpected app restriction for %q: %v", bundle, err)
		}
	}
	for _, bundle := range []string{"com.apple.Terminal", "com.apple.keychainaccess", "com.apple.systempreferences", ""} {
		target := &DictationTarget{editor: editor{app: application{bundle: bundle, path: "/Applications/Example.app"}}}
		target.EndRecording()
		if !errors.Is(target.check(), errUnsafe) {
			t.Errorf("accepted protected app %q", bundle)
		}
	}
}

func TestDictationPinsNoteEvenIfTheEditorIsReused(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if err := setupPanels(); err != nil {
		t.Fatal(err)
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	info, err := os.Stat(".")
	if err != nil {
		t.Fatal(err)
	}
	e := editor{app: application{bundle: "com.apple.Notes", path: "/System/Applications/Notes.app", dir: info, plist: info, executable: info},
		pid: 42, window: ns("Notes"), control: ns("editor"), state: editorState{role: "AXTextArea", length: 4, selected: [2]int64{4, 0}}}
	if !e.needsReview() {
		t.Fatal("automatic insertion without a note identity")
	}
	e.note = noteSelection{table: ns("notes"), row: ns("one")}
	if e.needsReview() || !e.matches(e) {
		t.Fatal("rejected same note")
	}
	for _, other := range []noteSelection{{}, {table: ns("notes"), row: ns("two")}, {table: ns("other"), row: ns("one")}} {
		changed := e
		changed.note = other
		if e.matches(changed) {
			t.Error("followed the editor across notes")
		}
	}
}

func TestDirectDictationBoundToOneRecording(t *testing.T) {
	e := editor{app: application{bundle: "com.apple.TextEdit", path: "/System/Applications/TextEdit.app"}}
	target := pinEditor(t.Context(), time.Second, func() (editor, error) { return e, nil })
	if target.check() == nil {
		t.Fatal("eligible before key release")
	}
	target.EndRecording()
	if err := target.check(); err != nil {
		t.Fatal(err)
	}
	target.expires = time.Now().Add(-time.Second)
	target.EndRecording()
	if target.check() == nil {
		t.Fatal("an expired transcription was rearmed")
	}
	target.Close()
	if !errors.Is(target.check(), errChanged) {
		t.Fatal("closed target can be reused")
	}

	var reviewed *DictationTarget
	reviewed.EndRecording()
	reviewed.Close()
}

func TestDirectDictationSnapshotFailureCannotRetarget(t *testing.T) {
	target := pinEditor(t.Context(), time.Second, func() (editor, error) { return editor{}, errUnsafe })
	defer target.Close()
	target.EndRecording()
	if err := target.check(); !errors.Is(err, errUnsafe) {
		t.Fatalf("lost capture failure: %v", err)
	}

	// A busy editor must not hold up microphone startup or become eligible
	// for automatic typing after the user has already started speaking.
	release := make(chan struct{})
	done := make(chan struct{})
	late := pinEditor(t.Context(), time.Millisecond, func() (editor, error) {
		<-release
		defer close(done)
		return editor{app: application{bundle: "com.apple.TextEdit", path: "/System/Applications/TextEdit.app"}}, nil
	})
	defer late.Close()
	close(release)
	<-done
	late.EndRecording()
	if !errors.Is(late.check(), errChanged) {
		t.Fatal("late snapshot revived a failed capture")
	}
}
