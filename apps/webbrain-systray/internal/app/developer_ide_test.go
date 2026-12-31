package app

import (
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/developeride"
	"github.com/esokullu/webbrain-systray/internal/i18n"
)

func TestIDEPanelOnly(t *testing.T) {
	a, e := speechTestApp(t)
	key := a.Store.Get().PanelToken
	request := func(action, token, remote, origin, body string, want int) {
		t.Helper()
		r := httptest.NewRequest("POST", "http://127.0.0.1:8327/companion/api/developer-ide/"+action, strings.NewReader(body))
		r.RemoteAddr = remote
		r.Header.Set("X-Companion-Key", token)
		r.Header.Set("Origin", origin)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		if w.Code != want {
			t.Fatalf("%s status %d want %d", action, w.Code, want)
		}
	}
	const local = "127.0.0.1:1234"
	if s := a.Snapshot().DeveloperIDE; s.Enabled || s.Phase != "off" || !s.Available {
		t.Fatalf("unexpected initial IDE status %+v", s)
	}
	for _, action := range []string{"enable", "open", "stop", "disable"} {
		request(action, "", local, "", "", 401)
		request(action, a.Store.Get().APIKey, local, "", "", 401)
		request(action, key, "192.0.2.1:1234", "", "", 403)
		request(action, key, local, "https://example.com", "", 403)
		request(action, key, local, "", `{"url":"https://example.com"}`, 400)
	}
	request("open", key, local, "", "", 409)
	request("disable", key, local, "", "", 200)
	a.Headless = true
	request("enable", key, local, "", "", 409)
	if a.Snapshot().DeveloperIDE.Available || a.IDE.Busy() || a.Store.Get().DeveloperIDE {
		t.Fatal("IDE exposed or enabled from blocked request")
	}
}

func TestIDETrayActions(t *testing.T) {
	prev := i18n.Lang()
	defer i18n.Set(prev)
	for _, lang := range []string{"en", "tr"} {
		i18n.Set(lang)
		var clicked string
		s := Snapshot{DeveloperIDE: developeride.Status{Available: true, Phase: "off"}}
		menu := func(phase string) []string {
			s.DeveloperIDE.Phase = phase
			entries := developerItems(s, MenuActions{OpenPanel: func(view string) { clicked = view }}, func(action string) error { clicked = action; return nil })
			var actions []string
			for _, e := range entries {
				if !strings.Contains(e.Title, "Developer IDE") {
					t.Errorf("%s missing title %q", lang, e.Title)
				}
				clicked = ""
				e.OnClick()
				actions = append(actions, clicked)
			}
			return actions
		}
		if len(menu("off")) != 0 {
			t.Fatal("shown before opt-in")
		}
		s.DeveloperIDE.Enabled = true
		for phase, want := range map[string]string{"ready": "open", "running": "open,stop", "installing": "settings", "error": "settings", "starting": "settings", "stopping": "settings"} {
			if got := strings.Join(menu(phase), ","); got != want {
				t.Errorf("%s/%s got %q want %q", lang, phase, got, want)
			}
		}
		s.DeveloperIDE.Available = false
		if len(menu("ready")) != 0 {
			t.Fatal("shown in headless mode")
		}
	}
}
