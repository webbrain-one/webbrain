package desktop

import (
	"context"
	"fmt"
	"math"
	"runtime"
	"slices"
	"time"

	"github.com/ebitengine/purego/objc"
)

type dwell struct {
	anchor     point
	since      time.Time
	add, fired bool
}

// Allow small hand movements. A newly held Option key selects once. With
// Shift held, moving on to the next control starts a new dwell.
func (d *dwell) ready(now time.Time, at point, option, shift bool) bool {
	if !option {
		*d = dwell{}
		return false
	}
	if d.fired && !d.add {
		return false
	}
	if d.since.IsZero() || shift != d.add || math.Hypot(at.X-d.anchor.X, at.Y-d.anchor.Y) > 6 {
		*d = dwell{anchor: at, since: now, add: shift}
		return false
	}
	if d.fired || now.Sub(d.since) < 300*time.Millisecond {
		return false
	}
	d.fired = true
	return true
}

func selectPoint(current []Point, candidate *liveTarget, appendMode bool) []Point {
	defer runtime.KeepAlive(current)
	if candidate == nil {
		return nil
	}
	if len(current) > 0 && !equal(current[0].target.window, candidate.window) {
		current = nil
	}
	for i, p := range current {
		if equal(p.target.control, candidate.control) {
			candidate.close()
			if !appendMode {
				return nil
			}
			return slices.Delete(slices.Clone(current), i, i+1)
		}
	}
	if !appendMode {
		current = nil
	}
	if len(current) >= maxPoints {
		candidate.close()
		return current
	}
	// A queued command may still own this exact snapshot after the current
	// selection changes. Release references only after the last copy is gone.
	runtime.AddCleanup(candidate, liveTarget.close, *candidate)
	return append(slices.Clone(current), Point{Label: candidate.description(), target: candidate})
}

func pointUnderCursor(ctx context.Context, at point) *liveTarget {
	review, err := newVoiceReview()
	if err != nil {
		return nil
	}
	defer review.close()
	m := mac{}
	m.pid, m.bundle = front()
	defer m.unbind()
	if m.observeWindow() != nil {
		return nil
	}
	t, err := m.observeAt(ctx, at, false)
	if err != nil {
		return nil
	}
	if ctx.Err() != nil || m.observeWindow() != nil {
		t.close()
		return nil
	}
	t.sessionDone = ctx.Done()
	return &t
}

// Badges never accept clicks or take keyboard focus. Their origin uses the
// AppKit bottom-left coordinate system. Accessibility uses top-left.
type pointBadges []id

func (badges *pointBadges) display(points []Point) {
	mainThread(func() {
		for _, w := range *badges {
			w.Send(sel("orderOut:"), id(0))
			w.Send(sel("close"))
			w.Send(sel("release"))
		}
		*badges = nil
		if len(points) == 0 {
			return
		}
		screens := cls("NSScreen").Send(sel("screens"))
		main := screens.Send(sel("firstObject"))
		if main == 0 {
			return
		}
		height := objc.Send[rect](main, sel("frame")).Size.Y
		for i, p := range points {
			spot := point{X: p.target.at.X, Y: height - p.target.at.Y}
			area := box(spot.X+6, spot.Y+6, 24, 24)
			for j := 0; j < objc.Send[int](screens, sel("count")); j++ {
				screen := screens.Send(sel("objectAtIndex:"), j)
				if contains(objc.Send[rect](screen, sel("frame")), spot) {
					frame := objc.Send[rect](screen, sel("visibleFrame"))
					area.Origin.X = min(area.Origin.X, frame.Origin.X+frame.Size.X-24)
					area.Origin.Y = min(area.Origin.Y, frame.Origin.Y+frame.Size.Y-24)
					break
				}
			}
			w := cls("NSPanel").Send(sel("alloc")).Send(sel("initWithContentRect:styleMask:backing:defer:"), area, uint64(128), uint64(2), false)
			if w == 0 {
				continue
			}
			w.Send(sel("setReleasedWhenClosed:"), false)
			w.Send(sel("setOpaque:"), false)
			w.Send(sel("setBackgroundColor:"), cls("NSColor").Send(sel("clearColor")))
			w.Send(sel("setIgnoresMouseEvents:"), true)
			w.Send(sel("setLevel:"), int64(24))
			w.Send(sel("setHidesOnDeactivate:"), false)
			w.Send(sel("setCollectionBehavior:"), uint64(1<<8|1<<6|1<<4|1))
			v := w.Send(sel("contentView"))
			rounded(v, 12, hudColor(0x604dcc, 0.98))
			label := hudLabel(fmt.Sprint(i+1), 14, 0.35, hudColor(0xffffff, 1))
			label.Send(sel("setAlignment:"), int64(1))
			label.Send(sel("setFrame:"), box(0, 3, 24, 18))
			v.Send(sel("addSubview:"), label)
			w.Send(sel("orderFrontRegardless"))
			*badges = append(*badges, w)
		}
	})
}

func pointGesture() (at point, option, shift bool, pid int32) {
	mainThread(func() {
		app := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication"))
		pid = objc.Send[int32](app, sel("processIdentifier"))
		flags := objc.Send[uint64](cls("NSEvent"), sel("modifierFlags"))
		const shiftKey, controlKey, optionKey, commandKey = 1 << 17, 1 << 18, 1 << 19, 1 << 20
		if flags&(controlKey|optionKey|commandKey) != optionKey || objc.Send[uint64](cls("NSEvent"), sel("pressedMouseButtons")) != 0 {
			return
		}
		screen := cls("NSScreen").Send(sel("screens")).Send(sel("firstObject"))
		if screen == 0 {
			return
		}
		at = objc.Send[point](cls("NSEvent"), sel("mouseLocation"))
		at.Y = objc.Send[rect](screen, sel("frame")).Size.Y - at.Y
		option, shift = true, flags&shiftKey != 0
	})
	return
}

func stillSelected(ctx context.Context, points []Point) bool {
	defer runtime.KeepAlive(points)
	review, err := newVoiceReview()
	if err != nil {
		return false
	}
	defer review.close()
	m := mac{}
	m.pid, m.bundle = front()
	defer m.unbind()
	for _, p := range points {
		if m.recheck(ctx, *p.target) != nil {
			return false
		}
	}
	return true
}

// WatchPoints runs on a worker only while Live Voice is enabled. Poll only
// modifier flags, never collect keystrokes or install a system event tap.
// AX inspection starts after an intentional Option dwell. No permission
// prompts, screen capture or model requests are made by the watcher.
func WatchPoints(ctx context.Context, changed func([]Point)) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if changed == nil || setupPanels() != nil || objc.Send[bool](cls("NSThread"), sel("isMainThread")) {
		return errUnavailable
	}
	var points []Point
	var badges pointBadges
	defer badges.display(nil)
	var hover dwell
	var lastCheck time.Time
	var lastPick *liveTarget
	tick := time.NewTicker(60 * time.Millisecond)
	defer tick.Stop()
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case now := <-tick.C:
			if err := ctx.Err(); err != nil {
				return err
			}
			at, option, shift, pid := pointGesture()
			blocked := (option || len(points) > 0) && (secureInput() || !trusted())
			next := points
			if len(points) > 0 {
				if blocked || points[0].target.state.pid != pid {
					next = nil
				} else if now.Sub(lastCheck) >= time.Second {
					lastCheck = now
					if !stillSelected(ctx, points) {
						next = nil
					}
				}
			}
			if !option || blocked {
				lastPick = nil
			}
			if hover.ready(now, at, option && !blocked, shift) {
				candidate := pointUnderCursor(ctx, at)
				if candidate == nil {
					next, lastPick = nil, nil
				} else {
					// AX can lag behind the pointer. Don't select a stale hit
					// or toggle a large control twice within a single hold.
					where, held, add, frontPID := pointGesture()
					if !held || add != shift || frontPID != candidate.state.pid || !contains(candidate.state.bounds, where) ||
						(lastPick != nil && equal(lastPick.control, candidate.control)) {
						candidate.close()
					} else {
						next = selectPoint(next, candidate, shift)
						lastPick = nil
						if len(next) > 0 {
							lastPick = next[len(next)-1].target
						}
					}
				}
				lastCheck = now
			}
			if ctx.Err() == nil && !slices.Equal(points, next) {
				points = next
				badges.display(points)
				if ctx.Err() == nil {
					changed(slices.Clone(points))
				}
			}
		}
	}
}
