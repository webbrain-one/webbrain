package desktop

import (
	"context"
	"math"
	"runtime"
	"time"

	"github.com/ebitengine/purego/objc"
	"github.com/esokullu/webbrain-systray/internal/icons"
)

// One nonactivating AppKit surface for the current gesture. All ownership,
// including deferred dismissal and the meter's last frame, is main-thread only.
var surface id

func box(x, y, width, height float64) rect {
	return rect{Origin: point{X: x, Y: y}, Size: point{X: width, Y: height}}
}

// AppKit coordinates include negative origins for displays left of or below
// the main display. Keep the pointer outside buttons and the Dock unobscured.
func beside(mouse point, bounds rect, width, height float64) rect {
	left, bottom := bounds.Origin.X+8, bounds.Origin.Y+8
	right, top := left+bounds.Size.X-16, bottom+bounds.Size.Y-16
	x, y := mouse.X+20, mouse.Y-14-height
	if x+width > right {
		x = mouse.X - 18 - width
	}
	if y < bottom {
		y = mouse.Y + 18
	}
	return box(max(left, min(x, right-width)), max(bottom, min(y, top-height)), width, height)
}

func cursorScreen() (point, rect) {
	mouse := objc.Send[point](cls("NSEvent"), sel("mouseLocation"))
	screens := cls("NSScreen").Send(sel("screens"))
	screen := cls("NSScreen").Send(sel("mainScreen"))
	for i, n := 0, objc.Send[int](screens, sel("count")); i < n; i++ {
		s := screens.Send(sel("objectAtIndex:"), i)
		f := objc.Send[rect](s, sel("frame"))
		x, y := mouse.X-f.Origin.X, mouse.Y-f.Origin.Y
		if x >= 0 && y >= 0 && x < f.Size.X && y < f.Size.Y {
			screen = s
			break
		}
	}
	return mouse, objc.Send[rect](screen, sel("visibleFrame"))
}

func hudColor(rgb int, alpha float64) id {
	return cls("NSColor").Send(sel("colorWithSRGBRed:green:blue:alpha:"), float64(rgb>>16&255)/255, float64(rgb>>8&255)/255, float64(rgb&255)/255, alpha)
}

func rounded(v id, radius float64, color id) {
	v.Send(sel("setWantsLayer:"), true)
	layer := v.Send(sel("layer"))
	layer.Send(sel("setCornerRadius:"), radius)
	layer.Send(sel("setMasksToBounds:"), true)
	layer.Send(sel("setBackgroundColor:"), color.Send(sel("CGColor")))
}

func hudLabel(text string, size, weight float64, ink id) id {
	v := cls("NSTextField").Send(sel("wrappingLabelWithString:"), ns(text))
	v.Send(sel("setFont:"), cls("NSFont").Send(sel("systemFontOfSize:weight:"), size, weight))
	v.Send(sel("setTextColor:"), ink)
	return v
}

func fitLabel(v id, width float64) point {
	return objc.Send[point](v, sel("sizeThatFits:"), point{X: width, Y: 10000})
}

func hudImage(png []byte) id {
	data := cls("NSData").Send(sel("dataWithBytes:length:"), png, uint64(len(png)))
	runtime.KeepAlive(png)
	img := cls("NSImage").Send(sel("alloc")).Send(sel("initWithData:"), data)
	if img == 0 {
		return 0
	}
	view := cls("NSImageView").Send(sel("imageViewWithImage:"), img)
	img.Send(sel("release"))
	view.Send(sel("setImageScaling:"), int64(0))
	return view
}

func hudButton(title string, primary bool) id {
	btn := cls("NSButton").Send(sel("buttonWithTitle:target:action:"), ns(title), buttons, sel("answer:"))
	btn.Send(sel("setBordered:"), false)
	btn.Send(sel("setFont:"), cls("NSFont").Send(sel("systemFontOfSize:weight:"), 13.0, 0.23))
	bg, fg := hudColor(0x494653, 1), hudColor(0xffffff, 1)
	if primary {
		bg, fg = hudColor(0xd8d1ff, 1), hudColor(0x312755, 1)
	}
	btn.Send(sel("setContentTintColor:"), fg)
	rounded(btn, 15, bg)
	return btn
}

// Keep screen-space stable while the user targets a control. Re-anchor only
// at state transitions. The status pill and review use the very same panel.
func show(c card, cancel context.CancelFunc) *panel {
	p := &panel{selection: make(chan int, 1), cancel: cancel}
	mainThread(func() {
		defer func() {
			// Do not leave the last state on screen if this one could not fit.
			if p.win == 0 && visible != nil {
				visible.retire()
				surface.Send(sel("orderOut:"), id(0))
				surface.Send(sel("setContentView:"), id(0))
			}
		}()
		mouse, frame := cursorScreen()
		body := hudLabel(c.body, 13, 0, hudColor(0xe4e2ed, 1))
		title := hudLabel(c.title, 14, 0.28, hudColor(0xffffff, 1))
		compact := c.preview == nil && c.choices == nil && c.body == ""
		w := min(430.0, frame.Size.X-16)
		if c.preview != nil {
			w = min(504.0, frame.Size.X-16)
		}
		extra := 0.0
		switch {
		case c.listening:
			extra = 46
		case c.progress, c.done:
			extra = 26
		}
		btnWidth := 0.0
		if c.button != "" {
			btnWidth = max(82, math.Ceil(fitLabel(hudLabel(c.button, 13, 0.23, hudColor(0xffffff, 1)), w).X)+28)
		}
		inline := 0.0
		if compact && c.button != "" {
			inline = btnWidth + 6
		}
		stopWidth := 38.0 + inline
		if c.done {
			stopWidth = 8
		}
		if compact {
			size := fitLabel(title, 320)
			w = min(w, max(47, math.Ceil(size.X))+52+stopWidth+extra)
		}
		titleWidth := w - 49 - stopWidth - extra
		titleHeight := math.Ceil(fitLabel(title, titleWidth).Y)
		head := max(46, titleHeight+18)
		bodyHeight, bottom, previewHeight := 0.0, 0.0, 0.0
		if c.body != "" {
			bodyHeight = math.Ceil(fitLabel(body, w-36).Y) + 10
		}
		if !compact && c.button != "" {
			bottom = 47
		} else if c.body != "" {
			bottom = 6
		}
		if c.choices != nil {
			bottom += 40
		}
		if c.preview != nil {
			previewHeight = min(250, frame.Size.Y-24-head-bodyHeight-bottom)
		}
		h := head + bodyHeight + bottom + previewHeight
		if titleWidth < 50 || titleHeight <= 0 || h > frame.Size.Y-16 || (c.preview != nil && previewHeight < 130) {
			p.selection <- -3
			return
		}
		area := beside(mouse, frame, w, h)
		content := cls("NSView").Send(sel("alloc")).Send(sel("initWithFrame:"), box(0, 0, w, h))
		defer content.Send(sel("release"))
		rounded(content, min(h/2, 23), hudColor(0x292733, 0.97))
		add := func(v id, r rect) {
			v.Send(sel("setFrame:"), r)
			content.Send(sel("addSubview:"), v)
		}
		mid := h - head/2
		add(hudImage(icons.PNG), box(12, mid-12, 24, 24))
		add(title, box(45, math.Floor(mid-titleHeight/2), titleWidth, titleHeight))
		if !c.done {
			p.stop = hudButton("×", false)
			p.stop.Send(sel("setFont:"), cls("NSFont").Send(sel("systemFontOfSize:"), 20.0))
			stop := tr("Stop", "Durdur")
			if c.dismiss {
				stop = tr("Close", "Kapat")
			}
			p.stop.Send(sel("setAccessibilityLabel:"), ns(stop))
			p.stop.Send(sel("setToolTip:"), ns(stop))
			add(p.stop, box(w-stopWidth, mid-15, 30, 30))
		}
		if c.body != "" {
			add(body, box(18, h-head-bodyHeight+10, w-36, bodyHeight-10))
		}
		if c.preview != nil {
			preview := hudImage(c.preview)
			if preview == 0 {
				p.selection <- -1
				return
			}
			add(preview, box(14, bottom+8, w-28, previewHeight-8))
		}
		if c.button != "" {
			p.accept = hudButton(c.button, true)
			if compact {
				add(p.accept, box(w-8-btnWidth, mid-15, btnWidth, 30))
			} else {
				add(p.accept, box(w-14-btnWidth, 12, btnWidth, 30))
			}
			if c.canSwitch {
				p.change = hudButton(tr("Switch window…", "Pencere değiştir…"), false)
				add(p.change, box(14, 12, 151, 30))
			}
		}
		if c.choices != nil {
			p.picker = cls("NSPopUpButton").Send(sel("alloc")).Send(sel("initWithFrame:pullsDown:"), box(14, 52, w-28, 30), false)
			p.picker.Send(sel("addItemWithTitle:"), ns(c.prompt))
			for _, choice := range c.choices {
				p.picker.Send(sel("addItemWithTitle:"), ns(choice))
			}
			content.Send(sel("addSubview:"), p.picker)
			p.picker.Send(sel("release"))
			chosen := c.suggested > 0 && c.suggested <= len(c.choices)
			if chosen {
				p.picker.Send(sel("selectItemAtIndex:"), c.suggested)
			}
			p.accept.Send(sel("setEnabled:"), chosen)
			p.picker.Send(sel("setTarget:"), buttons)
			p.picker.Send(sel("setAction:"), sel("modelPicked:"))
		}
		if c.listening {
			p.meter(content, w-stopWidth-47, mid, c.meter)
		} else if c.progress {
			spin := cls("NSProgressIndicator").Send(sel("alloc")).Send(sel("initWithFrame:"), box(w-63, mid-8, 16, 16))
			spin.Send(sel("setStyle:"), int64(1))
			spin.Send(sel("setControlSize:"), int64(1))
			content.Send(sel("addSubview:"), spin)
			spin.Send(sel("startAnimation:"), id(0))
			spin.Send(sel("release"))
		} else if c.done {
			add(hudLabel("✓", 17, 0.35, hudColor(0xa4f2bd, 1)), box(w-31, mid-11, 20, 22))
		}
		if visible != nil {
			visible.retire()
		}
		if surface == 0 {
			// Borderless NSNonactivatingPanelMask. No title bar, key focus,
			// app switch, Dock item or separate window in Mission Control.
			surface = cls("NSPanel").Send(sel("alloc")).Send(sel("initWithContentRect:styleMask:backing:defer:"), area, uint64(128), uint64(2), false)
			surface.Send(sel("setReleasedWhenClosed:"), false)
			surface.Send(sel("setOpaque:"), false)
			surface.Send(sel("setBackgroundColor:"), cls("NSColor").Send(sel("clearColor")))
			surface.Send(sel("setAppearance:"), cls("NSAppearance").Send(sel("appearanceNamed:"), ns("NSAppearanceNameDarkAqua")))
			surface.Send(sel("setHasShadow:"), true)
			surface.Send(sel("setLevel:"), int64(25))
			surface.Send(sel("setHidesOnDeactivate:"), false)
			surface.Send(sel("setBecomesKeyOnlyIfNeeded:"), true)
			surface.Send(sel("setCollectionBehavior:"), uint64(1<<8|1<<6|1<<4|1))
		}
		p.win = surface
		p.win.Send(sel("setFrame:display:"), area, false)
		p.win.Send(sel("setContentView:"), content)
		p.win.Send(sel("setIgnoresMouseEvents:"), c.done)
		p.win.Send(sel("invalidateShadow"))
		visible = p
		p.win.Send(sel("orderFrontRegardless"))
	})
	return p
}

func (p *panel) retire() {
	if p.stopMotion != nil {
		p.stopMotion()
	}
	if visible == p {
		visible = nil
	}
}

func (p *panel) close() {
	mainThread(func() {
		if visible != p {
			return
		}
		// Keep a stop control available between reviews, including during
		// discovery, capture and action verification.
		if gesture != nil && gesture.stop != nil {
			show(card{title: tr("Working…", "Çalışıyor…"), progress: true}, gesture.stop)
			return
		}
		p.retire()
		p.win.Send(sel("orderOut:"), id(0))
		p.win.Send(sel("setContentView:"), id(0))
	})
}

// Render recent microphone peaks at 20 Hz. Only amplitudes enter the view.
func (p *panel) meter(parent id, x, y float64, level func() float64) {
	bars := [9]id{}
	for i := range bars {
		bars[i] = cls("NSView").Send(sel("alloc")).Send(sel("initWithFrame:"), box(x+float64(i)*5, y-2, 3, 4))
		rounded(bars[i], 1.5, hudColor(0xc9bbff, 1))
		parent.Send(sel("addSubview:"), bars[i])
		bars[i].Send(sel("release"))
	}
	if level == nil {
		return
	}
	ctx, cancel := context.WithCancel(context.Background())
	p.stopMotion = cancel
	go func() {
		ticker := time.NewTicker(50 * time.Millisecond)
		defer ticker.Stop()
		var peaks [len(bars)]float64
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				copy(peaks[:], peaks[1:])
				peaks[len(peaks)-1] = min(1, math.Sqrt(max(0, level())*2))
				mainThread(func() {
					if visible != p {
						return
					}
					for i, bar := range bars {
						h := math.Round(4 + 18*peaks[i])
						bar.Send(sel("setFrame:"), box(x+float64(i)*5, y-h/2, 3, h))
					}
				})
			}
		}
	}()
}
