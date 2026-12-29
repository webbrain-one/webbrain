package app

import (
	"errors"
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/i18n"
	"github.com/esokullu/webbrain-systray/internal/quota"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/tray"
)

func TestTightest(t *testing.T) {
	claude := []quota.Row{
		{Window: "5h", Remaining: pct(64)},
		{Window: "week", Remaining: pct(83)},
		{Window: "week", Scope: "Opus", Remaining: pct(41)},
		{Window: "month", Scope: "Extra", Remaining: pct(5)},
	}
	if r := Tightest(claude); r == nil || *r.Remaining != 64 {
		t.Fatalf("plan-wide windows come first, got %+v", r)
	}
	google := []quota.Row{
		{Window: "week", Scope: "Gemini Models", Remaining: pct(84)},
		{Window: "5h", Scope: "Gemini Models", Remaining: pct(99)},
		{Window: "week", Scope: "Claude and GPT models", Remaining: pct(2)},
		{Window: "5h", Scope: "Claude and GPT models", Remaining: pct(100)},
		{Window: "week", Scope: "Gemini 4 Argon", Remaining: pct(64)},
	}
	if r := Tightest(google); r == nil || r.Scope != "Gemini Models" || r.Window != "week" || *r.Remaining != 84 {
		t.Fatalf("scoped-only plans use each scope's bottleneck, then the healthiest scope, got %+v", r)
	}
	scopedMixed := []quota.Row{
		{Window: "5h", Scope: "Gemini Models", Remaining: pct(30)},
		{Window: "week", Scope: "Gemini Models", Remaining: pct(80)},
		{Window: "5h", Scope: "Claude", Remaining: pct(100)},
		{Window: "week", Scope: "Claude", Remaining: pct(2)},
		{Window: "custom", Scope: "Credits", Detail: "$4"},
	}
	if r := Tightest(scopedMixed); r == nil || r.Scope != "Gemini Models" || r.Window != "5h" || *r.Remaining != 30 {
		t.Fatalf("within a scope the tighter window still wins before comparing scopes, got %+v", r)
	}
	if r := Tightest([]quota.Row{{Window: "custom", Scope: "Credits", Detail: "$4"}}); r != nil {
		t.Fatalf("rows without a percentage are skipped, got %+v", r)
	}
	if r := Tightest(nil); r != nil {
		t.Fatalf("empty rows should return nil, got %+v", r)
	}
}

func TestPlanLine(t *testing.T) {
	i18n.Set("en")
	acc := accounts.Account{ProviderName: "Claude", Quota: quota.State{Status: "ok", Plan: "Max", Rows: []quota.Row{
		{Window: "5h", Remaining: pct(64), ResetAt: at(2*time.Hour + 14*time.Minute + 30*time.Second)},
		{Window: "week", Remaining: pct(83)},
	}}}
	line := planLine(acc, false)
	if !strings.HasPrefix(line, "Claude Max   ") || !strings.Contains(line, "64%") || !strings.Contains(line, " · 2h 1") {
		t.Fatalf("unexpected line %q", line)
	}
	acc.Disabled = true
	if got := planLine(acc, false); got != "Claude Max — paused" {
		t.Fatalf("paused line %q", got)
	}
	acc.Disabled = false
	acc.Quota = quota.State{Status: "unsupported"}
	if got := planLine(acc, false); got != "Claude — usage not reported" {
		t.Fatalf("unsupported line %q", got)
	}
}

// Two logins of one provider must not produce identical tray lines.
func TestPlanLineSharedProvider(t *testing.T) {
	i18n.Set("en")
	ok := quota.State{Status: "ok", Plan: "Max", Rows: []quota.Row{{Window: "5h", Remaining: pct(64)}}}
	accs := []accounts.Account{
		{Name: "claude-ada@example.com.json", Provider: "claude", ProviderName: "Claude", Email: "ada@example.com", Quota: ok},
		{Name: "anthropic-work.json", Provider: "anthropic", ProviderName: "Claude", Quota: ok},
		{Name: "codex-ada@example.com.json", Provider: "codex", ProviderName: "ChatGPT", Email: "ada@example.com", Quota: ok},
	}
	shared := sharedNames(accs)
	if !shared["Claude"] || shared["ChatGPT"] {
		t.Fatalf("shared names %v", shared)
	}
	first, second := planLine(accs[0], shared["Claude"]), planLine(accs[1], shared["Claude"])
	if !strings.HasPrefix(first, "Claude Max (ada@example.com)   ") {
		t.Fatalf("first login %q", first)
	}
	if !strings.HasPrefix(second, "Claude Max (anthropic-work)   ") {
		t.Fatalf("a login without an email falls back to its file name, got %q", second)
	}
	if got := planLine(accs[2], shared["ChatGPT"]); strings.Contains(got, "@") {
		t.Fatalf("a provider with one login keeps the short line, got %q", got)
	}
}

func TestUsageLinePreservesScopedWindows(t *testing.T) {
	i18n.Set("en")
	rows := []quota.Row{
		{Window: "5h", Scope: "Code review", Label: "5h · Code review", Remaining: pct(64)},
		{Window: "week", Scope: "Code review", Label: "Week · Code review", Remaining: pct(83)},
	}
	for _, row := range rows {
		line := usageLine(row)
		if !strings.Contains(line, row.Label) || !strings.Contains(line, percent(*row.Remaining)) {
			t.Errorf("usage line %q does not preserve label and percentage", line)
		}
	}
	if usageLine(rows[0]) == usageLine(rows[1]) {
		t.Fatal("different windows must have different tray lines")
	}
	if got := usageLine(quota.Row{Scope: "Credits", Detail: "$4"}); !strings.Contains(got, "Credits") || !strings.Contains(got, "$4") {
		t.Fatalf("missing fallback scope or detail: %q", got)
	}
}

func TestCompassItem(t *testing.T) {
	i18n.Set("en")
	opened := ""
	act := MenuActions{OpenPanel: func(view string) { opened = view }}
	s := Snapshot{}
	s.Compass = compass.State{Status: "ok", Tier: "plus", WeeklyUsedUSD: 10, WeeklyLimitUSD: 50, NextResetAt: at(2 * time.Hour)}
	it := compassItem(act, s)
	if !strings.Contains(it.Title, "WebBrain Compass") || !strings.Contains(it.Title, "80%") {
		t.Fatalf("compass line %q", it.Title)
	}
	it.OnClick()
	if opened != "compass" {
		t.Fatalf("compass click opened %q", opened)
	}
	s.Compass = compass.State{Status: "loading"}
	if got := compassItem(act, s).Title; !strings.Contains(got, "reading usage") {
		t.Fatalf("loading line %q", got)
	}
	s.Compass = compass.State{Status: "error"}
	if got := compassItem(act, s).Title; !strings.Contains(got, "usage unavailable") {
		t.Fatalf("error line %q", got)
	}
}

func TestVoiceMenu(t *testing.T) {
	original := i18n.Lang()
	t.Cleanup(func() { i18n.Set(original) })
	for _, lang := range []string{"en", "tr"} {
		t.Run(lang, func(t *testing.T) {
			i18n.Set(lang)
			var s Snapshot
			var opened string
			var starts, stops int
			var err error
			items := func() []tray.Item {
				return voiceItems(s, MenuActions{OpenPanel: func(view string) { opened = view }}, func() error { starts++; return err }, func() { stops++ })
			}
			if len(items()) != 0 {
				t.Fatal("no global shortcut support")
			}
			s.Voice.Available = true
			s.Speech.Engine = settings.TinyASR
			if tiny := items(); len(tiny) != 2 || tiny[0].Title != i18n.T("voice_start") {
				t.Fatal("TinyASR should be available before a Whisper installation")
			}
			s.Speech.Engine = settings.Whisper
			setup := items()
			if len(setup) != 1 || setup[0].Title != i18n.T("voice_setup") {
				t.Fatal("missing Whisper setup")
			}
			setup[0].OnClick()
			if opened != "speech" || starts != 0 {
				t.Fatal("setup must open speech settings without arming")
			}
			opened = ""
			s.Speech.Ready = true
			off := items()
			if len(off) != 2 || off[0].Title != i18n.T("voice_start") || !strings.Contains(off[0].Title, "⌃⇧") || off[1].Title != i18n.T("voice_settings") {
				t.Fatal("missing start and settings items")
			}
			off[0].OnClick()
			if starts != 1 || stops != 0 || opened != "" {
				t.Fatal("enable should not take focus from the target window")
			}
			off[1].OnClick()
			if opened != "speech" || starts != 1 {
				t.Fatal("settings should open the speech sheet")
			}
			opened = ""
			s.Voice.Enabled = true
			on := items()
			if len(on) != 2 || on[0].Title != i18n.T("voice_stop") {
				t.Fatal("missing stop")
			}
			s.Voice.Enabled = false
			on[0].OnClick()
			if stops != 1 || starts != 1 {
				t.Fatal("stale stop must not enable voice")
			}
			err = errors.New("Whisper removed before click")
			off[0].OnClick()
			if opened != "speech" || starts != 2 {
				t.Fatal("startup failure should open setup")
			}
			opened = ""
			s.Voice.Error = "microphone denied"
			failed := items()
			if failed[1].Title != i18n.T("voice_issue") {
				t.Fatal("asynchronous error needs a link to details")
			}
			failed[1].OnClick()
			if opened != "speech" || starts != 2 {
				t.Fatal("error details must not retry the shortcut")
			}
		})
	}
}
