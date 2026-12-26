package desktop

import (
	"context"
	"errors"
	"os"
	"runtime"
	"strings"
	"testing"
)

func TestDictationStopsBeforeOpeningReview(t *testing.T) {
	for _, text := range []string{"", "two\nlines", "hidden\u202etext", "password", "şifre", "/run", strings.Repeat("ü", 281)} {
		if err := Dictate(context.Background(), text); !errors.Is(err, errUnsafe) {
			t.Errorf("unsafe text: %v", err)
		}
	}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	if err := Dictate(ctx, "hello"); !errors.Is(err, context.Canceled) {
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
	} {
		after := before
		change(&after)
		if before.matches(after) {
			t.Errorf("accepted changed %s", name)
		}
	}
}
