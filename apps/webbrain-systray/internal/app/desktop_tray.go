package app

import (
	"fmt"
	"strings"

	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

// LinuxMenu is exported over DBusMenu. Plasma and GNOME AppIndicator decide
// how to display it and which mouse buttons open it.
func (a *App) LinuxMenu(act MenuActions) []tray.Item {
	s := a.Snapshot()
	a.mu.Lock()
	h := a.hermes
	a.mu.Unlock()
	panel := func(title, view string) tray.Item {
		return tray.Item{Title: title, OnClick: func() { act.OpenPanel(view) }}
	}
	sep := tray.Item{Separator: true}
	status := i18n.T("stopped")
	if s.Running {
		status = i18n.T("tray_connected")
	}
	items := []tray.Item{{Title: "WebBrain Companion · " + status, Secondary: true, Disabled: true}}
	quota := compassItem(act, s)
	if r := s.Compass.RemainingPct(); r != nil && s.Compass.Status == "ok" {
		name, _, _ := strings.Cut(quota.Title, "   ")
		quota.Title = name + "   " + percent(*r)
	}
	items = append(items, quota, sep)
	if h.cli.Path != "" || h.failed || h.checked.IsZero() {
		var rows []tray.Item
		switch {
		case h.checked.IsZero():
			rows = []tray.Item{{Title: i18n.T("tray_bot_check"), Disabled: true}}
		case h.failed:
			rows = []tray.Item{{Title: i18n.T("hermes_retry"), OnClick: a.refreshHermes}}
		default:
			rows = agentRows(h, a.openHermes)
		}
		if len(rows) > 0 {
			rows = append(rows, sep)
		}
		if h.cli.Webapp && !h.failed {
			rows = append(rows, panel("+  "+i18n.T("tray_create_agent"), "hermes-create"))
		}
		rows = append(rows, tray.Item{Title: "↻  " + i18n.T("tray_refresh_agent"), OnClick: a.refreshHermes},
			tray.Item{Title: i18n.T("tray_bot_hint"), Secondary: true, Disabled: true})
		title := i18n.T("hermes_agents")
		if !h.checked.IsZero() && !h.failed {
			title = fmt.Sprintf("%s (%d)", title, len(h.cli.Agents))
		}
		items = append(items, tray.Item{Title: title, Children: rows})
	}
	ide := developerItems(s, act, a.IDE.Action)
	for i := range ide {
		ide[i].Title = strings.Replace(ide[i].Title, "Developer IDE", "Pi Web", 1)
		ide[i].Title = strings.Replace(ide[i].Title, "Pi Web’yi", "Pi Web’i", 1)
	}
	items = append(items, ide...)
	model := s.Local.ModelName
	if model == "" {
		model = i18n.T("tray_local_models")
	}
	items = append(items, tray.Item{Title: i18n.T("tray_local_models"), Children: []tray.Item{
		panel(model, "local"), panel(i18n.T("tray_decision_model"), "decision"),
	}})
	accounts := append([]tray.Item{quota}, accountItems(act, s)...)
	accounts = append(accounts, sep, panel(i18n.T("add"), "add"))
	items = append(items, tray.Item{Title: i18n.T("tray_subscriptions"), Children: accounts}, sep)
	items = append(items, a.managementItems(act, s)...)
	items = append(items, a.updateItems(s)...)
	return append(items, panel(i18n.T("tray_settings"), "settings"), panel(i18n.T("tray_open_companion"), ""), tray.Item{Title: i18n.T("quit"), OnClick: act.Quit})
}
