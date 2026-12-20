// Package desktop implements the interactive, single-window voice agent.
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
	running        atomic.Bool
	errUnavailable = errors.New("desktop control requires macOS 14 or newer")
	errChanged     = errors.New("desktop target changed, stopped without retry")
	errUnsafe      = errors.New("desktop target is protected or unsupported")
	errPlan        = errors.New("vision model did not return a supported desktop action")
)

const maxSteps = 8

type frame struct {
	image []byte // exact image previewed locally and sent on explicit approval
	size  image.Point
}

type pilot interface {
	choose(context.Context, string, []string) (string, error)
	capture(context.Context) (frame, error)
	share(context.Context, frame, string, int) error
	progress(context.Context, context.CancelFunc, string) func()
	// act must resolve the target, ask for one approval, revalidate the
	// approved window and control, then dispatch to that exact control.
	act(context.Context, frame, action) error
	finish(context.Context, error)
	close()
}

// Run must be called on a worker goroutine by the local tray shortcut only.
// port is the live Companion proxy's own listening port, never a user URL.
func Run(ctx context.Context, task string, port int) error {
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
	err = run(ctx, cancel, p, c, task)
	if ctx.Err() == nil {
		p.finish(ctx, err)
	}
	return err
}

func plain(s string, limit int) bool {
	if strings.TrimSpace(s) == "" || len(s) > limit*4 || !utf8.ValidString(s) || utf8.RuneCountInString(s) > limit {
		return false
	}
	return strings.IndexFunc(s, func(r rune) bool {
		return !unicode.IsPrint(r) || unicode.Is(unicode.Cf, r)
	}) < 0
}

func run(ctx context.Context, cancel context.CancelFunc, p pilot, c *client, task string) error {
	models, err := c.models(ctx)
	if err != nil {
		return err
	}
	model, err := p.choose(ctx, task, models)
	if err != nil {
		return err
	}
	if !slices.Contains(models, model) {
		return errPlan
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
		if err := p.share(ctx, f, model, step); err != nil {
			return err
		}
		if err := ctx.Err(); err != nil {
			return err
		}
		stop := p.progress(ctx, cancel, model)
		a, err := c.propose(ctx, task, model, f, history)
		stop()
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if err != nil {
			return err
		}
		switch a.Kind {
		case "done":
			return nil
		case "stop":
			return errors.New("vision model could not continue safely")
		}
		if err := p.act(ctx, f, a); err != nil {
			return err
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
