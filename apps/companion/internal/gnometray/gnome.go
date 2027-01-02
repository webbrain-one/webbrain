// Package gnometray offers GNOME's own AppIndicator setup when the desktop
// does not already have a StatusNotifier host. No system packages or shell
// settings are modified by the startup probe.
package gnometray

import (
	"context"
	"os"
	"os/exec"
	"strings"
	"time"

	"github.com/godbus/dbus/v5"
)

const (
	service  = "org.gnome.Shell.Extensions"
	path     = "/org/gnome/Shell/Extensions"
	watcher  = "org.kde.StatusNotifierWatcher"
	upstream = "appindicatorsupport@rgcjonas.gmail.com"
	ubuntu   = "ubuntu-appindicators@ubuntu.com"
)

func Desktop() bool {
	for _, desktop := range strings.Split(os.Getenv("XDG_CURRENT_DESKTOP"), ":") {
		if strings.EqualFold(desktop, "GNOME") {
			return true
		}
	}
	return strings.EqualFold(os.Getenv("XDG_SESSION_DESKTOP"), "gnome")
}

type shell struct {
	bus, extensions dbus.BusObject
}

func (s shell) inspect(parent context.Context) (string, string) {
	ctx, cancel := context.WithTimeout(parent, 4*time.Second)
	defer cancel()
	var owned bool
	if err := s.bus.CallWithContext(ctx, "org.freedesktop.DBus.NameHasOwner", 0, watcher).Store(&owned); err != nil {
		return "manual", ""
	}
	if owned {
		return "ready", ""
	}
	// Prefer the distro copy to adding another extension. An empty map
	// means absent. Never install over a broken or incompatible copy.
	for _, id := range []string{ubuntu, upstream} {
		var info map[string]dbus.Variant
		if err := s.extensions.CallWithContext(ctx, service+".GetExtensionInfo", 0, id).Store(&info); err != nil {
			return "manual", ""
		}
		if len(info) == 0 {
			continue
		}
		if info["canChange"].Value() == false {
			return "manual", ""
		}
		switch info["state"].Value() {
		case float64(2), uint32(2), int32(2), float64(6), uint32(6), int32(6):
			return "enable", id
		default:
			return "manual", ""
		}
	}
	return "install", upstream
}

// Setup only performs the explicit action the user just chose. Re-check
// before acting so a stale Enable button cannot trigger an installation.
func Setup(ctx context.Context, action string) string {
	if !Desktop() {
		return "ready"
	}
	conn, err := dbus.SessionBus()
	if err != nil {
		return "manual"
	}
	return (shell{conn.BusObject(), conn.Object(service, path)}).setup(ctx, action)
}

func (s shell) setup(ctx context.Context, action string) string {
	state, id := s.inspect(ctx)
	if action != state || (action != "install" && action != "enable") {
		return state
	}
	ctx, cancel := context.WithTimeout(ctx, 2*time.Minute)
	defer cancel()
	if action == "install" {
		var result string
		err := s.extensions.CallWithContext(ctx, service+".InstallRemoteExtension", 0, id).Store(&result)
		if err != nil {
			// GNOME Shell delegates extraction to unzip on minimal systems.
			if _, missing := exec.LookPath("unzip"); missing != nil {
				return "unzip"
			}
			return "manual"
		}
		if result == "cancelled" {
			return "install"
		}
		if result != "successful" {
			return "manual"
		}
	} else {
		var enabled bool
		if err := s.extensions.CallWithContext(ctx, service+".EnableExtension", 0, id).Store(&enabled); err != nil || !enabled {
			return "manual"
		}
	}
	// GNOME may register the host after the call has returned.
	for range 10 {
		select {
		case <-ctx.Done():
			return "manual"
		case <-time.After(250 * time.Millisecond):
		}
		var owned bool
		if err := s.bus.CallWithContext(ctx, "org.freedesktop.DBus.NameHasOwner", 0, watcher).Store(&owned); err != nil {
			return "manual"
		}
		if owned {
			return "ready"
		}
	}
	return "manual"
}
