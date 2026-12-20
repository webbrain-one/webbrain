package desktop

import (
	"context"
	"errors"
	"fmt"
	"runtime"
	"time"

	"github.com/ebitengine/purego/objc"
)

// Nonactivating panels preserve the target app's keyboard focus and never
// appear in the captured SCWindow. Only this package can answer the cards.
type card struct {
	title, body, button string
	preview             []byte
	choices             []string
	prompt              string
	suggested           int // one-based, zero starts with the prompt
	canSwitch           bool
	dismiss             bool
}

type panel struct {
	win, picker, accept, stop, change id
	selection                         chan int
	cancel                            context.CancelFunc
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
	done := make(chan struct{})
	b := objc.NewBlock(func(_ objc.Block) { defer close(done); fn() })
	defer b.Release()
	cls("NSOperationQueue").Send(sel("mainQueue")).Send(sel("addOperationWithBlock:"), b)
	<-done
}

func show(c card, cancel context.CancelFunc) *panel {
	p := &panel{selection: make(chan int, 1), cancel: cancel}
	mainThread(func() {
		const w = 560
		box := func(x, y, width, height float64) rect {
			return rect{Origin: point{X: x, Y: y}, Size: point{X: width, Y: height}}
		}
		label := cls("NSTextField").Send(sel("wrappingLabelWithString:"), ns(c.body))
		size := objc.Send[point](label, sel("sizeThatFits:"), point{X: w - 40, Y: 10000})
		// A 500-character CJK transcript and consent text can exceed
		// 270 points. Text-only cards have room without the image.
		maxHeight := 400.0
		if c.preview != nil {
			maxHeight = 270
		}
		if size.Y > maxHeight || size.Y <= 0 {
			p.selection <- -3
			return
		}
		bodyHeight := size.Y + 10
		bottom := float64(60)
		if c.preview != nil {
			bottom += 280
		}
		if c.choices != nil {
			bottom += 40
		}
		h := bottom + bodyHeight + 12
		// NSTitledWindowMask | NSNonactivatingPanelMask
		p.win = cls("NSPanel").Send(sel("alloc")).Send(sel("initWithContentRect:styleMask:backing:defer:"), box(0, 0, w, h), uint64(129), uint64(2), false)
		p.win.Send(sel("setReleasedWhenClosed:"), false)
		p.win.Send(sel("setTitle:"), ns("WebBrain Companion  ·  "+c.title))
		p.win.Send(sel("setFloatingPanel:"), true)
		p.win.Send(sel("setHidesOnDeactivate:"), false)
		p.win.Send(sel("setBecomesKeyOnlyIfNeeded:"), true)
		p.win.Send(sel("setCollectionBehavior:"), uint64(1<<8|1<<1)) // full-screen auxiliary, active Space
		content := p.win.Send(sel("contentView"))
		add := func(view id, area rect) {
			view.Send(sel("setFrame:"), area)
			content.Send(sel("addSubview:"), view)
		}
		add(label, box(20, bottom, w-40, bodyHeight))
		if c.preview != nil {
			data := cls("NSData").Send(sel("dataWithBytes:length:"), c.preview, uint64(len(c.preview)))
			runtime.KeepAlive(c.preview)
			img := cls("NSImage").Send(sel("alloc")).Send(sel("initWithData:"), data)
			if img == 0 {
				p.selection <- -1
				return
			}
			view := cls("NSImageView").Send(sel("imageViewWithImage:"), img)
			img.Send(sel("release"))
			view.Send(sel("setImageScaling:"), int64(0))
			add(view, box(20, 65, w-40, 265))
		}
		if c.choices != nil {
			p.picker = cls("NSPopUpButton").Send(sel("alloc")).Send(sel("initWithFrame:pullsDown:"), box(20, 60, w-40, 30), false)
			p.picker.Send(sel("addItemWithTitle:"), ns(c.prompt))
			for _, choice := range c.choices {
				p.picker.Send(sel("addItemWithTitle:"), ns(choice))
			}
			content.Send(sel("addSubview:"), p.picker)
			p.picker.Send(sel("release"))
		}
		button := func(title string, x float64) id {
			btn := cls("NSButton").Send(sel("buttonWithTitle:target:action:"), ns(title), buttons, sel("answer:"))
			width := float64(200)
			if c.canSwitch {
				width = 170
			}
			add(btn, box(x, 14, width, 34))
			return btn
		}
		stop := tr("Stop", "Durdur")
		if c.dismiss {
			stop = tr("Close", "Kapat")
		}
		p.stop = button(stop, 15)
		if c.button != "" {
			if c.canSwitch {
				p.change = button(tr("Switch window…", "Pencere değiştir…"), 195)
				p.accept = button(c.button, w-185)
			} else {
				p.accept = button(c.button, w-215)
			}
		}
		if p.picker != 0 {
			chosen := c.suggested > 0 && c.suggested <= len(c.choices)
			if chosen {
				p.picker.Send(sel("selectItemAtIndex:"), c.suggested)
			}
			p.accept.Send(sel("setEnabled:"), chosen)
			p.picker.Send(sel("setTarget:"), buttons)
			p.picker.Send(sel("setAction:"), sel("modelPicked:"))
		}
		visible = p
		p.win.Send(sel("center"))
		p.win.Send(sel("orderFrontRegardless"))
	})
	return p
}

func (p *panel) close() {
	mainThread(func() {
		if visible == p {
			visible = nil
		}
		p.win.Send(sel("close"))
		p.win.Send(sel("release"))
	})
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

func (m *mac) choose(ctx context.Context, task string, models []string) (string, error) {
	initial := m.bundle
	if !permitted(initial) {
		initial = tr("Choose a starting window", "Başlangıç penceresini seç")
	}
	idx, err := ask(ctx, card{
		title: tr("Desktop control", "Masaüstü denetimi"),
		body: fmt.Sprintf("%s\n%q\n\n%s", initial, task, tr(
			"Preview the active window locally. Each image and the task go to your chosen model only after review. Its provider may be remote and charge for use. Never share secrets. Each action needs your permission.",
			"Etkin pencereyi yerel olarak önizle. Her görüntü ve görev yalnızca onayınla seçtiğin modele gider. Sağlayıcı uzak olabilir ve ücret alabilir. Gizli bilgi paylaşma. Her adım için onayın gerekir.")),
		choices: models, prompt: tr("Choose a vision model…", "Bir görüntü modeli seç…"), button: tr("Preview window", "Pencereyi önizle"),
	})
	if err != nil {
		return "", err
	}
	if idx >= len(models) {
		return "", errPlan
	}
	if !trusted() {
		// Open only the fixed Accessibility pane after an explicit gesture.
		if _, err := ask(ctx, card{title: tr("Accessibility", "Erişilebilirlik"),
			body: tr("Allow WebBrain Companion to use Accessibility to interact with controls. Retry after granting access.",
				"Denetimlere erişmek için WebBrain Companion'a Erişilebilirlik izni ver. Ardından yeniden dene."),
			button: tr("Open Settings", "Ayarları aç")}); err != nil {
			return "", err
		}
		mainThread(func() {
			url := cls("NSURL").Send(sel("URLWithString:"), ns("x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility"))
			cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("openURL:"), url)
		})
		return "", errPermission
	}
	if !canCapture() {
		mainThread(func() { requestCapture() })
		return "", errPermission
	}
	if !permitted(m.bundle) || m.check() != nil {
		if err := m.pickTarget(ctx, action{Kind: "switch_window"}, false); err != nil {
			return "", err
		}
	}
	return models[idx], nil
}

func (m *mac) share(ctx context.Context, f frame, model string, step int) error {
	_, err := ask(ctx, card{
		title: fmt.Sprintf("%s %d/%d", tr("Share preview", "Önizlemeyi paylaş"), step, maxSteps),
		body: fmt.Sprintf("%s  →  %s\n%s", m.bundle, model, tr(
			"Share this window, app ID, task and reviewed history? Switching skips this image. Stop if sensitive information is visible.",
			"Pencere, uygulama kimliği, görev ve onaylı geçmiş gönderilsin mi? Pencere değiştirirsen bu görüntü gönderilmez. Gizli bilgi varsa durdur.")),
		preview: f.image, canSwitch: true, button: tr("Send once", "Bir kez gönder"),
	})
	if err != nil {
		return err
	}
	return m.check()
}

func (m *mac) progress(_ context.Context, cancel context.CancelFunc, model string) func() {
	return show(card{title: tr("Reviewing window…", "Pencere inceleniyor…"), body: model}, cancel).close
}

func (m *mac) finish(ctx context.Context, err error) {
	if errors.Is(err, context.Canceled) {
		return
	}
	msg := tr("The model reported completion. Check the result in your app.", "Model tamamlandığını bildirdi. Sonucu uygulamada kontrol et.")
	if err != nil {
		msg = err.Error()
	}
	if errors.Is(err, errUnsafe) {
		msg = tr("Protected or unsupported control. Try a regular Finder, Notes, TextEdit, Mail or Calculator window without sensitive content.",
			"Korumalı veya desteklenmeyen denetim. Gizli bilgi içermeyen normal bir Finder, Notlar, TextEdit, Mail ya da Hesap Makinesi penceresi dene.")
	}
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	_, _ = ask(ctx, card{title: tr("Desktop control", "Masaüstü denetimi"), body: msg, dismiss: true})
}
