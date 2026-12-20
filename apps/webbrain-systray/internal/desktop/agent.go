// Package desktop implements the interactive, cross-application voice agent.
// It intentionally exposes no HTTP handlers, tool registry or unattended mode.
package desktop

import (
	"context"
	"errors"
	"fmt"
	"image"
	"slices"
	"strings"
	"sync/atomic"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/esokullu/webbrain-systray/internal/i18n"
)

func tr(en, turkish string) string {
	if i18n.Lang() == "tr" {
		return turkish
	}
	return en
}

var (
	running         atomic.Bool
	errChooseTarget = errors.New("choose another application or window")
	errUnavailable  = errors.New("desktop control requires macOS 14 or newer")
	errChanged      = errors.New("desktop target changed, stopped without retry")
	errUnsafe       = errors.New("desktop target is protected or unsupported")
	errVisionModel  = errors.New("choose an available vision model in Offline dictation settings")
	errVoiceModel   = errors.New("choose an available language model in Offline dictation settings")
	errPlan         = errors.New("vision model did not return a supported desktop action")
)

const maxSteps = 16

type frame struct {
	image  []byte // exact image previewed locally and sent on explicit approval
	size   image.Point
	bundle string // only the identifier shown in the approved preview
}

type pilot interface {
	prepare(context.Context) error
	capture(context.Context) (frame, error)
	share(context.Context, frame, string, string, int) error
	progress(context.Context, context.CancelFunc, string) func()
	// changeTarget resolves a unique running window or asks locally. It never accepts
	// model-supplied OS identifiers, paths, commands or arguments.
	changeTarget(context.Context, action) error
	// act must resolve the target, review changes, revalidate the
	// approved window and control, then dispatch to that exact control.
	act(context.Context, frame, action) error
	close()
}

// Run must be called on a worker goroutine by the local tray shortcut only.
// port is the live Companion proxy's own listening port, never a user URL.
func Run(ctx context.Context, task string, port int, model string) error {
	if !running.CompareAndSwap(false, true) {
		return errors.New("a desktop task is already active")
	}
	defer running.Store(false)
	if port < 1 || port > 65535 {
		return errors.New("Companion is not running")
	}
	task = strings.TrimSpace(task)
	if !plain(task, 500) || sensitive.MatchString(task) {
		return errUnsafe
	}
	ctx, cancel := context.WithTimeout(ctx, 5*time.Minute)
	defer cancel()
	p, err := newPilot()
	if err != nil {
		return err
	}
	defer p.close()
	c := newClient(port)
	defer c.http.CloseIdleConnections()
	return run(ctx, cancel, p, c, task, model)
}

func plain(s string, limit int) bool {
	if strings.TrimSpace(s) == "" || len(s) > limit*4 || !utf8.ValidString(s) || utf8.RuneCountInString(s) > limit {
		return false
	}
	return strings.IndexFunc(s, func(r rune) bool {
		return !unicode.IsPrint(r) || unicode.Is(unicode.Cf, r)
	}) < 0
}

func run(ctx context.Context, cancel context.CancelFunc, p pilot, c *client, task, model string) error {
	if !ValidModelName(model) {
		return errVisionModel
	}
	models, err := c.models(ctx)
	if err != nil {
		return err
	}
	if !slices.Contains(models, model) {
		return errVisionModel
	}
	if err := p.prepare(ctx); err != nil {
		return err
	}
	var history []action
	for step := 1; step <= maxSteps; step++ {
		if err := ctx.Err(); err != nil {
			return err
		}
		f, err := p.capture(ctx)
		if err != nil {
			return err
		}
		var a action
		shareErr := p.share(ctx, f, model, task, step)
		switch {
		case errors.Is(shareErr, errChooseTarget):
			// The local Switch button expressly declines this image upload.
			a = action{Kind: "switch_window"}
		case shareErr != nil:
			return shareErr
		default:
			if err := ctx.Err(); err != nil {
				return err
			}
			stop := p.progress(ctx, cancel, model)
			a, err = c.propose(ctx, task, model, f, history)
			stop()
			if err != nil {
				return err
			}
		}
		if err := ctx.Err(); err != nil {
			return err
		}
		switch a.Kind {
		case "done":
			return nil
		case "stop":
			return errors.New("vision model could not continue safely")
		case "switch_app", "switch_window":
			if err := p.changeTarget(ctx, a); err != nil {
				return err
			}
			// The user may have chosen a different target. The next approved
			// frame identifies it. Never echo a suggestion as the actual app.
			a.App = ""
		default:
			if err := p.act(ctx, f, a); err != nil {
				return err
			}
		}
		history = append(history, a)
		// Give the app time to paint. Never queue a second action from one frame.
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(350 * time.Millisecond):
		}
	}
	return fmt.Errorf("desktop step limit (%d) reached", maxSteps)
}
