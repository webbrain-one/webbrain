package compass

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// upstream records what the forwarder sends and answers with a canned reply.
type upstream struct {
	*httptest.Server
	headers http.Header
	body    map[string]any
}

func newUpstream(t *testing.T, status int, reply string) *upstream {
	t.Helper()
	u := &upstream{}
	u.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		u.headers = r.Header.Clone()
		raw, _ := io.ReadAll(r.Body)
		_ = json.Unmarshal(raw, &u.body)
		if ct := w.Header().Get("Content-Type"); ct == "" {
			w.Header().Set("Content-Type", "application/json")
		}
		w.WriteHeader(status)
		io.WriteString(w, reply)
	}))
	t.Cleanup(u.Server.Close)
	return u
}

func TestProxyForwardsDeviceIdentityAndModel(t *testing.T) {
	up := newUpstream(t, http.StatusOK, `{"id":"chatcmpl-1","choices":[]}`)
	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	resp, err := http.Post(p.BaseURL()+"/chat/completions", "application/json",
		strings.NewReader(`{"model":"compass","messages":[{"role":"user","content":"hi"}]}`))
	if err != nil {
		t.Fatalf("post: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d", resp.StatusCode)
	}

	if got := up.headers.Get("X-WebBrain-Device-Id"); got != "device-123" {
		t.Errorf("device header = %q", got)
	}
	// The service requires a paid plan for tray-app traffic, keyed on this marker.
	if got := up.headers.Get("X-WebBrain-Client"); got != "companion" {
		t.Errorf("client header = %q", got)
	}
	if got, _ := up.body["model"].(string); got != lightModelID {
		t.Errorf("model = %q, want %q", got, lightModelID)
	}
}

func TestProxyMapsMaxAlias(t *testing.T) {
	up := newUpstream(t, http.StatusOK, `{}`)
	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	resp, err := http.Post(p.BaseURL()+"/chat/completions", "application/json",
		strings.NewReader(`{"model":"compass-max","messages":[]}`))
	if err != nil {
		t.Fatalf("post: %v", err)
	}
	resp.Body.Close()
	if got, _ := up.body["model"].(string); got != maxModelID {
		t.Errorf("model = %q, want %q", got, maxModelID)
	}
}

func TestProxyPassesQuotaErrorThrough(t *testing.T) {
	up := newUpstream(t, http.StatusPaymentRequired,
		`{"error":{"message":"WebBrain Companion needs a paid WebBrain Compass subscription.","type":"insufficient_quota","code":"webbrain_cloud_companion_paid_required"}}`)
	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	resp, err := http.Post(p.BaseURL()+"/chat/completions", "application/json",
		strings.NewReader(`{"model":"compass","messages":[]}`))
	if err != nil {
		t.Fatalf("post: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusPaymentRequired {
		t.Fatalf("status = %d, want 402", resp.StatusCode)
	}
	var payload struct {
		Error struct {
			Code string `json:"code"`
		} `json:"error"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if payload.Error.Code != "webbrain_cloud_companion_paid_required" {
		t.Errorf("code = %q", payload.Error.Code)
	}
}

func TestProxyStreamsWithoutBuffering(t *testing.T) {
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/event-stream")
		flusher := w.(http.Flusher)
		for _, chunk := range []string{"data: {\"delta\":\"a\"}\n\n", "data: {\"delta\":\"b\"}\n\n", "data: [DONE]\n\n"} {
			io.WriteString(w, chunk)
			flusher.Flush()
		}
	}))
	defer up.Close()

	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	resp, err := http.Post(p.BaseURL()+"/chat/completions", "application/json",
		strings.NewReader(`{"model":"compass","messages":[],"stream":true}`))
	if err != nil {
		t.Fatalf("post: %v", err)
	}
	defer resp.Body.Close()
	if ct := resp.Header.Get("Content-Type"); !strings.HasPrefix(ct, "text/event-stream") {
		t.Errorf("content type = %q", ct)
	}
	body, _ := io.ReadAll(resp.Body)
	if want := "data: {\"delta\":\"a\"}"; !bytes.Contains(body, []byte(want)) {
		t.Errorf("stream body = %q", body)
	}
	if !bytes.Contains(body, []byte("[DONE]")) {
		t.Errorf("stream was cut short: %q", body)
	}
}

func TestProxyRefusesWebPageOrigin(t *testing.T) {
	up := newUpstream(t, http.StatusOK, `{}`)
	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	req, _ := http.NewRequest(http.MethodPost, p.BaseURL()+"/chat/completions",
		strings.NewReader(`{"model":"compass","messages":[]}`))
	req.Header.Set("Origin", "https://example.com")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("post: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusForbidden {
		t.Fatalf("status = %d, want 403", resp.StatusCode)
	}
	if up.headers != nil {
		t.Errorf("a refused request must not reach the upstream")
	}
}

func TestProxyListsModels(t *testing.T) {
	p, err := start("device-123", DefaultUpstream)
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	resp, err := http.Get(p.BaseURL() + "/models")
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	defer resp.Body.Close()
	var payload struct {
		Data []struct {
			ID string `json:"id"`
		} `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		t.Fatalf("decode: %v", err)
	}
	ids := map[string]bool{}
	for _, d := range payload.Data {
		ids[d.ID] = true
	}
	if !ids[ModelID] || !ids[MaxModelID] {
		t.Errorf("models = %v", ids)
	}
}

func TestStartRequiresDeviceID(t *testing.T) {
	if _, err := start("  ", DefaultUpstream); err == nil {
		t.Fatal("expected an error for an empty device id")
	}
}

// A page served from this computer reaches the port with a loopback Origin, and
// an extension that rewrites Origin still sends Sec-Fetch-Site. Neither is a
// client of the internal listener, so neither may spend the plan.
func TestProxyRefusesBrowserShapedRequests(t *testing.T) {
	up := newUpstream(t, http.StatusOK, `{}`)
	p, err := start("device-123", up.URL+"/v1")
	if err != nil {
		t.Fatalf("start: %v", err)
	}
	defer p.Close()

	cases := map[string]map[string]string{
		"loopback origin": {"Origin": "http://127.0.0.1:3000"},
		"rewritten origin with fetch metadata": {
			"Origin":         "http://127.0.0.1",
			"Sec-Fetch-Site": "cross-site",
		},
		"fetch metadata only": {"Sec-Fetch-Site": "same-origin"},
		"rebound host":        {"Host": "evil.example"},
	}
	for name, headers := range cases {
		t.Run(name, func(t *testing.T) {
			req, _ := http.NewRequest(http.MethodPost, p.BaseURL()+"/chat/completions",
				strings.NewReader(`{"model":"compass","messages":[]}`))
			for k, v := range headers {
				if k == "Host" {
					req.Host = v
					continue
				}
				req.Header.Set(k, v)
			}
			resp, err := http.DefaultClient.Do(req)
			if err != nil {
				t.Fatalf("post: %v", err)
			}
			defer resp.Body.Close()
			if resp.StatusCode != http.StatusForbidden {
				t.Fatalf("status = %d, want 403", resp.StatusCode)
			}
		})
	}
}
