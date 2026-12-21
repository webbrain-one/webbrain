package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"image"
	"io"
	"net/http"
	"strings"
	"sync/atomic"
	"testing"
)

func TestSwitchProposal(t *testing.T) {
	size := image.Pt(100, 100)
	for _, raw := range []string{
		`{"action":"switch_app","app":"Notes"}`,
		`{"action":"switch_app","app":"メモ","text":"Yarın 14.00"}`,
		`{"action":"switch_window"}`,
	} {
		if _, err := parse(raw, size); err != nil {
			t.Errorf("rejected switch %s", raw)
		}
	}
	for _, raw := range []string{
		`{"action":"switch_app"}`, `{"action":"switch_app","app":""}`,
		`{"action":"switch_window","app":"Mail"}`,
		`{"action":"switch_app","app":"Mail","x":0}`,
		`{"action":"switch_app","app":"file:///tmp/bad.app"}`,
		`{"action":"switch_app","app":"../../bad.app"}`,
		`{"action":"switch_app","app":"Mail","pid":4}`,
		`{"action":"switch_app","app":"Mail","app":"Notes"}`,
		`{"action":"switch_window","text":"password"}`,
		`{"action":"switch_window","text":"a\nb"}`,
		`{"action":"click","x":1,"y":1,"app":"Mail"}`,
		`{"action":"switch_app","app":"App\u202ename"}`,
	} {
		if _, err := parse(raw, size); err == nil {
			t.Errorf("accepted invalid switch %s", raw)
		}
	}
}

type switchingPilot struct {
	*fake
	local                      bool
	rejectSwitch, rejectSecond bool
	switched                   int
}

func (p *switchingPilot) capture(ctx context.Context) (frame, error) {
	f, err := p.fake.capture(ctx)
	if p.switched > 0 {
		f.bundle = "test.destination"
	}
	return f, err
}
func (p *switchingPilot) share(_ context.Context, f frame, _ string, _ string, _ int) error {
	p.reviewed++
	if p.reviewed == 1 && p.local {
		return errChooseTarget
	}
	if p.reviewed == 2 && p.rejectSecond {
		return context.Canceled
	}
	return nil
}
func (p *switchingPilot) changeTarget(_ context.Context, a action) error {
	if p.local && a.Kind != "switch_window" || !p.local && (a.App != "Notes" || a.Text != "Lunch at noon") {
		p.t.Fatalf("bad proposal %+v", a)
	}
	if p.rejectSwitch {
		return context.Canceled
	}
	p.switched++
	return nil
}
func TestSwitchNeedsNewPreview(t *testing.T) {
	for _, tc := range []struct {
		name                              string
		local, rejectSwitch, rejectSecond bool
		count                             int32
	}{
		{"model", false, false, false, 2},
		{"local skips upload", true, false, false, 1},
		{"refused switch", false, true, false, 1},
		{"new frame denied", false, false, true, 1},
		{"local then denied", true, false, true, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			p := &switchingPilot{fake: &fake{t: t}, local: tc.local, rejectSwitch: tc.rejectSwitch, rejectSecond: tc.rejectSecond}
			var count atomic.Int32
			c := server(t, func(w http.ResponseWriter, r *http.Request) {
				if r.Method == "GET" {
					io.WriteString(w, `{"data":[{"id":"test-vision"}]}`)
					return
				}
				body, _ := io.ReadAll(r.Body)
				n := count.Add(1)
				if bytes.Count(body, []byte("data:image/jpeg;base64,")) != 1 {
					t.Error("expected only the approved window image")
				}
				response := `{"action":"done"}`
				if n == 1 && !tc.local {
					if !strings.Contains(string(body), "test.source") {
						t.Error("missing source app")
					}
					response = `{"action":"switch_app","app":"Notes","text":"Lunch at noon"}`
				} else if !bytes.Contains(body, []byte("test.destination")) || bytes.Contains(body, []byte("test.source")) || (!tc.local && !bytes.Contains(body, []byte("Lunch at noon"))) {
					t.Error("wrong destination or missing reviewed history")
				}
				json.NewEncoder(w).Encode(map[string]any{"choices": []any{map[string]any{"message": map[string]string{"content": response}}}})
			})
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			err := run(ctx, cancel, p, c, "Use two applications", "test-vision")
			if (tc.rejectSwitch || tc.rejectSecond) != errors.Is(err, context.Canceled) || count.Load() != tc.count || p.acted != 0 || p.captured != p.reviewed || p.reviewed != p.switched+1 {
				t.Fatalf("err=%v uploads=%d captures=%d reviews=%d switches=%d", err, count.Load(), p.captured, p.reviewed, p.switched)
			}
			if !tc.rejectSwitch && !tc.rejectSecond && err != nil {
				t.Fatal(err)
			}
		})
	}
}
