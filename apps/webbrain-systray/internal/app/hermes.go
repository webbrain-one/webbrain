package app

import (
	"slices"
	"time"

	"github.com/esokullu/webbrain-systray/internal/hermes"
	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

// Guarded by App.mu. Only the availability of the install guide reaches the panel.
type hermesState struct {
	cli        hermes.Installation
	checked    time.Time
	refreshing bool
	pending    bool
	creating   bool
	failed     bool
	opening    string
	openFailed bool
}

func (h hermesState) offerInstall() bool {
	return !h.checked.IsZero() && !h.failed && h.cli.Path == ""
}

// Explicit refreshes and filesystem events coalesce behind an active scan.
func (a *App) refreshHermes() {
	a.mu.Lock()
	h := &a.hermes
	if h.refreshing || h.opening != "" || h.creating {
		h.pending = true
		a.mu.Unlock()
		return
	}
	h.refreshing = true
	h.pending = false
	prior := h.cli
	if h.failed {
		prior = hermes.Installation{}
	}
	a.mu.Unlock()

	go func() {
		cli, err := prior.Refresh(a.ctx)
		a.mu.Lock()
		offered := h.offerInstall()
		changed := h.checked.IsZero() || h.failed != (err != nil) || h.cli.Path != cli.Path ||
			h.cli.Webapp != cli.Webapp || !slices.Equal(h.cli.Agents, cli.Agents)
		h.cli, h.failed, h.refreshing, h.checked = cli, err != nil, false, time.Now()
		again := h.pending
		panelChanged := offered != h.offerInstall()
		a.mu.Unlock()
		if panelChanged && a.ctx.Err() == nil {
			a.changed()
		} else if changed {
			a.hermesChanged()
		}
		if again && a.ctx.Err() == nil {
			a.refreshHermes()
		}
	}()
}

func (a *App) hermesChanged() {
	if a.ctx.Err() == nil && a.OnChange != nil {
		a.OnChange()
	}
}

func (a *App) openHermes(id string) {
	a.mu.Lock()
	h := &a.hermes
	if h.opening != "" || h.creating {
		a.mu.Unlock()
		return
	}
	cli := h.cli
	h.opening, h.openFailed = id, false
	a.mu.Unlock()
	a.hermesChanged()

	err := cli.Open(a.ctx, id)
	a.mu.Lock()
	h.opening, h.openFailed = "", err != nil
	a.mu.Unlock()
	if a.ctx.Err() == nil {
		a.hermesChanged()
		a.refreshHermes()
	}
}

func agentRows(h hermesState, open func(string)) []tray.Item {
	var bots []tray.Item
	for _, bot := range h.cli.Agents {
		state := i18n.T("hermes_offline")
		if bot.GatewayRunning {
			state = i18n.T("hermes_online")
		}
		if h.opening == bot.ID {
			state = i18n.T("hermes_opening")
		}
		name := bot.Name
		if name == "default" && bot.ID == "default" {
			name = i18n.T("hermes_default")
		}
		item := tray.Item{Title: name + "   ·   " + state, Tooltip: "Hermes · " + bot.ID}
		if h.cli.Webapp && h.opening == "" {
			item.OnClick = func() { open(bot.ID) }
		} else {
			item.Disabled = true
		}
		bots = append(bots, item)
	}
	if len(bots) == 0 && h.cli.Webapp {
		bots = append(bots, tray.Item{Title: i18n.T("hermes_open"), Disabled: h.opening != "", OnClick: func() { open("default") }})
	}
	if !h.cli.Webapp {
		bots = append(bots, tray.Item{Title: i18n.T("hermes_update"), OnClick: func() {
			_ = osutil.OpenURL("https://hermesagent.com/docs/getting-started/updating")
		}})
	}
	if h.openFailed {
		bots = append(bots, tray.Item{Title: i18n.T("hermes_failed"), Disabled: true, Secondary: true})
	}
	return bots
}
