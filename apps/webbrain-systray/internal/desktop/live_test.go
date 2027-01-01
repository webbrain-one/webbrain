package desktop

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"testing"
)

func TestLiveVoicePhrases(t *testing.T) {
	for _, tc := range []struct {
		task   string
		points int
		want   []liveCommand
	}{
		{"Please click the second one.", 3, []liveCommand{{kind: "click", number: 2}}},
		{"focus this", 1, []liveCommand{{kind: "focus", number: 1}}},
		{"scroll down here", 1, []liveCommand{{kind: "scroll_down", number: 1}}},
		{"Press both", 2, []liveCommand{{kind: "click", number: 1}, {kind: "click", number: 2}}},
		{"click the third then the first", 3, []liveCommand{{kind: "click", number: 3}, {kind: "click", number: 1}}},
		{"hepsini işaretle", 3, []liveCommand{{kind: "check", number: 1}, {kind: "check", number: 2}, {kind: "check", number: 3}}},
		{"İkincisine tıkla.", 2, []liveCommand{{kind: "click", number: 2}}},
		{"burada aşağı kaydır", 1, []liveCommand{{kind: "scroll_down", number: 1}}},
		{"click Save", 0, []liveCommand{{kind: "click", name: "save"}}},
		{"click The View", 0, []liveCommand{{kind: "click", name: "the view"}}},
		{"click Level one", 0, []liveCommand{{kind: "click", name: "level one"}}},
		{"check Sound and Alerts", 0, []liveCommand{{kind: "check", name: "sound"}, {kind: "check", name: "alerts"}}},
		{"click A then press B", 0, []liveCommand{{kind: "click", name: "a"}, {kind: "click", name: "b"}}},
		{"focus on Search", 0, []liveCommand{{kind: "focus", name: "search"}}},
		{"summarize this window", 0, nil},
	} {
		got, err := parseLive(tc.task, tc.points)
		if err != nil || !slices.Equal(got, tc.want) {
			t.Errorf("%q: %v %v, want %v", tc.task, got, err, tc.want)
		}
	}
}

func TestLivePointsFailClosed(t *testing.T) {
	for _, tc := range []struct {
		task  string
		count int
	}{
		{"click this", 0}, {"click this", 2}, {"click the third", 2}, {"click the first", 0},
		{"press both", 1}, {"press both", 3}, {"click these", 7}, {"check the last", 0},
		{"click a then b then c then d then e then f then g", 0},
		{"click Save", 1}, {"I was told to click these", 2}, {"click it then delete it", 1},
		{"type hello", 1}, {"what is this", 1}, {"click this then press the third one", 2},
	} {
		if _, err := parseLive(tc.task, tc.count); err == nil {
			t.Errorf("accepted %q with %d selected", tc.task, tc.count)
		}
	}
	if err := RunLive(t.Context(), "send these to a model", 0, "", "", []Point{{Label: "Click me"}}); !errors.Is(err, errPoint) {
		t.Fatalf("unresolved point entered model route: %v", err)
	}
	for _, text := range []string{"", "click /\npress another", "click password", "click \u202eSubmit", "/shell", "\xff"} {
		if err := RunLive(t.Context(), text, 0, "", "", nil); !errors.Is(err, errUnsafe) {
			t.Fatalf("accepted %q: %v", text, err)
		}
	}
}

func TestLiveBatchBoundaries(t *testing.T) {
	for _, tc := range []struct {
		name                   string
		cancelAtReview, failAt int
		want                   []string
	}{
		{"all", -1, -1, []string{"allow 0..2", "run 0", "run 1", "allow 2..3", "run 2", "allow 3..4", "run 3", "allow 4..6", "run 4", "run 5"}},
		{"decline first", 0, -1, []string{"allow 0..2"}},
		{"cancel press", 2, -1, []string{"allow 0..2", "run 0", "run 1", "allow 2..3"}},
		{"second target changed", -1, 1, []string{"allow 0..2", "run 0", "run 1"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var got []string
			err := applyLive(t.Context(), []bool{true, true, false, false, true, true}, func(start, end int) error {
				got = append(got, fmt.Sprintf("allow %d..%d", start, end))
				if start == tc.cancelAtReview {
					return context.Canceled
				}
				return nil
			}, func(i int) error {
				got = append(got, fmt.Sprintf("run %d", i))
				if i == tc.failAt {
					return errChanged
				}
				return nil
			})
			if !slices.Equal(got, tc.want) || (tc.failAt >= 0 && !errors.Is(err, errChanged)) || (tc.cancelAtReview >= 0 && !errors.Is(err, context.Canceled)) || (tc.cancelAtReview < 0 && tc.failAt < 0 && err != nil) {
				t.Errorf("got %v %v", got, err)
			}
		})
	}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	err := applyLive(ctx, []bool{true}, func(int, int) error { cancel(); return nil }, func(int) error { t.Fatal("dispatch after cancellation"); return nil })
	if !errors.Is(err, context.Canceled) {
		t.Fatal(err)
	}
	if err := applyLive(t.Context(), make([]bool, maxPoints+1), nil, nil); !errors.Is(err, errPlan) {
		t.Fatal("unbounded batch")
	}
}
