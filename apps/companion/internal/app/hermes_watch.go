package app

import (
	"context"
	"os"
	"path/filepath"
	"time"

	"github.com/fsnotify/fsnotify"
)

// WatchHermes runs only in the interactive Linux tray. Watch the parent as
// well: a first profile can create both .hermes and profiles at once.
func (a *App) WatchHermes() {
	home, err := os.UserHomeDir()
	if err != nil {
		home = ""
	}
	watchProfiles(a.ctx, home, time.Minute, 350*time.Millisecond, a.refreshHermes)
}

func watchProfiles(ctx context.Context, home string, interval, debounce time.Duration, refresh func()) {
	tick := time.NewTicker(interval)
	defer tick.Stop()
	timer := time.NewTimer(time.Hour)
	timer.Stop()
	defer timer.Stop()
	base := filepath.Join(home, ".hermes")
	profiles := filepath.Join(base, "profiles")
	var events <-chan fsnotify.Event
	var failures <-chan error
	var watcher *fsnotify.Watcher
	defer func() {
		if watcher != nil {
			watcher.Close()
		}
	}()
	// Reconcile watches after rename/replacement, including watched metadata
	// directories. Never walk profile contents or read any credentials.
	attach := func() {
		if home == "" {
			return
		}
		if watcher == nil {
			var err error
			watcher, err = fsnotify.NewWatcher()
			if err != nil {
				return
			}
			events, failures = watcher.Events, watcher.Errors
		}
		for _, dir := range []string{home, base, profiles} {
			_ = watcher.Add(dir)
		}
		dirs, _ := os.ReadDir(profiles)
		for _, entry := range dirs {
			if entry.IsDir() {
				_ = watcher.Add(filepath.Join(profiles, entry.Name()))
			}
		}
	}
	attach()
	refresh()
	for {
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
			timer.Stop()
			attach()
			refresh()
		case <-timer.C:
			attach()
			refresh()
		case _, ok := <-failures:
			if !ok {
				failures = nil
			} else {
				timer.Reset(debounce)
			}
		case ev, ok := <-events:
			if !ok {
				events = nil
				continue
			}
			parent, name := filepath.Dir(ev.Name), filepath.Base(ev.Name)
			structural := ev.Has(fsnotify.Create) || ev.Has(fsnotify.Remove) || ev.Has(fsnotify.Rename)
			if structural && (ev.Name == base || ev.Name == profiles || parent == profiles) ||
				(parent == base || filepath.Dir(parent) == profiles) && name == "profile.yaml" && (structural || ev.Has(fsnotify.Write)) {
				timer.Reset(debounce)
			}
		}
	}
}
