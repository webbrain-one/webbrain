package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/instance"
	"github.com/esokullu/webbrain-systray/internal/paths"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

func TestProviderSelection(t *testing.T) {
	for i, want := range accounts.Catalog {
		for _, s := range []string{want.ID, strconv.Itoa(i + 1)} {
			if got, ok := providerFor(s); !ok || got.ID != want.ID {
				t.Errorf("provider %q resolved to %q, want %q", s, got.ID, want.ID)
			}
		}
	}
	for alias, want := range map[string]string{"ChatGPT": "codex", "Gemini": "antigravity", "grok": "xai", "Meta Muse": "meta"} {
		if got, ok := providerFor(alias); !ok || got.ID != want {
			t.Errorf("provider %q resolved to %q, want %q", alias, got.ID, want)
		}
	}
}

func TestInformationalCommandsAndBadInputDoNotStartCompanion(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "unused")
	t.Setenv("WBC_HOME", dir)
	for _, tc := range []struct {
		args string
		want string
		fail bool
	}{
		{"--help", "wbc login", false}, {"--version", version, false}, {"providers", "codex", false},
		{"serve --port 0", "", true}, {"serve --port 65536", "", true}, {"serve extra", "", true},
		{"login typo", "", true}, {"logout", "", true}, {"accounts extra", "", true}, {"unknown", "", true},
	} {
		var out bytes.Buffer
		err := run(t.Context(), strings.Fields(tc.args), os.Stdin, &out)
		if (err != nil) != tc.fail || !strings.Contains(out.String(), tc.want) {
			t.Fatalf("%s: output=%q err=%v", tc.args, out.String(), err)
		}
		if _, err := os.Stat(dir); !os.IsNotExist(err) {
			t.Fatalf("unexpected profile written by %s", tc.args)
		}
	}
}

func TestTerminalServer(t *testing.T) {
	if testing.Short() {
		t.Skip("starts the embedded proxy")
	}
	t.Setenv("WBC_HOME", t.TempDir())
	if err := paths.Ensure(); err != nil {
		t.Fatal(err)
	}
	lock, err := instance.TryAcquire(paths.LockFile())
	if err != nil {
		t.Fatal(err)
	}
	defer lock.Close()
	st, err := settings.Open()
	if err != nil {
		t.Fatal(err)
	}
	s, err := st.Update(func(s *settings.Settings) {
		s.Network = true
		s.Autostart = true
		s.Local.AutoStart = true
		s.Decision.Enabled = true
		s.ServeCompass = true
		s.Language = "tr"
	})
	if err != nil {
		t.Fatal(err)
	}
	before, err := os.ReadFile(paths.Settings())
	if err != nil {
		t.Fatal(err)
	}
	const id = "example.json"
	credential := filepath.Join(paths.AuthDir(), id)
	if err := os.WriteFile(credential, []byte(`{"type":"example","email":"demo@example.test","disabled":true}`), 0600); err != nil {
		t.Fatal(err)
	}
	port := freePort(t)
	p, err := startProxy(s, port, true)
	if err != nil {
		t.Fatal(err)
	}
	defer p.Stop()
	r, err := instance.ReadRuntime()
	if err != nil || r.Port != port || p.Host() != "127.0.0.1" || r.CLIKey == "" || r.CLIKey == s.PanelToken || r.CLIKey == s.APIKey {
		t.Fatalf("incorrect listener or runtime. port=%d host=%q err=%v", r.Port, p.Host(), err)
	}
	info, err := os.Stat(paths.Runtime())
	if err != nil || (runtime.GOOS != "windows" && info.Mode().Perm()&0077 != 0) {
		t.Fatal("CLI runtime credentials must be private")
	}
	client := http.Client{Timeout: 5 * time.Second}
	for _, tc := range []struct {
		path, origin, host string
		want               int
	}{
		{"/v1/models", "", "", 200},
		{"/v1/models", "chrome-extension://local", "", 200},
		{"/v1/models", "https://site.example", "", 403},
		{"/v1/models", "", "site.example", 403},
		{"/companion/", "", "", 404},
		{"/companion/api/state", "", "", 404},
		{"/companion/v1/info", "", "site.example", 403},
		{"/companion/v1/info", "", "", 200},
	} {
		req, _ := http.NewRequest("GET", p.BaseURL()+tc.path, nil)
		if tc.host != "" {
			req.Host = tc.host
		}
		if tc.origin != "" {
			req.Header.Set("Origin", tc.origin)
		}
		res, err := client.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		body, _ := io.ReadAll(res.Body)
		res.Body.Close()
		if res.StatusCode != tc.want {
			t.Errorf("GET %s got %d, want %d", tc.path, res.StatusCode, tc.want)
		}
		if tc.path == "/companion/v1/info" && tc.want == 200 {
			var got struct {
				Network bool
				App     string
				BaseURL string `json:"openai_base_url"`
			}
			if err := json.Unmarshal(body, &got); err != nil || got.Network || got.App != "webbrain-companion" || got.BaseURL != p.BaseURL()+"/v1" ||
				res.Header.Get("Access-Control-Allow-Origin") != "" || bytes.Contains(body, []byte(r.CLIKey)) || bytes.Contains(body, []byte(s.APIKey)) || bytes.Contains(body, []byte(s.PanelToken)) || bytes.Contains(body, []byte("demo@example.test")) {
				t.Error("incorrect or sensitive discovery response")
			}
		}
	}
	// Use the same profile from a second command, including a real SDK
	// login start and cancel. No browser, remote approval or real account.
	for _, tc := range []struct {
		command, input, want string
		fail                 bool
	}{
		{"status", "", fmt.Sprint(port), false},
		{"serve", "", "already serving", true},
		{"accounts", "", "disabled", false},
		{"enable demo@example.test", "", "enabled", false},
		{"disable example.json", "", "disabled", false},
		{"logout example.json", "n\n", "canceled", true},
		{"accounts", "", "demo@example.test", false},
		{"login devin", "cancel\n", "https://", true},
		{"logout example.json", "y\n", "Removed", false},
	} {
		var out bytes.Buffer
		c := console{out: &out}
		ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
		err := c.execute(ctx, strings.NewReader(tc.input), strings.Fields(tc.command), 0)
		cancel()
		got := out.String() + fmt.Sprint(err)
		if (err != nil) != tc.fail || !strings.Contains(got, tc.want) || strings.Contains(got, r.CLIKey) || strings.Contains(got, s.APIKey) || strings.Contains(got, s.PanelToken) {
			t.Errorf("%s failed output or exit status check, err=%v", tc.command, err)
		}
	}
	if _, err := os.Stat(credential); !os.IsNotExist(err) {
		t.Fatal("confirmed sign-out did not remove the test login")
	}
	after, err := os.ReadFile(paths.Settings())
	if err != nil || !bytes.Equal(before, after) {
		t.Fatal("terminal server changed desktop preferences")
	}
}

func TestUnverifiedRuntimeReceivesNoCredential(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	lock, err := instance.TryAcquire(paths.LockFile())
	if err != nil {
		t.Fatal(err)
	}
	defer lock.Close()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/healthz-companion" || r.Header.Get("Authorization") != "" {
			t.Error("credentials sent to a different listener")
		}
		io.WriteString(w, "wrong-instance")
	}))
	defer srv.Close()
	port, _ := strconv.Atoi(strings.Split(srv.URL, ":")[2])
	if err := instance.WriteRuntime(port, "unrelated-key"); err != nil {
		t.Fatal(err)
	}
	if err := run(t.Context(), []string{"accounts"}, os.Stdin, io.Discard); err == nil {
		t.Error("connected to a stale runtime")
	}
}
