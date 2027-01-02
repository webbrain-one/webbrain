package desktop

import (
	"context"
	"errors"
	"fmt"
	"runtime"
	"strings"
	"time"

	"github.com/ebitengine/purego/objc"
)

// A selected point never stores an AX text value, selected text, clipboard,
// image or document contents. These references never leave the process.
type liveTarget struct {
	window, control, scroll id
	at                      point
	observed                time.Time
	sessionDone             <-chan struct{}
	state                   liveState
}

type liveState struct {
	pid                                             int32
	bundle, title, role, subrole, identifier, label string
	window, bounds                                  rect
	checked                                         bool
}

func (t liveTarget) close() {
	for _, ref := range []id{t.window, t.control, t.scroll} {
		if ref != 0 {
			release(ref)
		}
	}
}

func (t liveTarget) same(u liveTarget) bool {
	return t.state == u.state && equal(t.window, u.window) && equal(t.control, u.control) &&
		(t.scroll == u.scroll || (t.scroll != 0 && u.scroll != 0 && equal(t.scroll, u.scroll)))
}

func (t liveTarget) description() string {
	s := t.state
	role := strings.TrimPrefix(s.role, "AX")
	if s.label == "" {
		return role
	}
	return fmt.Sprintf("%s %q", role, s.label)
}

func (m *mac) observeWindow() error {
	if err := m.checkWindow(false); err != nil {
		return err
	}
	if setTimeout(m.app, 0.15) != 0 {
		return errChanged
	}
	b, err := windowBounds(m.window)
	if err != nil || (m.bounds != (rect{}) && b != m.bounds) {
		return errChanged
	}
	m.bounds = b
	return nil
}

func contains(r rect, p point) bool {
	return p.X >= r.Origin.X && p.Y >= r.Origin.Y && p.X < r.Origin.X+r.Size.X && p.Y < r.Origin.Y+r.Size.Y
}

func isLiveRole(role string) bool {
	switch role {
	case "AXButton", "AXCheckBox", "AXRadioButton", "AXDisclosureTriangle", "AXMenuButton", "AXPopUpButton", "AXRow", "AXCell", "AXScrollArea":
		return true
	}
	return textRole(role)
}

func liveLabel(e id) string {
	label := attr(e, "AXTitle")
	if label == "" {
		label = attr(e, "AXDescription")
	}
	return strings.TrimSpace(label)
}

func flag(e id, name string) (bool, bool) {
	var v id
	if copyAttribute(e, ns(name), &v) != 0 || v == 0 {
		return false, false
	}
	defer release(v)
	// AXValue on a checkbox can be mixed. Never toggle an unknown state.
	if typeID(v) == numberID() {
		n := objc.Send[float64](v, sel("doubleValue"))
		return n == 1, n == 0 || n == 1
	}
	if equal(v, cls("NSNumber").Send(sel("numberWithBool:"), true)) {
		return true, true
	}
	if equal(v, cls("NSNumber").Send(sel("numberWithBool:"), false)) {
		return false, true
	}
	return false, false
}

// Resolve a hit and walk *all the way* up to the original native window.
// Never accept a child of a web area, sheet or protected control. Each
// returned target owns its AX references until close or transfer to Point.
func (m *mac) observeAt(ctx context.Context, at point, scrollOnly bool) (liveTarget, error) {
	title, ok := windowTitle(m.window, m.pid)
	if !ok || !contains(m.bounds, at) || (title != "" && !plain(title, 120)) {
		return liveTarget{}, errUnsafe
	}
	var hit id
	if hitTest(m.app, float32(at.X), float32(at.Y), &hit) != 0 || hit == 0 {
		return liveTarget{}, errNoMatch
	}
	defer release(hit)
	var chosen, scroll id
	var role string
	for depth, e := 0, hit; depth < 16 && e != 0; depth++ {
		if err := ctx.Err(); err != nil {
			return liveTarget{}, err
		}
		var owner int32
		if elementPID(e, &owner) != 0 || owner != m.pid || protected(e) {
			return liveTarget{}, errUnsafe
		}
		if equal(e, m.window) {
			if chosen == 0 {
				return liveTarget{}, errNoMatch
			}
			bounds, err := elementBounds(chosen, 1)
			if err != nil || !contains(bounds, at) {
				return liveTarget{}, errChanged
			}
			s := liveState{
				pid: m.pid, bundle: m.bundle, title: title, role: role, subrole: attr(chosen, "AXSubrole"),
				identifier: attr(chosen, "AXIdentifier"), label: liveLabel(chosen), bounds: bounds, window: m.bounds,
			}
			if (s.label != "" && !plain(s.label, 80)) || sensitive.MatchString(s.label) || sensitive.MatchString(s.identifier) {
				return liveTarget{}, errUnsafe
			}
			if enabled, known := flag(chosen, "AXEnabled"); known && !enabled {
				return liveTarget{}, errUnsafe
			}
			if role == "AXCheckBox" {
				if s.checked, ok = flag(chosen, "AXValue"); !ok {
					return liveTarget{}, errUnsafe
				}
			}
			if scroll != 0 {
				retain(scroll)
			}
			return liveTarget{control: retain(chosen), window: retain(m.window), scroll: scroll, at: at, observed: time.Now(), state: s}, nil
		}
		r := attr(e, "AXRole")
		switch r {
		case "", "AXApplication", "AXWindow", "AXWebArea", "AXSheet", "AXDialog", "AXMenu", "AXMenuBar":
			return liveTarget{}, errUnsafe
		case "AXScrollArea":
			if scroll == 0 {
				bar := element(e, "AXVerticalScrollBar")
				if bar != 0 {
					defer release(bar)
					if win := element(bar, "AXWindow"); win != 0 {
						defer release(win)
						if equal(win, m.window) && attr(bar, "AXRole") == "AXScrollBar" && !protected(bar) && elementPID(bar, &owner) == 0 && owner == m.pid {
							scroll = bar
						}
					}
				}
			}
		}
		if chosen == 0 && isLiveRole(r) && (!scrollOnly || r == "AXScrollArea") {
			chosen, role = e, r
		}
		e = element(e, "AXParent")
		if e != 0 {
			defer release(e)
		}
	}
	return liveTarget{}, errUnsafe
}

// Bounded, local name lookup. Avoid walking pages, document text, secret
// controls or unbounded lists. A truncated scan cannot establish uniqueness.
func (m *mac) observeNamed(ctx context.Context, cmds []liveCommand) ([]liveTarget, error) {
	ctx, cancel := context.WithTimeout(ctx, 1500*time.Millisecond)
	defer cancel()
	const maxNodes = 192
	queue := []id{m.window}
	found := make([]id, len(cmds))
	for i := 0; i < len(queue); i++ {
		if ctx.Err() != nil {
			return nil, errNoMatch
		}
		e := queue[i]
		role := attr(e, "AXRole")
		switch role {
		case "", "AXApplication", "AXWebArea", "AXSheet", "AXDialog", "AXMenuBar", "AXMenu", "AXStaticText", "AXImage":
			continue
		}
		if e != m.window && (role == "AXWindow" || protected(e)) {
			continue
		}
		if isLiveRole(role) {
			label := normalizeName(liveLabel(e))
			for j, cmd := range cmds {
				scroll := strings.HasPrefix(cmd.kind, "scroll_")
				if scroll != (role == "AXScrollArea") || (cmd.name != "" && label != cmd.name) {
					continue
				}
				if found[j] != 0 {
					return nil, errPoint
				}
				found[j] = e
			}
			if textRole(role) {
				continue
			}
		}
		var children id
		if copyAttribute(e, ns("AXChildren"), &children) != 0 || children == 0 {
			continue
		}
		defer release(children)
		if typeID(children) != arrayID() {
			return nil, errChanged
		}
		n := objc.Send[int](children, sel("count"))
		if n > maxNodes-len(queue) {
			return nil, errNoMatch
		}
		for j := 0; j < n; j++ {
			child := children.Send(sel("objectAtIndex:"), j)
			if child == 0 || typeID(child) != elementID() {
				return nil, errChanged
			}
			queue = append(queue, child)
		}
	}
	var targets []liveTarget
	success := false
	defer func() {
		if !success {
			for _, t := range targets {
				t.close()
			}
		}
	}()
	for i, e := range found {
		if e == 0 {
			return nil, errNoMatch
		}
		b, err := elementBounds(e, 1)
		if err != nil {
			return nil, errChanged
		}
		at := point{X: b.Origin.X + b.Size.X/2, Y: b.Origin.Y + b.Size.Y/2}
		t, err := m.observeAt(ctx, at, strings.HasPrefix(cmds[i].kind, "scroll_"))
		if err != nil {
			return nil, err
		}
		targets = append(targets, t)
		if !equal(t.control, e) || (cmds[i].name != "" && normalizeName(t.state.label) != cmds[i].name) {
			return nil, errChanged
		}
	}
	success = true
	return targets, nil
}

type nativeStep struct {
	target          liveTarget
	op, description string
	groupable       bool
}

func prepareNative(cmd liveCommand, t liveTarget) (nativeStep, error) {
	s := t.state
	step := nativeStep{target: t}
	name := t.description()
	if cmd.number > 0 {
		// The user may have selected a different set since queuing this
		// command. Show the original point's position as well as its number.
		name = fmt.Sprintf("#%d · %s (%.0f, %.0f)", cmd.number, name, t.at.X, t.at.Y)
	}
	switch cmd.kind {
	case "scroll_up", "scroll_down":
		if t.scroll == 0 {
			return nativeStep{}, errUnsafe
		}
		step.op, step.description = "AXIncrement", tr("Scroll down", "Aşağı kaydır")
		if cmd.kind == "scroll_up" {
			step.op, step.description = "AXDecrement", tr("Scroll up", "Yukarı kaydır")
		}
		step.groupable = true
	case "click", "focus", "select", "check", "uncheck", "toggle":
		switch {
		case textRole(s.role) && (cmd.kind == "click" || cmd.kind == "focus"):
			step.op, step.description, step.groupable = "AXFocused", tr("Focus", "Odaklan"), true
		case (s.role == "AXRow" || s.role == "AXCell") && (cmd.kind == "click" || cmd.kind == "select"):
			step.op, step.description, step.groupable = "AXSelected", tr("Select", "Seç"), true
		case s.role == "AXCheckBox" && cmd.kind != "focus" && cmd.kind != "select":
			step.op, step.description, step.groupable = "AXPress", tr("Check", "İşaretle"), true
			if s.checked {
				step.description = tr("Uncheck", "İşareti kaldır")
			}
			if (cmd.kind == "check" && s.checked) || (cmd.kind == "uncheck" && !s.checked) {
				step.op, step.description = "skip", tr("Already set", "Zaten ayarlı")
			}
		case (cmd.kind == "click" || (cmd.kind == "select" && s.role == "AXRadioButton")) && isLiveRole(s.role) && s.role != "AXScrollArea":
			step.op, step.description = "AXPress", tr("Press", "Bas")
		default:
			return nativeStep{}, errUnsafe
		}
	default:
		return nativeStep{}, errUnsafe
	}
	step.description += " · " + name
	return step, nil
}

func (t liveTarget) valid() bool {
	select {
	case <-t.sessionDone:
		return false
	default:
		return t.control != 0 && t.window != 0 && time.Since(t.observed) < pointLifetime
	}
}

func (m *mac) recheck(ctx context.Context, t liveTarget) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if !t.valid() || m.pid != t.state.pid || m.bundle != t.state.bundle ||
		m.observeWindow() != nil || !equal(m.window, t.window) {
		return errChanged
	}
	fresh, err := m.observeAt(ctx, t.at, t.state.role == "AXScrollArea")
	if err != nil {
		return errChanged
	}
	defer fresh.close()
	win := element(m.app, "AXFocusedWindow")
	if win == 0 {
		return errChanged
	}
	defer release(win)
	if !t.same(fresh) || !equal(win, t.window) || !t.valid() || !trusted() || secureInput() {
		return errChanged
	}
	app := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
	if objc.Send[int32](app, sel("processIdentifier")) != m.pid {
		return errChanged
	}
	return ctx.Err()
}

func (m *mac) dispatchNative(ctx context.Context, s nativeStep) error {
	t := s.target
	if err := m.recheck(ctx, t); err != nil {
		return err
	}
	control := t.control
	switch s.op {
	case "skip":
		return nil
	case "AXIncrement", "AXDecrement":
		control = t.scroll
	case "AXFocused", "AXSelected", "AXPress":
	default:
		return errUnsafe
	}
	if err := dispatchTarget(target{control: control, operation: s.op}, action{}); err != nil {
		return err
	}
	// A checkbox may be disabled or share state with another target. Wait
	// briefly for its promised state before advancing. Never replay a press.
	if s.op == "AXPress" && t.state.role == "AXCheckBox" {
		until := time.Now().Add(350 * time.Millisecond)
		for {
			if err := ctx.Err(); err != nil {
				return err
			}
			if current, ok := flag(control, "AXValue"); ok && current != t.state.checked {
				return nil
			}
			if time.Now().After(until) {
				return errChanged
			}
			select {
			case <-ctx.Done():
				return ctx.Err()
			case <-time.After(30 * time.Millisecond):
			}
		}
	}
	return nil
}

func runNative(ctx context.Context, task string, cmds []liveCommand, points []Point) error {
	if !running.CompareAndSwap(false, true) {
		return errors.New("another command is already active")
	}
	defer running.Store(false)
	ctx, cancel := context.WithTimeout(ctx, pointLifetime)
	defer cancel()
	panel, err := newVoiceReview()
	if err != nil {
		return err
	}
	defer panel.close()
	m := mac{}
	m.pid, m.bundle = front()
	defer m.unbind()
	if err = m.observeWindow(); err != nil {
		return err
	}
	var targets []liveTarget
	if len(points) == 0 {
		targets, err = m.observeNamed(ctx, cmds)
		if err != nil {
			return err
		}
		defer func() {
			for _, t := range targets {
				t.close()
			}
		}()
	} else {
		defer runtime.KeepAlive(points)
		for _, cmd := range cmds {
			if cmd.number <= 0 || cmd.number > len(points) {
				return errPoint
			}
			p := points[cmd.number-1]
			if p.target == nil || p.Label != p.target.description() {
				return errPoint
			}
			targets = append(targets, *p.target)
		}
	}
	steps := make([]nativeStep, len(cmds))
	groups := make([]bool, len(cmds))
	for i, t := range targets {
		if err = m.recheck(ctx, t); err != nil {
			return err
		}
		step, err := prepareNative(cmds[i], t)
		if err != nil {
			return err
		}
		steps[i], groups[i] = step, step.groupable
	}
	return applyLive(ctx, groups, func(start, end int) error {
		body := fmt.Sprintf("%s · %q\n%q", m.bundle, steps[start].target.state.title, task)
		press := false
		for i := start; i < end; i++ {
			body += fmt.Sprintf("\n%d. %s", i+1, steps[i].description)
			press = press || steps[i].op == "AXPress"
		}
		if press {
			body += "\n" + tr("A press can send or delete data. Check the target.", "Bir basış veri gönderebilir veya silebilir. Hedefi kontrol et.")
		}
		_, err := ask(ctx, card{title: tr("Review local actions", "Yerel işlemleri incele"), body: body, button: tr("Allow once", "Bir kez izin ver")})
		return err
	}, func(i int) error { return m.dispatchNative(ctx, steps[i]) })
}
