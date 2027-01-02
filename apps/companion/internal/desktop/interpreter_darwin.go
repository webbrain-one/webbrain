package desktop

import (
	"context"
	"errors"
	"fmt"
	"path/filepath"
	"runtime"
	"strings"

	"github.com/ebitengine/purego/objc"
)

type voicePanel struct{ pool id }

func newVoiceReview() (voiceReview, error) {
	runtime.LockOSThread()
	if err := setupPanels(); err != nil {
		runtime.UnlockOSThread()
		return nil, err
	}
	if objc.Send[bool](cls("NSThread"), sel("isMainThread")) || secureInput() {
		runtime.UnlockOSThread()
		return nil, errUnsafe
	}
	return &voicePanel{pool: cls("NSAutoreleasePool").Send(sel("new"))}, nil
}

func (p *voicePanel) close() {
	p.pool.Send(sel("drain"))
	runtime.UnlockOSThread()
}

func (*voicePanel) progress(cancel context.CancelFunc, _ string) func() {
	return show(card{title: tr("Understanding…", "Yorumlanıyor…"), progress: true}, cancel).close
}

// A model can suggest a display name, never an executable or arguments.
// Resolve locally, and review paths outside standard installation locations.
func (*voicePanel) launch(ctx context.Context, transcript, suggestion string) error {
	var targets []macTarget
	manager := cls("NSFileManager").Send(sel("defaultManager"))
	for _, app := range installedApplications(ctx) {
		name := str(manager.Send(sel("displayNameAtPath:"), ns(app.path)))
		name = strings.TrimSuffix(name, ".app")
		if !plain(name, 80) {
			name = strings.TrimSuffix(filepath.Base(app.path), ".app")
		}
		targets = append(targets, macTarget{app: app, name: name})
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	if len(targets) == 0 {
		return errUnsafe
	}
	labelTargets(targets)
	idx := uniqueApp(targets, suggestion)
	if idx < 0 {
		choices := make([]string, len(targets))
		for j, t := range targets {
			choices[j] = t.label
		}
		var err error
		idx, err = ask(ctx, card{title: tr("Choose application", "Uygulama seç"),
			body:   fmt.Sprintf("%q\n\n%s %q", transcript, tr("No unique match for", "Tek bir eşleşme bulunamadı"), suggestion),
			prompt: tr("Choose an application…", "Bir uygulama seç…"), choices: choices, button: tr("Open", "Aç")})
		if err != nil {
			return err
		}
	}
	if idx < 0 || idx >= len(targets) {
		return errPlan
	}
	app := targets[idx].app
	if !standardLaunch(app.path) {
		_, err := ask(ctx, card{title: tr("Open application", "Uygulamayı aç"),
			body: fmt.Sprintf("%q\n\n%s\n%s", transcript, app.bundle, app.path), button: tr("Open once", "Bir kez aç")})
		if err != nil {
			return err
		}
	}
	opened, err := openApplication(ctx, app)
	if err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return errors.New(tr("Could not verify the application. Check the result on your Mac.", "Uygulama doğrulanamadı. Sonucu Mac’inde kontrol et."))
	}
	release(opened)
	return nil
}

// Only direct installs in the standard app directories and system aliases
// skip the path review. openApplication still revalidates identity on disk.
func standardLaunch(path string) bool {
	if !applicationPath(path) {
		return false
	}
	switch path {
	case finderPath, safariCryptex, safariPreboot:
		return true
	}
	switch filepath.Dir(path) {
	case "/System/Applications", "/System/Applications/Utilities", "/Applications":
		return true
	}
	return false
}
