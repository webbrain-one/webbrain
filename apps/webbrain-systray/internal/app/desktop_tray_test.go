package app

import (
	"context"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/esokullu/webbrain-systray/internal/hermes"
	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

func startWatcher(t *testing.T, home string, interval time.Duration) func() {
	t.Helper()
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	changed := make(chan struct{}, 10)
	go func() {
		defer close(done)
		watchProfiles(ctx, home, interval, 40*time.Millisecond, func() { changed <- struct{}{} })
	}()
	t.Cleanup(func() { cancel(); <-done })
	wait := func() {
		t.Helper()
		select {
		case <-changed:
		case <-time.After(3 * time.Second):
			t.Fatal("no profile refresh")
		}
	}
	wait() // initial scan follows watcher registration
	return wait
}

func TestProfileEvents(t *testing.T) {
	home := t.TempDir()
	wait := startWatcher(t, home, time.Hour)
	profile := filepath.Join(home, ".hermes", "profiles", "denemeci")
	if err := os.MkdirAll(profile, 0700); err != nil {
		t.Fatal(err)
	}
	wait()
	if err := os.WriteFile(filepath.Join(profile, "profile.yaml"), []byte("name: Test"), 0600); err != nil {
		t.Fatal(err)
	}
	wait()
	if err := os.Rename(profile, profile+"2"); err != nil {
		t.Fatal(err)
	}
	wait()
	if err := os.RemoveAll(profile + "2"); err != nil {
		t.Fatal(err)
	}
	wait()
}

func TestPeriodicProfileCheckWithoutWatcher(t *testing.T) {
	wait := startWatcher(t, "", 50*time.Millisecond)
	wait()
}

func TestDesktopMenu(t *testing.T) {
	defer i18n.Set(i18n.Lang())
	i18n.Set("en")
	a := newTestApp(t, "0.8.0-murshid-os")
	a.hermes = hermesState{checked: time.Now(), cli: hermes.Installation{Webapp: true, Path: "/bin/hermes", Agents: []hermes.Agent{
		{ID: "denemeci", Name: "Demo", GatewayRunning: true},
	}}}
	view := "unknown"
	act := MenuActions{OpenPanel: func(v string) { view = v }, Quit: func() {}}
	find := func(rows []tray.Item, title string) tray.Item {
		t.Helper()
		for _, row := range rows {
			if row.Title == title {
				return row
			}
		}
		t.Fatalf("missing %q in %+v", title, rows)
		return tray.Item{}
	}
	rows := a.LinuxMenu(act)
	agents := find(rows, "Hermes agents (1)").Children
	bot := agents[0]
	if bot.OnClick == nil || bot.Tooltip != "Hermes · denemeci" || bot.Title != "Demo   ·   Gateway running" {
		t.Fatal(bot)
	}
	if !find(agents, i18n.T("tray_bot_hint")).Disabled || find(agents, "↻  Refresh").OnClick == nil {
		t.Fatal(agents)
	}
	if len(find(rows, "Local models").Children) == 0 || len(find(rows, "Subscriptions").Children) == 0 {
		t.Fatal(rows)
	}
	find(agents, "+  Create agent…").OnClick()
	if view != "hermes-create" {
		t.Fatal(view)
	}
	find(rows, "Settings").OnClick()
	if view != "settings" {
		t.Fatal(view)
	}
	find(rows, i18n.T("quit"))
	find(rows, "Open Companion").OnClick()
	if view != "" {
		t.Fatal(view)
	}
	a.hermes = hermesState{checked: time.Now()}
	for _, row := range a.LinuxMenu(act) {
		if strings.HasPrefix(row.Title, "Hermes") {
			t.Fatal(row)
		}
	}
}

func TestTrayRoutesRequireLocalPanel(t *testing.T) {
	a := newTestApp(t, "test")
	t.Setenv("XDG_CURRENT_DESKTOP", "GNOME")
	router := gin.New()
	a.linuxTrayRoutes(router.Group("/companion/api", a.guardPanel))
	for _, test := range []struct {
		path, body, site string
		keyed            bool
		want             int
	}{
		{"tray/gnome/install", "", "", false, 401},
		{"tray/gnome/enable", "", "cross-site", true, 403},
		{"tray/gnome/install", `{"uuid":"other"}`, "", true, 400},
		{"hermes/create", `{"name":"example"}`, "", false, 401},
		{"hermes/create", `{"name":"--clone"}`, "", true, 400},
		{"hermes/create", `{"name":"default"}`, "", true, 400},
		{"hermes/create", `{"name":"example"}`, "", true, 409},
	} {
		req := httptest.NewRequest("POST", "http://127.0.0.1:8327/companion/api/"+test.path, strings.NewReader(test.body))
		req.RemoteAddr = "127.0.0.1:43210"
		req.Header.Set("Sec-Fetch-Site", test.site)
		if test.keyed {
			req.Header.Set("X-Companion-Key", a.Store.Get().PanelToken)
		}
		res := httptest.NewRecorder()
		router.ServeHTTP(res, req)
		if res.Code != test.want {
			t.Errorf("%s: got %d, want %d", test.path, res.Code, test.want)
		}
	}
}

func TestHeadlessHasNoTrayActions(t *testing.T) {
	a := newTestApp(t, "test")
	a.Headless = true
	t.Setenv("XDG_CURRENT_DESKTOP", "GNOME")
	router := gin.New()
	a.routes(router)
	for _, route := range router.Routes() {
		if strings.HasPrefix(route.Path, "/companion/api/tray/") || strings.HasPrefix(route.Path, "/companion/api/hermes/") {
			t.Errorf("unexpected route %s", route.Path)
		}
	}
	if a.Snapshot().GNOMETray {
		t.Fatal("unexpected GNOME prompt")
	}
}
