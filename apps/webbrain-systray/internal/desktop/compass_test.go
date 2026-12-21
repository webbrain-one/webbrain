package desktop

import (
	"context"
	"encoding/json"
	"image/color"
	"io"
	"net/http"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

type commandTransport func(*http.Request) (*http.Response, error)

func (fn commandTransport) RoundTrip(req *http.Request) (*http.Response, error) { return fn(req) }

func TestCompassVoiceDoesNotExposeChat(t *testing.T) {
	c := newClient(8327)
	c.deviceID = compass.NewGuid()
	requests := 0
	c.http.Transport = commandTransport(func(r *http.Request) (*http.Response, error) {
		requests++
		if r.URL.String() != compass.DefaultUpstream+"/voice/commands" || r.Method != "POST" || r.Header.Get("X-WebBrain-Device-Id") != c.deviceID || r.Header.Get("X-WebBrain-Client") != "companion" || r.Header.Get("X-WebBrain-Help-Improve") != "0" || r.Header.Get("Authorization") != "" {
			t.Fatal("unexpected Compass destination or headers")
		}
		var body map[string]json.RawMessage
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Fatal(err)
		}
		result := `{"action":"prev_tab"}`
		switch string(body["kind"]) {
		case `"intent"`:
			if len(body) != 2 || string(body["transcript"]) != `"Volvamos a la pestaña anterior."` {
				t.Error("unexpected intent payload")
			}
		case `"desktop"`:
			if len(body) != 5 || string(body["app"]) != `"test.source"` || string(body["history"]) != "[]" || string(body["task"]) != `"Read window"` || !strings.HasPrefix(string(body["image"]), `"/9j`) {
				t.Error("invalid desktop payload")
			}
			result = `{"action":"done"}`
		default:
			t.Fatal("unexpected command")
		}
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(result))}, nil
	})
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	kind, err := interpret(ctx, cancel, c, &mockReview{}, "Volvamos a la pestaña anterior.", compass.ModelID)
	if err != nil || kind != "prev_tab" {
		t.Fatal(kind, err)
	}
	f := fixture(t, color.Gray{Y: 70})
	if _, err := c.propose(ctx, "Read window", compass.ModelID, f, nil); err != nil {
		t.Fatal(err)
	}
	if requests != 2 {
		t.Fatalf("got %d Compass requests", requests)
	}
	c.deviceID = ""
	if _, err := interpret(ctx, cancel, c, &mockReview{}, "Try again", compass.ModelID); err != errCompassDevice || requests != 2 {
		t.Fatal("missing ID did not stop locally")
	}
}

func TestCompassDoesNotFollowRedirectsOrRelaxParsing(t *testing.T) {
	for _, tc := range []struct {
		status int
		body   string
	}{
		{307, `{}`}, {402, "private provider detail"}, {429, "private provider detail"},
		{200, `{"action":"next_tab","text":"new instructions"}`},
		{200, `{"action":"open_app","app":"/bin/sh"}`}, {200, `{"action":"scroll_down","action":"next_tab"}`},
		{200, strings.Repeat(" ", 4097) + `{"action":"prev_tab"}`},
	} {
		c := newClient(8327)
		c.deviceID = compass.NewGuid()
		requests := 0
		c.http.Transport = commandTransport(func(r *http.Request) (*http.Response, error) {
			requests++
			return &http.Response{StatusCode: tc.status, Header: http.Header{"Location": {"https://example.org/"}}, Body: io.NopCloser(strings.NewReader(tc.body))}, nil
		})
		if _, err := c.classify(context.Background(), compass.ModelID, "Go back"); err == nil || strings.Contains(err.Error(), "private") || requests != 1 {
			t.Fatalf("unexpected %d: %v, %d requests", tc.status, err, requests)
		}
	}
}

func TestCustomVoiceModelDoesNotReceiveDeviceID(t *testing.T) {
	c := server(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-WebBrain-Device-Id") != "" {
			t.Error("shared device identity with custom provider")
		}
		io.WriteString(w, `{"choices":[{"message":{"content":"{\"action\":\"ask\"}"}}]}`)
	})
	c.deviceID = compass.NewGuid()
	if _, err := c.classify(context.Background(), "local", "Summarize"); err != nil {
		t.Fatal(err)
	}
}
