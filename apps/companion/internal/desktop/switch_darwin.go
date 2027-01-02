package desktop

import (
	"context"
	"fmt"
)

func (m *mac) changeTarget(ctx context.Context, a action) error {
	if err := m.check(); err != nil {
		return err
	}
	return m.pickTarget(ctx, a, true)
}

// A unique, already running window is a reversible focus change. Opening
// an app on a vision model's suggestion or carrying a note still needs review.
func directWindow(targets []macTarget, a action, onlyWindow func(macTarget) bool) int {
	if a.Kind != "switch_app" || a.Text != "" {
		return -1
	}
	idx := uniqueApp(targets, a.App)
	if idx < 0 || targets[idx].window == 0 || targets[idx].process == 0 || !onlyWindow(targets[idx]) {
		return -1
	}
	return idx
}

// The native picker, including all window titles, stays on this Mac.
func (m *mac) pickTarget(ctx context.Context, a action, checkSource bool) error {
	targets, err := m.targets(ctx)
	if err != nil {
		return err
	}
	defer func() {
		for _, t := range targets {
			t.close()
		}
	}()
	if len(targets) == 0 {
		return errUnsafe
	}
	idx := directWindow(targets, a, macTarget.onlyWindow)
	if idx < 0 {
		choices := make([]string, len(targets))
		selected := uniqueApp(targets, a.App) + 1
		for i, t := range targets {
			choices[i] = t.label
		}
		body := tr("Choose a window to focus or an app to open. The list stays on this Mac. You can review the next image before sharing it.",
			"Geçiş yapılacak pencereyi veya açılacak uygulamayı seç. Liste bu Mac’te kalır. Yeni görüntüyü paylaşmadan önce inceleyebilirsin.")
		if a.App != "" {
			body += fmt.Sprintf("\n%s %q", tr("Suggested app", "Önerilen uygulama"), a.App)
		}
		if a.Text != "" {
			body += fmt.Sprintf("\n%s %q", tr("Keep this note in model history", "Model geçmişinde tutulacak not"), a.Text)
		}
		idx, err = ask(ctx, card{title: tr("Switch apps or windows", "Uygulama veya pencere değiştir"), body: body,
			choices: choices, suggested: selected, prompt: tr("Choose an app or window…", "Uygulama veya pencere seç…"),
			button: tr("Switch once", "Bir kez geç")})
		if err != nil {
			return err
		}
	}
	if idx < 0 || idx >= len(targets) {
		return errPlan
	}
	dst := targets[idx]
	if dst.describesLaunch() && !standardLaunch(dst.app.path) {
		// The full executable location must be visible even if the menu elided it.
		_, err = ask(ctx, card{title: tr("Open application", "Uygulamayı aç"), body: fmt.Sprintf("%s\n%s", dst.app.bundle, dst.app.path),
			button: tr("Open once", "Bir kez aç")})
		if err != nil {
			return err
		}
	}
	if checkSource {
		if err := m.check(); err != nil {
			return err
		}
		if r, err := windowBounds(m.window); err != nil || r != m.bounds {
			return errChanged
		}
	}
	return m.activate(ctx, dst)
}

// A missing or ambiguous suggestion must leave the picker unselected.
func uniqueApp(targets []macTarget, suggestion string) int {
	found := -1
	for idx, t := range targets {
		if t.matchesApp(suggestion) {
			if found >= 0 {
				return -1
			}
			found = idx
		}
	}
	return found
}
