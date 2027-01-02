package gnometray

import (
	"context"
	"testing"

	"github.com/godbus/dbus/v5"
)

type session struct {
	dbus.BusObject
	t         *testing.T
	watcher   bool
	installed string
	state     float64
	request   string
	result    string
}

func (s *session) CallWithContext(_ context.Context, method string, _ dbus.Flags, args ...any) *dbus.Call {
	var reply any
	switch method {
	case "org.freedesktop.DBus.NameHasOwner":
		if args[0] != watcher {
			s.t.Fatal(args...)
		}
		reply = s.watcher
	case service + ".GetExtensionInfo":
		info := map[string]dbus.Variant{}
		if args[0] == s.installed {
			info["state"] = dbus.MakeVariant(s.state)
		}
		reply = info
	case service + ".EnableExtension":
		s.request = "enable " + args[0].(string)
		s.watcher = true
		reply = true
	case service + ".InstallRemoteExtension":
		s.request = "install " + args[0].(string)
		if s.result == "error" {
			return &dbus.Call{Err: context.DeadlineExceeded}
		}
		s.watcher = s.result == "successful"
		reply = s.result
	default:
		s.t.Fatal(method)
	}
	return &dbus.Call{Body: []any{reply}}
}

func TestDesktop(t *testing.T) {
	t.Setenv("XDG_SESSION_DESKTOP", "")
	t.Setenv("XDG_CURRENT_DESKTOP", "ubuntu:GNOME")
	if !Desktop() {
		t.Fatal("Ubuntu GNOME not detected")
	}
	t.Setenv("XDG_CURRENT_DESKTOP", "KDE")
	if Desktop() {
		t.Fatal("Plasma must not prompt for GNOME extensions")
	}
}

func TestSetup(t *testing.T) {
	for _, tt := range []struct {
		host                          bool
		installed                     string
		state                         float64
		action, result, want, request string
	}{
		{true, "", 0, "install", "", "ready", ""},
		{false, "", 0, "", "", "install", ""},
		{false, ubuntu, 6, "", "", "enable", ""},
		{false, ubuntu, 2, "install", "", "enable", ""},
		{false, "", 0, "enable", "", "install", ""},
		{false, upstream, 4, "enable", "", "manual", ""},
		{false, ubuntu, 6, "enable", "", "ready", "enable " + ubuntu},
		{false, upstream, 2, "enable", "", "ready", "enable " + upstream},
		{false, "", 0, "install", "cancelled", "install", "install " + upstream},
		{false, "", 0, "install", "successful", "ready", "install " + upstream},
	} {
		s := &session{t: t, watcher: tt.host, installed: tt.installed, state: tt.state, result: tt.result}
		got := (shell{s, s}).setup(t.Context(), tt.action)
		if got != tt.want || s.request != tt.request {
			t.Errorf("%+v got %q %q", tt, got, s.request)
		}
	}
}

func TestInstallMissingUnzip(t *testing.T) {
	t.Setenv("PATH", t.TempDir())
	s := &session{t: t, result: "error"}
	if got := (shell{s, s}).setup(t.Context(), "install"); got != "unzip" {
		t.Fatal(got)
	}
}
