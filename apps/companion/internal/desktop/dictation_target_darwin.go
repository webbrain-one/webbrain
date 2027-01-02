package desktop

import (
	"context"
	"errors"
	"time"

	"github.com/ebitengine/purego/objc"
)

// A DictationTarget belongs to one push-to-talk gesture. A nil target
// keeps the existing Insert review. A failed capture never picks a new
// destination after transcription.
type DictationTarget struct {
	editor  editor
	err     error
	expires time.Time
}

// Check the editor's capabilities, not a list of app names. runningInfo
// verifies its installed bundle and executable on the capture worker.
// Keep AX off the hotkey thread and never accept a late snapshot.
func PinDictationTarget(ctx context.Context) *DictationTarget {
	if setupPanels() != nil || !trusted() {
		return nil
	}
	if ctx.Err() != nil || secureInput() {
		return &DictationTarget{err: errUnsafe}
	}
	app := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	bundle := str(app.Send(sel("bundleIdentifier")))
	path := str(app.Send(sel("bundleURL")).Send(sel("path")))
	pid := objc.Send[int32](app, sel("processIdentifier"))
	if pid <= 0 || !permitted(bundle) || !applicationPath(path) {
		return &DictationTarget{err: errUnsafe}
	}
	return pinEditor(ctx, 45*time.Millisecond, func() (editor, error) {
		panel, err := newVoiceReview()
		if err != nil {
			return editor{}, err
		}
		defer panel.close()
		e, err := focusedEditor()
		if err != nil {
			return editor{}, err
		}
		if e.pid != pid || e.app.bundle != bundle || e.app.path != path {
			e.close()
			return editor{}, errChanged
		}
		return e, nil
	})
}

func pinEditor(ctx context.Context, budget time.Duration, capture func() (editor, error)) *DictationTarget {
	deadline := time.Now().Add(budget)
	ctx, cancel := context.WithDeadline(ctx, deadline)
	defer cancel()
	ready := make(chan *DictationTarget)
	go func() {
		e, err := capture()
		target := &DictationTarget{editor: e, err: err}
		select {
		case ready <- target:
		case <-ctx.Done():
			target.Close()
		}
	}()
	select {
	case target := <-ready:
		if ctx.Err() == nil && time.Now().Before(deadline) {
			return target
		}
		target.Close()
	case <-ctx.Done():
	}
	return &DictationTarget{err: errChanged}
}

func (t *DictationTarget) Close() {
	if t != nil {
		t.editor.close()
		*t = DictationTarget{err: errChanged}
	}
}

// Start the deadline at key-up. A delayed transcription must never silently
// write into an editor that was last used minutes ago.
func (t *DictationTarget) EndRecording() {
	if t != nil && t.expires.IsZero() {
		t.expires = time.Now().Add(10 * time.Second)
	}
}

func (t *DictationTarget) check() error {
	if t.err != nil {
		return t.err
	}
	if !permitted(t.editor.app.bundle) || !applicationPath(t.editor.app.path) {
		return errUnsafe
	}
	if !time.Now().Before(t.expires) {
		return errors.New(tr("Dictation expired. Try again.", "Dikte süresi doldu. Yeniden dene."))
	}
	return nil
}
