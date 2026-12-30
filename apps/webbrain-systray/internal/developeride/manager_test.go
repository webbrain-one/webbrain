package developeride

import (
	"context"
	"errors"
	"os"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/paths"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

func testManager(t *testing.T) *Manager {
	t.Helper()
	t.Setenv("WBC_HOME", t.TempDir())
	store, err := settings.Open()
	if err != nil {
		t.Fatal(err)
	}
	m := New(t.Context(), store, func() {}, testModels)
	t.Cleanup(m.Shutdown)
	m.install = func(context.Context, string) error { return nil }
	return m
}

func waitPhase(t *testing.T, m *Manager, phase string) {
	t.Helper()
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if m.Status().Phase == phase {
			return
		}
		time.Sleep(time.Millisecond)
	}
	t.Fatalf("expected %s, got %+v", phase, m.Status())
}

func TestOptInAndCancellation(t *testing.T) {
	m := testManager(t)
	if s := m.Status(); s.Enabled || s.Phase != "off" || m.Busy() {
		t.Fatal(s)
	}
	if err := m.Action("open"); !errors.Is(err, errDisabled) {
		t.Fatal("launched when disabled", err)
	}
	m.install = func(ctx context.Context, _ string) error { <-ctx.Done(); return ctx.Err() }
	if err := m.Action("enable"); err != nil {
		t.Fatal(err)
	}
	if s := m.Status(); s.Phase != "installing" || !m.store.Get().DeveloperIDE || !m.Busy() {
		t.Fatal(s)
	}
	for _, act := range []string{"enable", "open", "stop"} {
		if err := m.Action(act); !errors.Is(err, errBusy) {
			t.Fatalf("%s: %v", act, err)
		}
	}
	if err := m.Action("disable"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "off")
	if m.store.Get().DeveloperIDE || m.Busy() || m.Status().Error != "" {
		t.Fatal("cancel left work or settings enabled")
	}
}

func TestFailedPreferenceWriteDoesNotInstall(t *testing.T) {
	m := testManager(t)
	if err := os.Mkdir(paths.Settings()+".tmp", 0700); err != nil {
		t.Fatal(err)
	}
	if err := m.Action("enable"); !errors.Is(err, errSave) || m.store.Get().DeveloperIDE || m.Busy() {
		t.Fatal("started install after settings write failed")
	}
}

func TestRetryAndShutdown(t *testing.T) {
	m := testManager(t)
	m.install = func(context.Context, string) error { return errors.New("private path, npm log") }
	if err := m.Action("enable"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "error")
	if m.Status().Error != errInstall.Error() {
		t.Fatal("leaked diagnostics")
	}
	restore := New(t.Context(), m.store, func() {}, testModels)
	if r := restore.Status(); !r.Enabled || r.Phase != "error" || restore.Busy() {
		t.Fatal("missing install restarted without user action", r)
	}
	m.install = func(context.Context, string) error { return nil }
	if err := m.Action("enable"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "ready")
	reopened := make(chan struct{}, 1)
	m.serve = func(ctx context.Context, _ string, reopen <-chan struct{}, ready func() error) error {
		if err := ready(); err != nil {
			return err
		}
		select {
		case <-reopen:
			reopened <- struct{}{}
		case <-ctx.Done():
			return ctx.Err()
		}
		<-ctx.Done()
		return ctx.Err()
	}
	if err := m.Action("open"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "running")
	if err := m.Action("open"); err != nil {
		t.Fatal(err)
	}
	select {
	case <-reopened:
	case <-time.After(2 * time.Second):
		t.Fatal("didn't reopen")
	}
	m.Shutdown()
	if s := m.Status(); m.Busy() || !s.Enabled || s.Phase != "ready" {
		t.Fatal("shutdown lost preference or did not reap", s)
	}
}

func TestStopDuringLaunchPreventsDelayedOpen(t *testing.T) {
	m := testManager(t)
	if err := m.Action("enable"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "ready")
	m.serve = func(ctx context.Context, _ string, _ <-chan struct{}, ready func() error) error {
		<-ctx.Done()
		if ready() == nil {
			t.Error("started a canceled launch")
		}
		return ctx.Err()
	}
	if err := m.Action("open"); err != nil {
		t.Fatal(err)
	}
	if err := m.Action("stop"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "ready")
	m.serve = func(context.Context, string, <-chan struct{}, func() error) error { return errExit }
	if err := m.Action("open"); err != nil {
		t.Fatal(err)
	}
	waitPhase(t, m, "error")
	if m.Status().Error != errExit.Error() || m.Busy() {
		t.Fatal("unexpected exit missed")
	}
}

func testModels(context.Context) (int, []string, error) {
	return 8327, []string{"compass", "compass-max", "gpt-test"}, nil
}
