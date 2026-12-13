package app

import (
	"net"
	"sync"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

func newCompassApp(t *testing.T) *App {
	t.Helper()
	t.Setenv("WBC_HOME", t.TempDir())
	store, err := settings.Open()
	if err != nil {
		t.Fatalf("settings: %v", err)
	}
	a := New("test", store)
	t.Cleanup(func() {
		a.compassMu.Lock()
		defer a.compassMu.Unlock()
		if a.compassSrv != nil {
			_ = a.compassSrv.Close()
			a.compassSrv = nil
		}
	})
	return a
}

func setCompass(t *testing.T, a *App, paid bool, serve bool, guid string) {
	t.Helper()
	tier := "free"
	if paid {
		tier = "paid"
	}
	a.mu.Lock()
	a.compass = compass.State{Status: "ok", Tier: tier}
	a.mu.Unlock()
	if _, err := a.Store.Update(func(s *settings.Settings) {
		s.ServeCompass = serve
		s.CompassGuid = guid
	}); err != nil {
		t.Fatalf("store: %v", err)
	}
}

func portOpen(t *testing.T, port int) bool {
	t.Helper()
	conn, err := net.DialTimeout("tcp", net.JoinHostPort("127.0.0.1", itoa(port)), 200*time.Millisecond)
	if err != nil {
		return false
	}
	_ = conn.Close()
	return true
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var b [6]byte
	i := len(b)
	for n > 0 {
		i--
		b[i] = byte('0' + n%10)
		n /= 10
	}
	return string(b[i:])
}

// A new device id has to replace the forwarder: the running one captured the
// old id at start and would keep spending that account.
func TestCompassServeFollowsDeviceID(t *testing.T) {
	a := newCompassApp(t)
	setCompass(t, a, true, true, "device-a")
	a.SyncCompassServe()
	if a.compassSrv == nil {
		t.Fatal("expected the forwarder to start")
	}
	first := a.compassSrv.Port()

	setCompass(t, a, true, true, "device-b")
	a.SyncCompassServe()
	if a.compassGUID != "device-b" {
		t.Fatalf("serving device = %q, want device-b", a.compassGUID)
	}
	if a.compassSrv == nil {
		t.Fatal("expected a forwarder after the device change")
	}
	if port := a.compassSrv.Port(); port == first {
		// The OS may hand out the same port again; what matters is that the
		// old listener is gone and the identity moved.
		t.Logf("port %d was reused for the new device", port)
	}
	if portOpen(t, first) && a.compassSrv.Port() != first {
		t.Errorf("old forwarder still listening on %d", first)
	}
}

// Two callers at once (a settings change and a usage refresh) must not start
// two listeners, with the second overwriting and leaking the first.
func TestCompassServeConcurrentCallsStartOneForwarder(t *testing.T) {
	a := newCompassApp(t)
	setCompass(t, a, true, true, "device-a")

	var wg sync.WaitGroup
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			a.SyncCompassServe()
		}()
	}
	wg.Wait()

	if a.compassSrv == nil {
		t.Fatal("expected a forwarder")
	}
	port := a.compassSrv.Port()
	a.SyncCompassServe()
	if a.compassSrv.Port() != port {
		t.Fatalf("second sync restarted the forwarder: %d -> %d", port, a.compassSrv.Port())
	}
	if !portOpen(t, port) {
		t.Fatalf("forwarder on %d is not listening", port)
	}
}

// Free plans, a spent plan and network access all have to stop it.
func TestCompassServeStops(t *testing.T) {
	for _, tc := range []struct {
		name  string
		paid  bool
		serve bool
	}{
		{"switch off", true, false},
		{"free plan", false, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			a := newCompassApp(t)
			setCompass(t, a, true, true, "device-a")
			a.SyncCompassServe()
			if a.compassSrv == nil {
				t.Fatal("expected a forwarder first")
			}
			setCompass(t, a, tc.paid, tc.serve, "device-a")
			a.SyncCompassServe()
			if a.compassSrv != nil {
				t.Fatal("forwarder should be stopped")
			}
			if a.compassGUID != "" {
				t.Fatalf("identity = %q, want empty", a.compassGUID)
			}
		})
	}
}

// Network access turns Compass off, because the device id it forwards is the
// plan and the client key is not internet-grade.
func TestCompassServeNeedsLoopbackOnly(t *testing.T) {
	a := newCompassApp(t)
	setCompass(t, a, true, true, "device-a")
	a.SyncCompassServe()
	if a.compassSrv == nil {
		t.Fatal("expected a forwarder")
	}
	if _, err := a.Store.Update(func(s *settings.Settings) { s.Network = true }); err != nil {
		t.Fatalf("store: %v", err)
	}
	a.SyncCompassServe()
	if a.compassSrv != nil {
		t.Fatal("forwarder must not run while network access is on")
	}
}
