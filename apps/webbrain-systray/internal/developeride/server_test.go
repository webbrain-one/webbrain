package developeride

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/settings"
)

func TestLaunchEnvironment(t *testing.T) {
	for _, key := range []string{"NODE_OPTIONS", "NODE_PATH", "NPM_TOKEN", "PI_WEB_FRAME_ANCESTORS", "PI_WEB_ALLOWED_HOSTS", "PI_WEB_HOSTNAME", "WBC_HOME", "OPENAI_API_KEY", "PI_CODING_AGENT_DIR", "PORT"} {
		t.Setenv(key, "do-not-inherit")
	}
	t.Setenv("PI_WEB_PASSWORD", "protected")
	env := "\n" + strings.Join(serverEnv(filepath.Join(t.TempDir(), "node")), "\n") + "\n"
	if strings.Contains(env, "do-not-inherit") || !strings.Contains(env, "\nPI_WEB_PASSWORD=protected\n") || !strings.Contains(env, "\nPI_WEB_SKIP_VERSION_CHECK=1\n") {
		t.Fatal("unsafe process environment")
	}
}

func TestReadyAndHealthCheck(t *testing.T) {
	out := &readyOutput{ready: make(chan struct{})}
	_, _ = out.Write([]byte("Local: http://example.org\nRea"))
	select {
	case <-out.ready:
		t.Fatal("premature readiness")
	default:
	}
	_, _ = out.Write([]byte("dy in 500ms"))
	_, _ = out.Write([]byte("Ready"))
	select {
	case <-out.ready:
	default:
		t.Fatal("split marker missed")
	}
	for _, tc := range []struct {
		response string
		ok       bool
	}{
		{`{"enabled":true,"authenticated":false}`, true},
		{`{"enabled":false,"authenticated":true}`, true},
		{`{"enabled":false}`, false},
		{"<html>unrelated</html>", false},
	} {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path != "/api/web-auth" {
				t.Error("wrong probe")
			}
			io.WriteString(w, tc.response)
		}))
		if serving(t.Context(), srv.URL) != tc.ok {
			t.Errorf("bad result for %q", tc.response)
		}
		srv.Close()
	}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/redirect" {
			t.Error("followed redirect")
		}
		http.Redirect(w, r, "/redirect", 302)
	}))
	defer srv.Close()
	if serving(t.Context(), srv.URL) {
		t.Fatal("accepted redirect")
	}
}

// Opt-in end-to-end run in an empty home. Exercise the real npm package and
// browser landing page, without launching a browser or making model calls.
func TestPiWebManagedSession(t *testing.T) {
	if os.Getenv("WB_TEST_PIWEB_SESSION") != "1" {
		t.Skip("downloads the pinned Pi Web package and dependencies")
	}
	home := t.TempDir()
	t.Setenv("WBC_HOME", filepath.Join(home, "Companion Data"))
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", filepath.Join(home, "isolated-pi"))
	t.Setenv("PI_WEB_PASSWORD", rand.Text())
	t.Setenv("PI_WEB_HOSTNAME", "0.0.0.0")
	t.Setenv("NODE_OPTIONS", "--require ./must-not-run.js")
	store, err := settings.Open()
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(t.Context(), 4*time.Minute)
	defer cancel()
	var swapped atomic.Bool
	m := New(ctx, store, func() {}, func(ctx context.Context) (int, []string, error) {
		if swapped.Load() {
			return 8339, []string{"new-subscription"}, nil
		}
		return testModels(ctx)
	})
	defer m.Shutdown()
	opened := make(chan string, 2)
	var reject atomic.Bool
	m.browser = func(u string) error {
		if reject.Load() {
			return errBrowser
		}
		opened <- u
		return nil
	}
	do := func(action string) {
		t.Helper()
		if err := m.Action(action); err != nil {
			t.Fatalf("%s: %v", action, err)
		}
	}
	wait := func(phase string) {
		t.Helper()
		for {
			s := m.Status()
			if s.Phase == phase {
				return
			}
			if s.Phase == "error" || ctx.Err() != nil {
				t.Fatalf("waiting for %s: %+v", phase, s)
			}
			time.Sleep(50 * time.Millisecond)
		}
	}
	do("enable")
	wait("ready")
	if len(opened) != 0 || m.Busy() {
		t.Fatal("installed and started without Open")
	}
	open := func() string {
		t.Helper()
		do("open")
		wait("running")
		select {
		case raw := <-opened:
			return raw
		case <-time.After(5 * time.Second):
			t.Fatal("no browser handoff")
			return ""
		}
	}
	raw := open()
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "http" || u.Hostname() != "127.0.0.1" || u.Port() == "" || u.RawQuery != "" || u.User != nil {
		t.Fatal("unexpected destination")
	}
	client := http.Client{Timeout: 10 * time.Second, Transport: &http.Transport{}, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	defer client.CloseIdleConnections()
	res, err := client.Get(raw)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode/100 != 3 || !strings.Contains(res.Header.Get("Location"), "/login") {
		t.Fatalf("password setting lost: %d", res.StatusCode)
	}
	reject.Store(true)
	do("open")
	deadline := time.Now().Add(5 * time.Second)
	for m.Status().Error == "" && time.Now().Before(deadline) {
		time.Sleep(20 * time.Millisecond)
	}
	if s := m.Status(); s.Phase != "running" || s.Error != errBrowser.Error() {
		t.Fatalf("failed reopen interrupted an existing session: %+v", s)
	}
	reject.Store(false)
	if again := open(); again != raw {
		t.Fatal("did not reuse the running instance")
	}
	do("stop")
	wait("ready")
	if serving(ctx, raw) || !store.Get().DeveloperIDE {
		t.Fatal("stop did not release server and preserve opt-in")
	}
	m2 := New(ctx, store, func() {}, testModels)
	if m2.Status().Phase != "ready" || m2.Busy() {
		t.Fatal("restart should only restore the launcher")
	}
	t.Setenv("PI_WEB_PASSWORD", "")
	raw = open()
	res, err = client.Get(raw)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusOK || !strings.Contains(res.Header.Get("Content-Type"), "text/html") {
		t.Fatalf("default IDE landing page unavailable: %d", res.StatusCode)
	}
	// Check the live Pi registry before and after the automatic refresh.
	// Keep the same process and don't reopen the IDE or save Pi settings.
	list := func() []string {
		t.Helper()
		res, err := client.Get(raw + "/api/models/enabled")
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		var view struct {
			Providers []struct {
				ID     string
				Models []struct{ ID string }
			}
		}
		if err := json.NewDecoder(res.Body).Decode(&view); err != nil {
			t.Fatal(err)
		}
		var ids []string
		for _, p := range view.Providers {
			if p.ID == providerID {
				for _, model := range p.Models {
					ids = append(ids, model.ID)
				}
			}
		}
		return ids
	}
	if ids := list(); !slices.Contains(ids, "compass") {
		t.Fatalf("missing Compass in Pi registry: %v", ids)
	}
	swapped.Store(true)
	deadline = time.Now().Add(20 * time.Second)
	for ids := list(); !slices.Equal(ids, []string{"new-subscription"}); ids = list() {
		if time.Now().After(deadline) {
			t.Fatalf("Pi registry still stale: %v", ids)
		}
		time.Sleep(time.Second)
	}
	if _, err := os.Stat(os.Getenv("PI_CODING_AGENT_DIR")); !os.IsNotExist(err) {
		t.Fatal("wrote to personal Pi profile")
	}
	do("disable")
	wait("off")
	if serving(ctx, raw) || store.Get().DeveloperIDE || !installed(m.root) {
		t.Fatal("bad disable state")
	}
}
