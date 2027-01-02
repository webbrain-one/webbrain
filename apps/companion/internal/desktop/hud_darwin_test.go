package desktop

import "testing"

func TestCursorPlacement(t *testing.T) {
	for _, f := range []rect{box(0, 30, 1280, 740), box(-1600, -240, 1600, 900), box(200, 800, 960, 680)} {
		for _, size := range []point{{X: 225, Y: 46}, {X: 504, Y: 401}} {
			for _, x := range []float64{0, 10, f.Size.X / 2, f.Size.X - 2} {
				for _, y := range []float64{-20, 10, f.Size.Y / 2, f.Size.Y + 10} {
					m := point{X: f.Origin.X + x, Y: f.Origin.Y + y}
					r := beside(m, f, size.X, size.Y)
					if r.Origin.X < f.Origin.X+8 || r.Origin.X+size.X > f.Origin.X+f.Size.X-8 ||
						r.Origin.Y < f.Origin.Y+8 || r.Origin.Y+size.Y > f.Origin.Y+f.Size.Y-8 {
						t.Errorf("panel %+v clipped on display %+v", r, f)
					}
				}
			}
		}
	}
	got := beside(point{X: 600, Y: 500}, box(0, 0, 1440, 900), 225, 46)
	if got.Origin.X != 620 || got.Origin.Y != 440 {
		t.Fatalf("not beside pointer: %+v", got)
	}
}

func TestImmediateWindowSwitch(t *testing.T) {
	win := macTarget{name: "Notes", process: 1, window: 2}
	switchNotes := action{Kind: "switch_app", App: "Notes"}
	verified := func(t macTarget) bool { return t == win }
	if directWindow([]macTarget{win}, switchNotes, func(macTarget) bool { return false }) != -1 {
		t.Fatal("did not recheck the full window list before skipping the picker")
	}
	if directWindow([]macTarget{win}, switchNotes, verified) != 0 {
		t.Fatal("expected focus change")
	}
	for _, list := range [][]macTarget{nil, {win, win}, {{name: "Notes"}}, {{name: "Notes", process: 1}}} {
		if directWindow(list, switchNotes, verified) != -1 {
			t.Fatal("skipped choice for ambiguous window or launch")
		}
	}
	for _, cmd := range []action{{Kind: "switch_window"}, {Kind: "switch_app", App: "Notes", Text: "Review this note"}} {
		if directWindow([]macTarget{win}, cmd, verified) != -1 {
			t.Fatal("skipped note or manual choice")
		}
	}
}

func TestImmediateActionBoundaries(t *testing.T) {
	for _, tc := range []struct {
		kind, role, op string
		allowed        bool
	}{
		{"scroll_down", "AXScrollBar", "AXIncrement", true}, {"scroll_up", "AXScrollBar", "AXDecrement", true},
		{"scroll_up", "AXScrollBar", "AXIncrement", false}, {"click", "AXButton", "AXPress", false},
		{"scroll_down", "AXSlider", "AXIncrement", false}, {"insert", "AXTextArea", "AXSelectedText", false},
	} {
		if simpleScroll(target{operation: tc.op, role: tc.role}, action{Kind: tc.kind}) != tc.allowed {
			t.Errorf("unexpected review rule %+v", tc)
		}
	}
	t.Setenv("HOME", "/Users/example")
	for path, want := range map[string]bool{
		"/Applications/Example.app": true, "/System/Applications/Notes.app": true, finderPath: true,
		"/Users/example/Applications/Example.app": false, "/Applications/Suite/Example.app": false,
		"/tmp/Example.app": false, "/Applications/../Example.app": false,
	} {
		if standardLaunch(path) != want {
			t.Errorf("unexpected path review rule %q", path)
		}
	}
}
