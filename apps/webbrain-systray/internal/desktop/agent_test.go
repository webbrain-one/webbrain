package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"image"
	"image/color"
	"image/jpeg"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
)

func TestStrictSingleAction(t *testing.T) {
	size := image.Pt(200, 160)
	for _, raw := range []string{
		`{"action":"click","x":0,"y":159}`,
		`{"action":"insert","x":100,"y":22,"text":"İstanbul"}`,
		`{"action":"scroll_down","x":9,"y":9}`,
		`{"action":"done"}`, `{"action":"stop"}`,
	} {
		if _, err := parse(raw, size); err != nil {
			t.Errorf("rejected %q: %v", raw, err)
		}
	}
	for _, raw := range []string{
		`{}`, `null`, `[{"action":"done"}]`, `{"action":"done"}{}`,
		`{"action":"done","x":2}`, `{"action":"press","key":"enter"}`,
		`{"action":"click","x":2,"y":1,"approved":true}`,
		`{"action":"click","x":2,"y":1,"Action":"stop"}`,
		`{"action":"click","x":2,"y":1,"x":1}`,
		`{"action":"click","x":null,"y":1}`, `{"action":"click","y":1}`,
		`{"action":"click","x":0.5,"y":1}`, `{"action":"click","x":-1,"y":1}`,
		`{"action":"click","x":1,"y":160}`, `{"action":"click","x":200,"y":1}`,
		`{"action":"insert","x":0,"y":1,"text":"a\nb"}`,
		`{"action":"insert","x":0,"y":1,"text":"şifre"}`,
		`{"action":"insert","x":0,"y":1,"text":"x\u202ey"}`,
		`{"action":"insert","x":0,"y":1,"text":"sk-abc123456789123456"}`,
		`{"action":"shell","text":"hello"}`,
	} {
		if _, err := parse(raw, size); err == nil {
			t.Errorf("accepted %q", raw)
		}
	}
}

func fixture(t *testing.T, c color.Gray) frame {
	t.Helper()
	img := image.NewGray(image.Rect(0, 0, 180, 100))
	for i := range img.Pix {
		img.Pix[i] = c.Y
	}
	var b bytes.Buffer
	if err := jpeg.Encode(&b, img, nil); err != nil {
		t.Fatal(err)
	}
	return frame{image: b.Bytes(), size: img.Bounds().Size(), bundle: "test.source"}
}

func TestPreviewAndStaleArea(t *testing.T) {
	a := action{Kind: "click", X: 80, Y: 45}
	old := fixture(t, color.Gray{Y: 30})
	fresh := fixture(t, color.Gray{Y: 200})
	cp := bytes.Clone(old.image)
	marked, err := mark(old, a)
	if err != nil || bytes.Equal(old.image, marked) || !bytes.Equal(cp, old.image) {
		t.Fatal("bad preview")
	}
	if !sameArea(old, old, a) || sameArea(old, fresh, a) {
		t.Fatal("stale image not detected")
	}
}

type fake struct {
	pilot                               // no native calls
	t                                   *testing.T
	chosen                              string
	allowShare                          bool
	denyAction                          error
	stop                                bool
	captured, reviewed, proposed, acted int
}

func (f *fake) choose(_ context.Context, _ string, models []string) (string, error) {
	if strings.Join(models, ",") != "test-vision" {
		f.t.Fatal("unchecked model", models)
	}
	return f.chosen, nil
}
func (f *fake) capture(context.Context) (frame, error) {
	f.captured++
	return fixture(f.t, color.Gray{Y: byte(f.captured * 44)}), nil
}
func (f *fake) share(_ context.Context, _ frame, _ string, _ int) error {
	f.reviewed++
	if !f.allowShare {
		return context.Canceled
	}
	return nil
}
func (f *fake) progress(_ context.Context, cancel context.CancelFunc, _ string) func() {
	if f.stop {
		cancel()
	}
	return func() {}
}
func (f *fake) act(_ context.Context, _ frame, a action) error {
	f.proposed++
	if f.denyAction != nil {
		return f.denyAction
	}
	if a.Kind != "click" || a.X != 15 || a.Y != 25 {
		f.t.Fatalf("unexpected action %v", a)
	}
	f.acted++
	return nil
}

func server(t *testing.T, handler http.HandlerFunc) *client {
	t.Helper()
	s := httptest.NewServer(handler)
	t.Cleanup(s.Close)
	c := newClient(s.Listener.Addr().(*net.TCPAddr).Port)
	t.Cleanup(c.http.CloseIdleConnections)
	return c
}

func TestVoiceReviewLoop(t *testing.T) {
	for _, tc := range []struct {
		name                     string
		model                    string
		share, stop              bool
		dispatchErr              error
		steps, requests, actions int
	}{
		{"two reviewed frames", "test-vision", true, false, nil, 2, 2, 1},
		{"unknown model", "other", true, false, nil, 0, 0, 0},
		{"refused upload", "test-vision", false, false, nil, 1, 0, 0},
		{"stop pending request", "test-vision", true, true, nil, 1, 0, 0},
		{"decline action", "test-vision", true, false, context.Canceled, 1, 1, 0},
		{"changed target", "test-vision", true, false, errChanged, 1, 1, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var requests atomic.Int32
			c := server(t, func(w http.ResponseWriter, r *http.Request) {
				if r.Method == "GET" && r.URL.Path == "/v1/models" {
					io.WriteString(w, `{"data":[{"id":"test-vision"},{"id":"test-vision"},{"id":"bad\nname"}]}`)
					return
				}
				if r.Method != "POST" || r.URL.Path != "/v1/chat/completions" {
					t.Errorf("unexpected path %s", r.URL.Path)
					return
				}
				request := requests.Add(1)
				body, _ := io.ReadAll(r.Body)
				var wire struct {
					Model    string
					Messages []json.RawMessage
				}
				if json.Unmarshal(body, &wire) != nil || wire.Model != "test-vision" || len(wire.Messages) != 3 || !bytes.Contains(wire.Messages[1], []byte("Test task")) || !bytes.Contains(wire.Messages[2], []byte("untrusted_page_content id=")) || bytes.Count(wire.Messages[2], []byte("data:image/jpeg;base64,")) != 1 {
					t.Error("invalid message or missing untrusted boundaries")
				}
				action := `{"action":"click","x":15,"y":25}`
				if request == 2 {
					action = `{"action":"done"}`
				}
				json.NewEncoder(w).Encode(map[string]any{"choices": []any{map[string]any{"message": map[string]string{"content": action}}}})
			})
			p := &fake{t: t, chosen: tc.model, allowShare: tc.share, denyAction: tc.dispatchErr, stop: tc.stop}
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			err := run(ctx, cancel, p, c, "Test task")
			if (err == nil) != (tc.actions == 1) || tc.dispatchErr != nil && !errors.Is(err, tc.dispatchErr) || p.captured != tc.steps || p.reviewed != tc.steps || int(requests.Load()) != tc.requests || p.acted != tc.actions {
				t.Errorf("unexpected flow: %v, capture=%d review=%d requests=%d dispatch=%d", err, p.captured, p.reviewed, requests.Load(), p.acted)
			}
		})
	}
}

func TestNoRedirectOrProviderErrorDisclosure(t *testing.T) {
	var redirected atomic.Bool
	c := server(t, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/v1/models" {
			http.Redirect(w, r, "/unexpected", 307)
			return
		}
		redirected.Store(true)
	})
	_, err := c.models(context.Background())
	if err == nil || redirected.Load() {
		t.Fatal("allowed redirect")
	}
	c = server(t, func(w http.ResponseWriter, r *http.Request) { http.Error(w, "private response content", 500) })
	_, err = c.models(context.Background())
	if err == nil || strings.Contains(err.Error(), "private") {
		t.Fatal("error disclosed provider contents")
	}
}
