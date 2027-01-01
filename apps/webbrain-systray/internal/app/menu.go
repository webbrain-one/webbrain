package app

import (
	"fmt"
	"math"
	"runtime"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/quota"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

// MenuActions are the UI hooks the menu needs from main. OpenPanel takes the
// panel view to show ("" for the main page, "add", "account:<name>").
type MenuActions struct {
	OpenPanel func(view string)
	Quit      func()
}

func bar(pct float64) string {
	full, empty := "■", "□"
	if runtime.GOOS == "darwin" {
		full, empty = "▰", "▱"
	}
	n := int(math.Round(pct / 10))
	n = max(0, min(10, n))
	return strings.Repeat(full, n) + strings.Repeat(empty, 10-n)
}

// Until formats a reset time compactly: 45m, 2h 05m, 3d (45 dk, 2 sa 05 dk, 3 gün).
func Until(t *time.Time) string {
	if t == nil {
		return ""
	}
	d := time.Until(*t)
	if d <= 0 {
		return ""
	}
	h := int(d.Hours())
	m := int(d.Minutes()) % 60
	switch {
	case h >= 48:
		return fmt.Sprintf(i18n.T("dur_days"), h/24)
	case h > 0:
		return fmt.Sprintf(i18n.T("dur_hours"), h, m)
	default:
		return fmt.Sprintf(i18n.T("dur_minutes"), max(1, m))
	}
}

// percent writes 64% (English) or %64 (Turkish).
func percent(v float64) string {
	n := fmt.Sprintf("%.0f", v)
	if i18n.Lang() == "tr" {
		return "%" + n
	}
	return n + "%"
}

// Tightest picks the summary row for one subscription. Windows that cover the
// whole plan come first (taking the least left, since hitting either stops the
// plan). When a plan only reports per-model or per-feature pools, as Google's
// quotas do, each pool's bottleneck is its tightest window and Tightest picks
// the healthiest pool so one exhausted model group does not make the whole plan
// look empty. The panel applies the same rule.
func Tightest(rows []quota.Row) *quota.Row {
	var best *quota.Row
	for i := range rows {
		r := &rows[i]
		if r.Remaining == nil || r.Scope != "" {
			continue
		}
		if best == nil || *r.Remaining < *best.Remaining {
			best = r
		}
	}
	if best != nil {
		return best
	}

	byScope := map[string]*quota.Row{}
	var order []string
	for i := range rows {
		r := &rows[i]
		if r.Remaining == nil {
			continue
		}
		cur, ok := byScope[r.Scope]
		if !ok {
			order = append(order, r.Scope)
			byScope[r.Scope] = r
		} else if *r.Remaining < *cur.Remaining {
			byScope[r.Scope] = r
		}
	}
	for _, scope := range order {
		cand := byScope[scope]
		if best == nil || *cand.Remaining > *best.Remaining {
			best = cand
		}
	}
	return best
}

// sharedNames lists the provider names more than one login uses. Their lines
// carry the login's email, or two rows would read the same.
func sharedNames(accs []accounts.Account) map[string]bool {
	count := map[string]int{}
	for _, a := range accs {
		count[a.ProviderName]++
	}
	shared := map[string]bool{}
	for name, n := range count {
		if n > 1 {
			shared[name] = true
		}
	}
	return shared
}

// planLine is one subscription in the tray menu: its name and plan, then the
// window closest to running out. showWho adds the login's email.
func planLine(acc accounts.Account, showWho bool) string {
	name := acc.ProviderName
	if acc.Quota.Plan != "" {
		name += " " + acc.Quota.Plan
	}
	if showWho {
		name += " (" + acc.Who() + ")"
	}
	q := acc.Quota
	note := ""
	switch {
	case acc.Disabled:
		note = i18n.T("paused")
	case q.Status == "loading":
		note = i18n.T("quota_loading")
	case q.Status == "error":
		note = i18n.T("quota_error")
	case q.Status != "ok":
		note = i18n.T("quota_none")
	}
	if note != "" {
		return name + " — " + note
	}
	r := Tightest(q.Rows)
	if r == nil {
		if len(q.Rows) > 0 && q.Rows[0].Detail != "" {
			return name + " — " + q.Rows[0].Detail
		}
		return name + " — " + i18n.T("quota_none")
	}
	line := fmt.Sprintf("%s   %s  %s", name, bar(*r.Remaining), percent(*r.Remaining))
	if u := Until(r.ResetAt); u != "" {
		line += " · " + u
	}
	return line
}

// usageLine keeps the provider's window and scope label together.
func usageLine(row quota.Row) string {
	label := row.Label
	if label == "" {
		label = row.Scope
	}
	line := "    " + label
	if row.Remaining != nil {
		line += "  " + bar(*row.Remaining) + "  " + percent(*row.Remaining)
	}
	if u := Until(row.ResetAt); u != "" {
		line += " · " + u
	}
	if row.Detail != "" {
		line += " · " + row.Detail
	}
	return line
}

// compassItem is WebBrain Compass, the cloud service, in the tray menu: the
// share of its weekly allowance left, or why there is none to show.
func compassItem(act MenuActions, s Snapshot) tray.Item {
	name := i18n.T("compass")
	open := func() { act.OpenPanel("compass") }
	switch s.Compass.Status {
	case "loading":
		return tray.Item{Title: name + " — " + i18n.T("quota_loading"), OnClick: open}
	case "error":
		return tray.Item{Title: name + " — " + i18n.T("quota_error"), OnClick: open}
	}
	r := s.Compass.RemainingPct()
	if r == nil {
		return tray.Item{Title: name + " — " + i18n.T("quota_none"), OnClick: open}
	}
	line := fmt.Sprintf("%s   %s  %s", name, bar(*r), percent(*r))
	if u := Until(s.Compass.NextResetAt); u != "" {
		line += " · " + u
	}
	return tray.Item{Title: line, OnClick: open}
}

// Keep explicit start and stop actions separate. A stale Stop item must
// never arm the microphone after the panel has disabled the shortcut.
func voiceItems(s Snapshot, act MenuActions, enable func() error, disable func()) []tray.Item {
	if !s.Voice.Available {
		return nil
	}
	open := func() { act.OpenPanel("speech") }
	prefix := "voice_"
	if s.Voice.DictationOnly {
		prefix = "dictation_"
	}
	settings := tray.Item{Title: i18n.T(prefix + "settings"), OnClick: open}
	if s.Voice.Error != "" {
		settings.Title = i18n.T(prefix + "issue")
	}
	if s.Voice.Live {
		return []tray.Item{{Title: i18n.T("live_stop"), OnClick: disable}, settings}
	}
	if s.Voice.Enabled {
		return []tray.Item{{Title: i18n.T(prefix + "stop"), OnClick: disable}, settings}
	}
	if !s.Speech.NativeReady() {
		return []tray.Item{{Title: i18n.T(prefix + "setup"), OnClick: open}}
	}
	return []tray.Item{{Title: i18n.T(prefix + "start"), OnClick: func() {
		if err := enable(); err != nil {
			open()
		}
	}}, settings}
}

func developerItems(s Snapshot, act MenuActions, action func(string) error) []tray.Item {
	ide := s.DeveloperIDE
	if !ide.Available || !ide.Enabled {
		return nil
	}
	openSettings := func() { act.OpenPanel("settings") }
	switch ide.Phase {
	case "installing", "starting", "stopping", "error":
		return []tray.Item{{Title: i18n.T("ide_" + ide.Phase), OnClick: openSettings}}
	}
	run := func(op string) func() {
		return func() {
			if err := action(op); err != nil {
				openSettings()
			}
		}
	}
	items := []tray.Item{{Title: "Developer IDE", Tooltip: "Pi Web", OnClick: run("open")}}
	if ide.Phase == "running" {
		items = append(items, tray.Item{Title: i18n.T("ide_stop"), OnClick: run("stop")})
	}
	return items
}

// Menu renders the tray menu from the current panel state.
func (a *App) Menu(act MenuActions) []tray.Item {
	s := a.Snapshot()
	status := i18n.T("stopped")
	if s.Running {
		status = i18n.T("running")
	}
	items := []tray.Item{{Title: "WebBrain Companion — " + status, Disabled: true, Secondary: true}}
	items = append(items, a.managementItems(act, s)...)
	items = append(items, tray.Item{Separator: true})
	items = append(items, accountItems(act, s)...)
	if len(s.Accounts) == 0 {
		items = append(items, tray.Item{Title: i18n.T("add"), OnClick: func() { act.OpenPanel("add") }})
	}
	items = append(items, compassItem(act, s))
	items = append(items, developerItems(s, act, a.IDE.Action)...)
	items = append(items, tray.Item{Separator: true})
	items = append(items, a.updateItems(s)...)
	return append(items,
		tray.Item{Title: i18n.T("open_panel"), OnClick: func() { act.OpenPanel("") }},
		tray.Item{Title: i18n.T("quit"), OnClick: act.Quit},
	)
}

func (a *App) updateItems(s Snapshot) []tray.Item {
	var items []tray.Item
	if u := s.Update; u.Latest != "" && u.Supported {
		switch u.State {
		case "downloading":
			items = append(items, tray.Item{Title: fmt.Sprintf(i18n.T("update_downloading"), u.Latest), Disabled: true})
		case "installing":
			items = append(items, tray.Item{Title: fmt.Sprintf(i18n.T("update_installing"), u.Latest), Disabled: true})
		default:
			items = append(items, tray.Item{Title: fmt.Sprintf(i18n.T("update_now"), u.Latest), OnClick: a.InstallUpdate})
		}
	}
	return items
}

func (a *App) managementItems(act MenuActions, s Snapshot) []tray.Item {
	var items []tray.Item
	items = append(items, voiceItems(s, act, a.enableVoice, a.disableVoice)...)
	if s.Running {
		url := s.BaseURL + "/v1"
		items = append(items, tray.Item{Title: i18n.T("copy") + "  " + url, Tooltip: i18n.T("copy_hint"), OnClick: func() { _ = osutil.Copy(url) }})
	}
	// The shortcut can be enabled without opening the speech settings.
	if s.Voice.Available && !s.Voice.DictationOnly && s.Speech.NativeReady() && s.Voice.Model != "" {
		provider := s.Voice.Model
		if provider == compass.ModelID {
			provider = i18n.T("compass")
		}
		items = append(items, tray.Item{Title: fmt.Sprintf(i18n.T("voice_fallback"), provider), Secondary: true, Disabled: true})
	}
	return items
}

func accountItems(act MenuActions, s Snapshot) []tray.Item {
	var items []tray.Item
	shared := sharedNames(s.Accounts)
	for _, acc := range s.Accounts {
		view := "account:" + acc.Name
		items = append(items, tray.Item{Title: planLine(acc, shared[acc.ProviderName]), Secondary: acc.Disabled, OnClick: func() { act.OpenPanel(view) }})
		if s.ShowAllUsage && !acc.Disabled && acc.Quota.Status == "ok" {
			for _, row := range acc.Quota.Rows {
				line := usageLine(row)
				items = append(items, tray.Item{Title: line, OnClick: func() { act.OpenPanel(view) }})
			}
		}
	}
	return items
}
