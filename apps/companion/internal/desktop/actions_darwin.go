package desktop

import (
	"context"
	"fmt"
)

type target struct {
	control                         id
	selected                        [2]int64
	role, label, subrole, operation string
}

func textRole(role string) bool {
	return role == "AXTextArea" || role == "AXTextField" || role == "AXComboBox"
}

// Use AX actions on an identified control. No global synthetic keystrokes,
// cursor events, AppleScript, pasted commands or focus-by-coordinate fallback.
func (m *mac) resolve(f frame, a action) (target, error) {
	if err := m.check(); err != nil {
		return target{}, err
	}
	r, err := windowBounds(m.window)
	if err != nil || r != m.bounds {
		return target{}, errChanged
	}
	x := r.Origin.X + (float64(a.X)+0.5)*r.Size.X/float64(f.size.X)
	y := r.Origin.Y + (float64(a.Y)+0.5)*r.Size.Y/float64(f.size.Y)
	var e id
	if hitTest(m.app, float32(x), float32(y), &e) != 0 || e == 0 {
		return target{}, errUnsafe
	}
	defer func() {
		if e != 0 {
			release(e)
		}
	}()
	for depth := 0; depth < 10 && e != 0; depth++ {
		if protected(e) {
			return target{}, errUnsafe
		}
		role := attr(e, "AXRole")
		if role == "AXWindow" || role == "AXApplication" || role == "AXWebArea" {
			break
		}
		op := ""
		var selected [2]int64
		switch a.Kind {
		case "scroll_up", "scroll_down":
			if role == "AXScrollArea" {
				bar := element(e, "AXVerticalScrollBar")
				if bar == 0 {
					return target{}, errUnsafe
				}
				release(e)
				e, role = bar, attr(bar, "AXRole")
				if role != "AXScrollBar" {
					return target{}, errUnsafe
				}
				op = "AXIncrement"
				if a.Kind == "scroll_up" {
					op = "AXDecrement"
				}
			}
		case "insert":
			if textRole(role) {
				focused := element(m.app, "AXFocusedUIElement")
				if focused == 0 {
					return target{}, errUnsafe
				}
				defer release(focused)
				if !equal(e, focused) {
					return target{}, errChanged
				}
				var ok bool
				selected, ok = selection(e)
				if !ok {
					return target{}, errUnsafe
				}
				op = "AXSelectedText"
			}
		case "click":
			switch role {
			case "AXButton", "AXCheckBox", "AXRadioButton", "AXDisclosureTriangle", "AXMenuButton", "AXPopUpButton":
				op = "AXPress"
			case "AXRow", "AXCell":
				op = "AXSelected"
			default:
				if textRole(role) {
					op = "AXFocused"
				}
			}
		}
		if op != "" {
			win := element(e, "AXWindow")
			if win == 0 {
				return target{}, errChanged
			}
			defer release(win)
			if !equal(win, m.window) {
				return target{}, errChanged
			}
			label := attr(e, "AXTitle")
			if label == "" {
				label = attr(e, "AXDescription")
			}
			if label != "" && !plain(label, 120) {
				return target{}, errUnsafe
			}
			return target{control: retain(e), selected: selected, role: role, label: label, subrole: attr(e, "AXSubrole"), operation: op}, nil
		}
		parent := element(e, "AXParent")
		release(e)
		e = parent
	}
	return target{}, errUnsafe
}

func (m *mac) act(ctx context.Context, f frame, a action) error {
	t, err := m.resolve(f, a)
	if err != nil {
		return err
	}
	defer release(t.control)
	if !simpleScroll(t, a) {
		if err := reviewAction(ctx, m.bundle, f, a, t); err != nil {
			return err
		}
	}
	// Any change to the approved window or the pixels local to the target
	// invalidates the proposal. Never resubmit a dispatched action on failure.
	fresh, err := m.capture(ctx)
	if err != nil {
		return err
	}
	if !sameArea(f, fresh, a) {
		return errChanged
	}
	current, err := m.resolve(fresh, a)
	if err != nil {
		return err
	}
	defer release(current.control)
	if !equal(current.control, t.control) || current.operation != t.operation || current.role != t.role || current.label != t.label || current.subrole != t.subrole || current.selected != t.selected {
		return errChanged
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if pid, bundle := front(); pid != m.pid || bundle != m.bundle || secureInput() {
		return errChanged
	}
	return dispatchTarget(t, a)
}

// Both the vision agent and local Voice commands must resolve, review and
// recheck their own targets before reaching this narrow native dispatcher.
func dispatchTarget(t target, a action) error {
	var status int32
	switch t.operation {
	case "AXSelectedText":
		status = setAttribute(t.control, ns(t.operation), ns(a.Text))
	case "AXFocused", "AXSelected":
		status = setAttribute(t.control, ns(t.operation), cls("NSNumber").Send(sel("numberWithBool:"), true))
	case "AXPress", "AXIncrement", "AXDecrement":
		status = perform(t.control, ns(t.operation))
	default:
		return errUnsafe
	}
	if status != 0 {
		return errChanged
	}
	return nil
}

func simpleScroll(t target, a action) bool {
	return t.role == "AXScrollBar" && ((a.Kind == "scroll_down" && t.operation == "AXIncrement") || (a.Kind == "scroll_up" && t.operation == "AXDecrement"))
}

func reviewAction(ctx context.Context, bundle string, f frame, a action, t target) error {
	preview, err := mark(f, a)
	if err != nil {
		return err
	}

	description := map[string]string{
		"AXPress":        tr("Press control", "Denetimi tıkla"),
		"AXSelected":     tr("Select item", "Öğeyi seç"),
		"AXFocused":      tr("Focus field", "Alana odaklan"),
		"AXSelectedText": tr("Insert text", "Metin ekle"),
	}
	title := description[t.operation]
	if title == "" {
		return errUnsafe
	}
	label := bundle
	if t.label != "" {
		label += fmt.Sprintf(" · %q", t.label)
	}
	if t.operation == "AXPress" {
		label += "\n" + tr("A press may submit or delete data. Check the target before allowing.", "Tıklama veri gönderebilir veya silebilir. İzin vermeden önce hedefi kontrol et.")
	}
	if a.Kind == "insert" {
		label += fmt.Sprintf("\n%s %q", tr("Insert in place of selection", "Seçim yerine ekle"), a.Text)
	}
	if _, err := ask(ctx, card{title: title, body: label, preview: preview, button: tr("Allow once", "Bir kez izin ver")}); err != nil {
		return err
	}
	return nil
}
