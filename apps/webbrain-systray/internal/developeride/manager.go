// Package developeride manages one optional, user-local Pi Web installation.
// Enabling installs files. Only an explicit Open starts the coding agent.
package developeride

import (
	"context"
	"errors"
	"path/filepath"
	"runtime"
	"sync"
	"time"

	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/paths"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

type Status struct {
	Available bool   `json:"available"`
	Enabled   bool   `json:"enabled"`
	Phase     string `json:"phase"`
	Version   string `json:"version"`
	Error     string `json:"error,omitempty"`
}

var (
	errBusy     = errors.New("Developer IDE is busy")
	errDisabled = errors.New("Enable Developer IDE first")
	errSave     = errors.New("Could not save Developer IDE settings")
)

type operation struct {
	cancel context.CancelFunc
	done   chan struct{}
	reopen chan struct{}
}

type Manager struct {
	mu      sync.Mutex
	parent  context.Context
	store   *settings.Store
	root    string
	profile string
	models  ModelSource
	changed func()
	state   Status
	active  *operation
	install func(context.Context, string) error
	serve   func(context.Context, string, <-chan struct{}, func() error) error
	browser func(string) error
}

func New(ctx context.Context, store *settings.Store, changed func(), models ModelSource) *Manager {
	root, _ := filepath.Abs(filepath.Join(paths.Runtimes(), "developer-ide"))
	profile, _ := filepath.Abs(filepath.Join(paths.Data(), "developer-ide", "agent"))
	m := &Manager{parent: ctx, root: root, profile: profile, models: models, store: store, changed: changed, install: install, browser: osutil.OpenURL}
	m.serve = m.runServer
	m.state = Status{Version: Version, Phase: "off", Enabled: store.Get().DeveloperIDE,
		Available: (runtime.GOARCH == "amd64" || runtime.GOARCH == "arm64") && (runtime.GOOS == "darwin" || runtime.GOOS == "windows" || runtime.GOOS == "linux")}
	// Restoring a preference must never trigger network activity or start Pi.
	if m.state.Enabled {
		m.state.Phase = "ready"
		if !installed(root) {
			m.state.Phase = "error"
			m.state.Error = errInstall.Error()
		}
	}
	return m
}

func (m *Manager) Status() Status {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.state
}

func (m *Manager) Busy() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.active != nil
}

func (m *Manager) save(enabled bool) error {
	if m.state.Enabled == enabled {
		return nil
	}
	if _, err := m.store.Update(func(s *settings.Settings) { s.DeveloperIDE = enabled }); err != nil {
		return errSave
	}
	m.state.Enabled = enabled
	return nil
}

// Keep the operation reserved through cancellation and child exit. Stale tray
// actions cannot reinstall, start a second server or change a disabled setting.
func (m *Manager) Action(action string) error {
	m.mu.Lock()
	err := m.actionLocked(action)
	m.mu.Unlock()
	if err == nil {
		m.changed()
	}
	return err
}

func (m *Manager) actionLocked(action string) error {
	if m.parent.Err() != nil || !m.state.Available {
		return errDisabled
	}
	switch action {
	case "disable", "stop":
		if action == "disable" {
			if err := m.save(false); err != nil {
				return err
			}
		} else if m.state.Phase != "running" && m.state.Phase != "starting" {
			return errBusy
		}
		if m.active != nil {
			m.state.Phase = "stopping"
			m.active.cancel()
		} else {
			m.state.Phase = "off"
		}
		m.state.Error = ""
		return nil
	case "enable":
		if m.active != nil {
			return errBusy
		}
		if err := m.save(true); err != nil {
			return err
		}
		m.state.Phase = "installing"
	case "open":
		if !m.state.Enabled {
			return errDisabled
		}
		if m.state.Phase == "running" {
			select {
			case m.active.reopen <- struct{}{}:
			default:
			}
			return nil
		}
		if m.state.Phase != "ready" || m.active != nil {
			return errBusy
		}
		m.state.Phase = "starting"
	default:
		return errDisabled
	}
	ctx, cancel := context.WithCancel(m.parent)
	op := &operation{cancel: cancel, done: make(chan struct{}), reopen: make(chan struct{}, 1)}
	m.active = op
	m.state.Error = ""
	go m.run(ctx, op, action)
	return nil
}

func (m *Manager) run(ctx context.Context, op *operation, action string) {
	var err error
	if action == "enable" {
		setup, stop := context.WithTimeout(ctx, 10*time.Minute)
		err = m.install(setup, m.root)
		stop()
		if err != nil && !errors.Is(err, errNode) {
			err = errInstall
		}
	} else {
		err = m.serve(ctx, m.root, op.reopen, func() error {
			m.mu.Lock()
			if ctx.Err() != nil {
				m.mu.Unlock()
				return ctx.Err()
			}
			m.state.Phase = "running"
			m.mu.Unlock()
			m.changed()
			return nil
		})
	}
	m.mu.Lock()
	m.active = nil
	m.state.Error = ""
	switch {
	case !m.state.Enabled:
		m.state.Phase = "off"
	case ctx.Err() != nil || err == nil:
		m.state.Phase = "ready"
	default:
		m.state.Phase = "error"
		m.state.Error = err.Error()
	}
	op.cancel()
	close(op.done)
	m.mu.Unlock()
	if m.parent.Err() == nil {
		m.changed()
	}
}

// Shutdown waits for only the process started by this Companion instance.
func (m *Manager) Shutdown() {
	m.mu.Lock()
	op := m.active
	if op != nil {
		op.cancel()
	}
	m.mu.Unlock()
	if op != nil {
		<-op.done
	}
}
