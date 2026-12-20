package desktop

import (
	"context"
	"errors"
	"fmt"
	"path/filepath"
	"runtime"
	"strings"
	"time"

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

func (*voicePanel) chooseModel(ctx context.Context, transcript string, models []string) (string, error) {
	idx, err := ask(ctx, card{
		title: tr("Understand voice commands", "Sesli komutları anla"),
		body: fmt.Sprintf("%q\n\n%s", transcript, tr(
			"Send this transcript and future unrecognized commands to the selected model until you turn off voice commands. Only text is sent. The provider may be remote and may charge for use. Avoid speaking secrets.",
			"Bu komutun metni ve sonraki tanınmayan komutlar, sesli komutları kapatana kadar seçtiğin modele gider. Yalnızca metin gönderilir. Sağlayıcı uzak olabilir ve ücret alabilir. Gizli bilgi söyleme.")),
		choices: models, prompt: tr("Choose a language model…", "Bir dil modeli seç…"),
		button: tr("Use for this session", "Bu oturumda kullan"),
	})
	if err != nil {
		return "", err
	}
	if idx < 0 || idx >= len(models) {
		return "", errPlan
	}
	return models[idx], nil
}

func (*voicePanel) progress(cancel context.CancelFunc, model string) func() {
	return show(card{title: tr("Understanding command…", "Komut yorumlanıyor…"), body: model}, cancel).close
}

func (*voicePanel) notice(ctx context.Context, message string) {
	ctx, cancel := context.WithTimeout(ctx, 6*time.Second)
	defer cancel()
	_, _ = ask(ctx, card{title: tr("Voice commands", "Sesli komutlar"), body: message, dismiss: true})
}

func (*voicePanel) approve(ctx context.Context, transcript string, proposal Intent) error {
	if proposal.Kind == "open_app" {
		return reviewLaunch(ctx, transcript, proposal.App)
	}
	action := map[string]string{
		"next_tab":    tr("Switch to the next tab", "Sonraki sekmeye geç"),
		"prev_tab":    tr("Switch to the previous tab", "Önceki sekmeye geç"),
		"scroll_down": tr("Scroll down", "Aşağı kaydır"),
		"scroll_up":   tr("Scroll up", "Yukarı kaydır"),
	}[proposal.Kind]
	if action == "" {
		return errPlan
	}
	_, err := ask(ctx, card{title: tr("Paired browser", "Eşleştirilmiş tarayıcı"),
		body: fmt.Sprintf("%q\n\n%s", transcript, action), button: tr("Allow once", "Bir kez izin ver")})
	return err
}

// A model can suggest a display name, never an executable or arguments.
// Resolve locally, and always let the user inspect the actual path.
func reviewLaunch(ctx context.Context, transcript, suggestion string) error {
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
			prompt: tr("Choose an application…", "Bir uygulama seç…"), choices: choices, button: tr("Review", "İncele")})
		if err != nil {
			return err
		}
	}
	if idx < 0 || idx >= len(targets) {
		return errPlan
	}
	app := targets[idx].app
	_, err := ask(ctx, card{title: tr("Open application", "Uygulamayı aç"),
		body: fmt.Sprintf("%q\n\n%s\n%s", transcript, app.bundle, app.path), button: tr("Open once", "Bir kez aç")})
	if err != nil {
		return err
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
