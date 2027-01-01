package developeride

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/access"
	"github.com/esokullu/webbrain-systray/internal/core"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/gin-gonic/gin"
)

// Exercise Pi's real read tool and Companion's real proxy. Only the upstream
// model is simulated. A fresh home keeps subscriptions and Pi extensions out.
func TestPiWebCompanionTools(t *testing.T) {
	if os.Getenv("WB_TEST_PIWEB_TOOLS") != "1" {
		t.Skip("downloads Pi Web and runs its read tool on a temporary fixture")
	}
	home, cwd, password := t.TempDir(), t.TempDir(), rand.Text()
	t.Setenv("WBC_HOME", filepath.Join(home, "Companion"))
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", filepath.Join(home, "pi"))
	t.Setenv("PI_WEB_PASSWORD", password)
	value := rand.Text()
	if err := os.WriteFile(filepath.Join(cwd, "fixture.txt"), []byte(value), 0600); err != nil {
		t.Fatal(err)
	}
	models := []core.LocalModel{
		{Alias: "compass", Upstream: "fixture-standard"},
		{Alias: "compass-max", Upstream: "fixture-max"},
		{Alias: "gpt-test", Upstream: "fixture-other"},
	}
	seen := make(chan string, 2*len(models))
	upstream := httptest.NewServer(readFixture(t, value, seen))
	defer upstream.Close()
	key := rand.Text()
	proxy := core.New()
	if err := proxy.Start(core.Options{
		PreferredPort: 38427, APIKeys: []string{key},
		Middleware: []gin.HandlerFunc{access.Models(key, nil)},
		Local:      []core.LocalUpstream{{Name: "fixture", BaseURL: upstream.URL + "/v1", Models: models}},
	}); err != nil {
		t.Fatal(err)
	}
	defer proxy.Stop()
	store, err := settings.Open()
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(t.Context(), 4*time.Minute)
	defer cancel()
	m := New(ctx, store, func() {}, func(ctx context.Context) (int, []string, error) {
		ids, err := proxy.Mgmt().Models(ctx)
		return proxy.Port(), ids, err
	})
	defer m.Shutdown()
	opened := make(chan string, 1)
	m.browser = func(u string) error { opened <- u; return nil }
	for _, step := range []struct{ action, phase string }{{"enable", "ready"}, {"open", "running"}} {
		if err := m.Action(step.action); err != nil {
			t.Fatal(err)
		}
		for s := m.Status(); s.Phase != step.phase; s = m.Status() {
			if s.Phase == "error" || ctx.Err() != nil {
				t.Fatalf("%s failed: %+v", step.action, s)
			}
			time.Sleep(50 * time.Millisecond)
		}
	}
	base := <-opened
	call := piTestClient(t, base, password, cwd)
	type choice struct{ Provider, ModelID string }
	var catalog struct {
		Models       map[string]string
		DefaultModel choice
	}
	call("/api/cwd/validate", map[string]any{}, &struct{}{})
	call("/api/models?cwd="+url.QueryEscape(cwd), nil, &catalog)
	if catalog.DefaultModel != (choice{providerID, "compass"}) {
		t.Fatalf("unexpected default model: %+v", catalog.DefaultModel)
	}
	for i, model := range models {
		if catalog.Models[providerID+":"+model.Alias] == "" {
			t.Fatalf("missing %s from model selector", model.Alias)
		}
		prompt := map[string]any{"type": "prompt", "message": "Read fixture.txt", "toolNames": []string{"read"}}
		if i > 0 {
			prompt["provider"], prompt["modelId"] = providerID, model.Alias
		}
		var session struct{ Model choice }
		call("/api/agent/new", prompt, &session)
		if session.Model != (choice{providerID, model.Alias}) {
			t.Fatalf("wanted %s, got %+v", model.Alias, session.Model)
		}
		for _, want := range []string{model.Upstream, model.Upstream + ":result"} {
			select {
			case got := <-seen:
				if got != want {
					t.Fatalf("expected %s, received %s", want, got)
				}
			case <-time.After(15 * time.Second):
				t.Fatalf("no %s request", want)
			}
		}
	}
}

func piTestClient(t *testing.T, base, password, cwd string) func(string, map[string]any, any) {
	client := http.Client{Timeout: 20 * time.Second, Transport: &http.Transport{},
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	t.Cleanup(client.CloseIdleConnections)
	return func(path string, body map[string]any, out any) {
		t.Helper()
		var data bytes.Buffer
		method := http.MethodGet
		if body != nil {
			method = http.MethodPost
			body["cwd"] = cwd
			if err := json.NewEncoder(&data).Encode(body); err != nil {
				t.Fatal(err)
			}
		}
		req, err := http.NewRequestWithContext(t.Context(), method, base+path, &data)
		if err != nil {
			t.Fatal(err)
		}
		req.SetBasicAuth("pi", password)
		req.Header.Set("Origin", base)
		req.Header.Set("Content-Type", "application/json")
		res, err := client.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		if err := json.NewDecoder(res.Body).Decode(out); err != nil || res.StatusCode != 200 {
			t.Fatalf("%s: %s (%v)", path, res.Status, err)
		}
	}
}

func readFixture(t *testing.T, value string, seen chan<- string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Model    string
			Stream   bool
			Tools    []struct{ Function struct{ Name string } }
			Messages []struct {
				Role       string
				ToolCallID string `json:"tool_call_id"`
				Content    json.RawMessage
			}
		}
		if r.URL.Path != "/v1/chat/completions" || json.NewDecoder(r.Body).Decode(&req) != nil ||
			!req.Stream || len(req.Messages) == 0 || len(req.Tools) != 1 || req.Tools[0].Function.Name != "read" {
			t.Error("expected a streaming chat request with only read enabled")
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		send := func(delta, finish string) {
			fmt.Fprintf(w, `data: {"id":"chatcmpl-test","model":%q,"object":"chat.completion.chunk","choices":[{"index":0,"delta":%s,"finish_reason":%s}]}`+"\n\n", req.Model, delta, finish)
			w.(http.Flusher).Flush()
		}
		last := req.Messages[len(req.Messages)-1]
		event := req.Model
		if last.Role == "user" {
			send(`{"role":"assistant","tool_calls":[{"index":0,"id":"call_read","type":"function","function":{"name":"read","arguments":"{\"path\":\"fix"}}]}`, "null")
			send(`{"tool_calls":[{"index":0,"function":{"arguments":"ture.txt\"}"}}]}`, "null")
			send("{}", `"tool_calls"`)
		} else {
			if last.Role != "tool" || last.ToolCallID != "call_read" || !bytes.Contains(last.Content, []byte(value)) {
				t.Error("missing read result or mismatched tool call ID")
			}
			send(`{"role":"assistant","content":"Done."}`, "null")
			send("{}", `"stop"`)
			event += ":result"
		}
		fmt.Fprint(w, "data: [DONE]\n\n")
		select {
		case seen <- event:
		default:
			t.Error("unexpected extra model requests")
		}
	}
}
