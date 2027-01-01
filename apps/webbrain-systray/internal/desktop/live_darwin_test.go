package desktop

import (
	"context"
	"errors"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestLiveDwell(t *testing.T) {
	var d dwell
	now := time.Now()
	check := func(ms int, x float64, option, shift, want bool) {
		t.Helper()
		if d.ready(now.Add(time.Duration(ms)*time.Millisecond), point{X: x, Y: -120}, option, shift) != want {
			t.Errorf("bad dwell at %d ms", ms)
		}
	}
	check(0, 4, true, false, false)
	check(220, 9, true, false, false)
	check(300, 6, true, false, true)
	check(670, 56, true, false, false)
	check(690, 56, false, false, false)
	check(790, 56, true, true, false)
	check(930, 90, true, true, false)
	check(1150, 90, true, true, false)
	check(1230, 90, true, true, true)
	check(1510, 190, true, true, false)
	check(1810, 190, true, true, true)
	check(2200, 190, true, true, false)
}

func TestNativeLiveActions(t *testing.T) {
	for _, tc := range []struct {
		kind, role string
		checked    bool
		op         string
		grouped    bool
	}{
		{"click", "AXButton", false, "AXPress", false},
		{"click", "AXTextArea", false, "AXFocused", true},
		{"focus", "AXTextField", false, "AXFocused", true},
		{"select", "AXCell", false, "AXSelected", true},
		{"check", "AXCheckBox", false, "AXPress", true},
		{"uncheck", "AXCheckBox", true, "AXPress", true},
		{"check", "AXCheckBox", true, "skip", true},
		{"uncheck", "AXCheckBox", false, "skip", true},
		{"scroll_down", "AXScrollArea", false, "AXIncrement", true},
		{"scroll_up", "AXScrollArea", false, "AXDecrement", true},
		{"scroll_up", "AXButton", false, "", false},
		{"click", "AXScrollArea", false, "", false},
		{"click", "AXWebArea", false, "", false},
		{"click", "AXSecureTextField", false, "", false},
		{"check", "AXButton", false, "", false},
		{"focus", "AXButton", false, "", false},
		{"insert", "AXTextField", false, "", false},
	} {
		obj := liveTarget{state: liveState{role: tc.role, checked: tc.checked, label: "Click then confirm"}}
		if tc.role == "AXScrollArea" {
			obj.scroll = 1
		}
		got, err := prepareNative(liveCommand{kind: tc.kind, number: 3}, obj)
		if (err != nil) != (tc.op == "") || got.op != tc.op || got.groupable != tc.grouped {
			t.Errorf("%v: %v %v", tc, got, err)
		}
		if err == nil && (!strings.Contains(got.description, "#3") || !strings.Contains(got.description, `"Click then confirm"`)) {
			t.Errorf("review lost target: %s", got.description)
		}
	}
}

// Exercise equality, ownership and stale snapshots with synthetic retained
// Foundation strings. No accessibility permission, window or input required.
func TestNativePointSnapshots(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if err := setupPanels(); err != nil {
		t.Fatal(err)
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	makePoint := func(window, name string) *liveTarget {
		return &liveTarget{control: retain(ns(name)), window: retain(ns(window)), observed: time.Now(), sessionDone: ctx.Done(), state: liveState{role: "AXButton", label: name}}
	}
	first := selectPoint(nil, makePoint("Window", "A"), false)
	both := selectPoint(first, makePoint("Window", "B"), true)
	remaining := selectPoint(both, makePoint("Window", "A"), true)
	if len(first) != 1 || len(both) != 2 || len(remaining) != 1 || remaining[0] != both[1] || both[0] != first[0] {
		t.Fatal("changed a queued selection or target order")
	}
	if len(selectPoint(remaining, makePoint("Window", "B"), false)) != 0 || len(selectPoint(both, nil, false)) != 0 {
		t.Fatal("could not clear")
	}
	if len(selectPoint(both, makePoint("Other", "C"), true)) != 1 {
		t.Fatal("combined controls from different windows")
	}
	all := both
	for _, label := range []string{"C", "D", "E", "F", "G"} {
		all = selectPoint(all, makePoint("Window", label), true)
	}
	if len(all) != maxPoints || all[maxPoints-1].target.state.label != "F" {
		t.Fatal("did not enforce bounded selection")
	}
	current := *first[0].target
	if !current.valid() || !current.same(*first[0].target) || current.same(*both[1].target) {
		t.Fatal("identity not pinned")
	}
	current.state.checked = true
	if current.same(*first[0].target) {
		t.Fatal("accepted changed state")
	}
	current.observed = time.Now().Add(-pointLifetime)
	if current.valid() {
		t.Fatal("expired target still live")
	}
	cancel()
	if first[0].target.valid() {
		t.Fatal("target outlived its watcher")
	}
	if err := WatchPoints(ctx, func([]Point) { t.Fatalf("callback after cancel") }); !errors.Is(err, context.Canceled) {
		t.Fatal(err)
	}
	runtime.KeepAlive(all)
}
