package app

import (
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/hermes"
	"github.com/esokullu/webbrain-systray/internal/i18n"
)

func TestHermesMenu(t *testing.T) {
	defer i18n.Set(i18n.Lang())
	i18n.Set("tr")
	h := hermesState{checked: time.Now(), cli: hermes.Installation{
		Path: "/bin/hermes", Webapp: true,
		Agents: []hermes.Agent{
			{ID: "default", Name: "default", GatewayRunning: true},
			{ID: "work", Name: "Araştırma"},
		},
	}}
	var selected string
	open := func(id string) { selected = id }
	items := agentRows(h, open)
	if len(items) != 2 || !strings.Contains(items[0].Title, "Varsayılan") ||
		!strings.Contains(items[0].Title, "Gateway açık") || !strings.Contains(items[1].Title, "Araştırma") ||
		!strings.Contains(items[1].Title, "Gateway kapalı") {
		t.Fatalf("unexpected menu %+v", items)
	}
	for i, agent := range h.cli.Agents {
		items[i].OnClick()
		if selected != agent.ID {
			t.Fatalf("selected %q, want %q", selected, agent.ID)
		}
	}

	h.opening = "work"
	items = agentRows(h, open)
	if !items[0].Disabled || !items[1].Disabled || items[1].OnClick != nil || !strings.Contains(items[1].Title, "açılıyor") {
		t.Fatalf("launch already in progress %+v", items)
	}
	h.opening = ""
	h.cli.Webapp = false
	items = agentRows(h, open)
	if len(items) != 3 || !items[0].Disabled || items[1].OnClick != nil || items[2].OnClick == nil {
		t.Fatalf("legacy CLI should offer update instructions %+v", items)
	}
}

func TestHermesInstallGuideInSettings(t *testing.T) {
	a := newTestApp(t, "test")
	now := time.Now()
	for _, tc := range []struct {
		name  string
		state hermesState
		want  bool
	}{
		{"checking", hermesState{}, false},
		{"missing", hermesState{checked: now}, true},
		{"failed", hermesState{checked: now, failed: true}, false},
		{"legacy", hermesState{checked: now, cli: hermes.Installation{Path: "/bin/hermes"}}, false},
		{"installed", hermesState{checked: now, cli: hermes.Installation{Path: "/bin/hermes", Webapp: true}}, false},
	} {
		a.hermes = tc.state
		if got := a.Snapshot().ShowHermesInstall; got != tc.want {
			t.Errorf("%s: show install guide = %v, want %v", tc.name, got, tc.want)
		}
	}
}
