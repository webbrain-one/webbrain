package desktop

import (
	"context"
	"errors"
	"fmt"

	"github.com/ebitengine/purego/objc"
)

// Nonactivating panels preserve the target app's keyboard focus and never
// appear in the captured SCWindow. Only this package can answer the cards.
type card struct {
	title, body, button       string
	preview                   []byte
	choices                   []string
	prompt                    string
	suggested                 int // one-based, zero starts with the prompt
	canSwitch                 bool
	dismiss                   bool
	listening, progress, done bool
	meter                     func() float64
}

type panel struct {
	win, picker, accept, stop, change id
	selection                         chan int
	cancel                            context.CancelFunc
	stopMotion                        context.CancelFunc
}

// Accessed on AppKit's main thread only. Run serializes sessions.
var buttons id
var visible *panel

func installButtons() error {
	class, err := objc.RegisterClass("WBDesktopControl", objc.GetClass("NSObject"), nil, nil, []objc.MethodDef{
		{Cmd: sel("answer:"), Fn: answer},
		{Cmd: sel("modelPicked:"), Fn: modelPicked},
	})
	if err != nil {
		return err
	}
	buttons = id(class).Send(sel("new"))
	return nil
}

func modelPicked(_ id, _ objc.SEL, sender id) {
	if p := visible; p != nil && p.picker == sender {
		p.accept.Send(sel("setEnabled:"), objc.Send[int](sender, sel("indexOfSelectedItem")) > 0)
	}
}

func answer(_ id, _ objc.SEL, sender id) {
	p := visible
	if p == nil {
		return
	}
	result := -1
	switch sender {
	case p.stop:
		if p.cancel != nil {
			p.cancel()
		}
	case p.change:
		result = -2
	case p.accept:
		result = 0
		if p.picker != 0 {
			result = objc.Send[int](p.picker, sel("indexOfSelectedItem")) - 1
		}
	default:
		return
	}
	select {
	case p.selection <- result:
		p.accept.Send(sel("setEnabled:"), false)
		p.stop.Send(sel("setEnabled:"), false)
		p.change.Send(sel("setEnabled:"), false)
	default:
	}
}

func mainThread(fn func()) {
	if objc.Send[bool](cls("NSThread"), sel("isMainThread")) {
		fn()
		return
	}
	done := make(chan struct{})
	b := objc.NewBlock(func(_ objc.Block) { defer close(done); fn() })
	defer b.Release()
	cls("NSOperationQueue").Send(sel("mainQueue")).Send(sel("addOperationWithBlock:"), b)
	<-done
}

func ask(ctx context.Context, c card) (int, error) {
	if err := ctx.Err(); err != nil {
		return 0, err
	}
	p := show(c, nil)
	defer p.close()
	select {
	case <-ctx.Done():
		return 0, ctx.Err()
	case idx := <-p.selection:
		if idx == -3 {
			return 0, errors.New(tr("Too much text to review. Try a shorter command.", "Metin incelemek için çok uzun. Daha kısa bir komut dene."))
		}
		if idx == -2 && c.canSwitch {
			return 0, errChooseTarget
		}
		if idx < 0 {
			return 0, context.Canceled
		}
		return idx, ctx.Err()
	}
}

func (m *mac) prepare(ctx context.Context) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if !trusted() {
		// Open only the fixed Accessibility pane after an explicit gesture.
		if _, err := ask(ctx, card{title: tr("Accessibility", "Erişilebilirlik"),
			body: tr("Allow WebBrain Companion to use Accessibility to interact with controls. Retry after granting access.",
				"Denetimlere erişmek için WebBrain Companion'a Erişilebilirlik izni ver. Ardından yeniden dene."),
			button: tr("Open Settings", "Ayarları aç")}); err != nil {
			return err
		}
		mainThread(func() {
			url := cls("NSURL").Send(sel("URLWithString:"), ns("x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility"))
			cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("openURL:"), url)
		})
		return errPermission
	}
	if !canCapture() {
		mainThread(func() { requestCapture() })
		return errPermission
	}
	if !permitted(m.bundle) || m.check() != nil {
		if err := m.pickTarget(ctx, action{Kind: "switch_window"}, false); err != nil {
			return err
		}
	}
	return nil
}

func (m *mac) share(ctx context.Context, f frame, model, task string, step int) error {
	if model == "compass" {
		model = "WebBrain Compass"
	}
	_, err := ask(ctx, card{
		title: fmt.Sprintf("%s · %d/%d", tr("Share window?", "Pencere paylaşılsın mı?"), step, maxSteps),
		body: fmt.Sprintf("%s → %s\n%q\n%s", m.bundle, model, task, tr(
			"The model receives this image, app ID, task and action history.",
			"Modele bu görüntü, uygulama kimliği, görev ve işlem geçmişi gider.")),
		preview: f.image, canSwitch: true, button: tr("Send once", "Bir kez gönder"),
	})
	if err != nil {
		return err
	}
	return m.check()
}

func (m *mac) progress(_ context.Context, cancel context.CancelFunc, _ string) func() {
	return show(card{title: tr("Reviewing window…", "Pencere inceleniyor…"), progress: true}, cancel).close
}
