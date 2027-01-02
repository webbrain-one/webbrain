//go:build linux

package main

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func withManagerPath(root string, run installRunner) installRunner {
	return func(ctx context.Context, in io.Reader, out io.Writer, name string, args ...string) error {
		if name == "systemctl" && strings.Join(args, " ") == "--user show --property=UnitPath --value" {
			dir := filepath.Join(root, "systemd/user")
			_, err := io.WriteString(out, dir+".control /run/user/1000/systemd/user.control "+dir+" /etc/systemd/user\n")
			return err
		}
		return run(ctx, in, out, name, args...)
	}
}

func TestInstallSystemd(t *testing.T) {
	home := t.TempDir()
	source := filepath.Join(home, "source")
	if err := os.WriteFile(source, []byte("binary"), 0o755); err != nil {
		t.Fatal(err)
	}
	environment := map[string]string{"WBC_HOME": filepath.Join(home, "profile with spaces"), "XDG_CONFIG_HOME": filepath.Join(home, "shell config"), "XDG_DATA_HOME": filepath.Join(home, "shell data")}
	var calls []string
	runner := func(_ context.Context, _ io.Reader, _ io.Writer, name string, args ...string) error {
		calls = append(calls, name+" "+strings.Join(args, " "))
		return nil
	}
	var out bytes.Buffer
	invoke := func() error {
		return installSystemd(t.Context(), home, source, func(k string) string { return environment[k] }, strings.NewReader(""), &out, withManagerPath(filepath.Join(home, ".config"), runner))
	}
	if err := invoke(); err != nil {
		t.Fatal(err)
	}
	unitPath := filepath.Join(home, ".config/systemd/user/wbc.service")
	if _, err := os.Lstat(filepath.Join(environment["XDG_CONFIG_HOME"], "systemd/user/wbc.service")); !os.IsNotExist(err) {
		t.Fatal("unit installed in the shell-only configuration directory")
	}
	unit, err := os.ReadFile(unitPath)
	if err != nil {
		t.Fatal(err)
	}
	for key, value := range environment {
		if !strings.Contains(string(unit), "Environment=\""+key+"="+value+"\"") {
			t.Errorf("unit missing %s", key)
		}
	}
	for _, want := range []string{serviceMarker, "Type=notify", "ExecStart=", " serve", "WantedBy=default.target"} {
		if !strings.Contains(string(unit), want) {
			t.Errorf("unit missing %q", want)
		}
	}
	if got, err := os.ReadFile(filepath.Join(home, ".local/bin/wbc")); err != nil || string(got) != "binary" {
		t.Fatal("binary not installed")
	}
	if got := strings.Join(calls, "\n"); !strings.Contains(got, "systemctl --user restart wbc.service") || !strings.Contains(got, "loginctl enable-linger") {
		t.Fatal(got)
	}
	if err := invoke(); err != nil {
		t.Fatalf("repeat install: %v", err)
	}
	if err := os.WriteFile(unitPath, []byte("custom service"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := invoke(); err == nil {
		t.Fatal("replaced a custom unit")
	}
	if got, _ := os.ReadFile(unitPath); string(got) != "custom service" {
		t.Fatal("custom unit changed")
	}
}

func TestInstallReportsLingerFailure(t *testing.T) {
	home := t.TempDir()
	source := filepath.Join(home, "wbc-source")
	if err := os.WriteFile(source, []byte("binary"), 0o755); err != nil {
		t.Fatal(err)
	}
	runner := func(_ context.Context, _ io.Reader, _ io.Writer, name string, _ ...string) error {
		if name == "loginctl" {
			return errors.New("denied")
		}
		return nil
	}
	err := installSystemd(t.Context(), home, source, func(string) string { return "" }, strings.NewReader(""), io.Discard, withManagerPath(filepath.Join(home, ".config"), runner))
	if err == nil || !strings.Contains(err.Error(), "sudo loginctl enable-linger") {
		t.Fatalf("unexpected error %v", err)
	}
	if _, err := os.Stat(filepath.Join(home, ".config/systemd/user/wbc.service")); err != nil {
		t.Fatalf("linger failure removed the running service: %v", err)
	}
}

func TestUnitQuote(t *testing.T) {
	got, err := unitQuote("a %h \"b\"")
	if err != nil || got != "\"a %%h \\\"b\\\"\"" {
		t.Fatalf("got %q %v", got, err)
	}
	if _, err := unitQuote("a\nb"); err == nil {
		t.Fatal("accepted newline")
	}
}

func TestInstallRefusesUnmanagedFiles(t *testing.T) {
	for _, kind := range []string{"unrelated", "changed", "binary symlink", "unit symlink"} {
		t.Run(kind, func(t *testing.T) {
			home := t.TempDir()
			source := filepath.Join(home, "source")
			bin := filepath.Join(home, ".local/bin/wbc")
			unit := filepath.Join(home, ".config/systemd/user/wbc.service")
			writeFile(t, source, "new")
			install := func() error {
				return installSystemd(t.Context(), home, source, func(string) string { return "" }, nil, io.Discard,
					withManagerPath(filepath.Join(home, ".config"), func(context.Context, io.Reader, io.Writer, string, ...string) error { return nil }))
			}
			if kind == "changed" {
				if err := install(); err != nil {
					t.Fatal(err)
				}
			}
			if kind == "binary symlink" || kind == "unit symlink" {
				path := bin
				if kind == "unit symlink" {
					path = unit
				}
				if err := os.MkdirAll(filepath.Dir(path), 0700); err != nil {
					t.Fatal(err)
				}
				if err := os.Symlink(source, path); err != nil {
					t.Fatal(err)
				}
				if err := install(); err == nil {
					t.Fatal("replaced symlink")
				}
				if _, err := os.Readlink(path); err != nil {
					t.Fatal(err)
				}
				return
			}
			writeFile(t, bin, "mine")
			if err := install(); err == nil {
				t.Fatal("overwrote existing binary")
			}
			if got, err := os.ReadFile(bin); err != nil || string(got) != "mine" {
				t.Fatal("binary changed")
			}
		})
	}
}

func writeFile(t *testing.T, path, data string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(path), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(data), 0755); err != nil {
		t.Fatal(err)
	}
}

func TestInstallRollback(t *testing.T) {
	for _, tc := range []struct {
		step    string
		upgrade bool
	}{
		{"daemon-reload", false}, {"restart", false}, {"is-active", false}, {"enable", false},
		{"restart", true}, {"is-active", true},
	} {
		name := "fresh/"
		if tc.upgrade {
			name = "upgrade/"
		}
		t.Run(name+tc.step, func(t *testing.T) {
			home := t.TempDir()
			source := filepath.Join(home, "source")
			bin := filepath.Join(home, ".local/bin/wbc")
			unit := filepath.Join(home, ".config/systemd/user/wbc.service")
			var calls []string
			var out bytes.Buffer
			failing := false
			invoke := func() error {
				return installSystemd(t.Context(), home, source, func(string) string { return "" }, nil, &out,
					withManagerPath(filepath.Join(home, ".config"), func(_ context.Context, _ io.Reader, w io.Writer, name string, args ...string) error {
						if name == "loginctl" {
							calls = append(calls, name)
							return nil
						}
						step := args[1]
						calls = append(calls, step)
						if step == "show" && tc.upgrade && failing {
							io.WriteString(w, "ActiveState=active\nUnitFileState=enabled\nFragmentPath="+unit+"\n")
						}
						if failing && step == tc.step {
							failing = false
							return errors.New("failed")
						}
						return nil
					}))
			}
			var old []byte
			if tc.upgrade {
				writeFile(t, source, "previous")
				if err := invoke(); err != nil {
					t.Fatal(err)
				}
				var err error
				old, err = os.ReadFile(unit)
				if err != nil {
					t.Fatal(err)
				}
			}
			writeFile(t, source, "new")
			calls = nil
			out.Reset()
			failing = true
			if err := invoke(); err == nil || !strings.Contains(err.Error(), tc.step) {
				t.Fatalf("expected failure at %s, got %v", tc.step, err)
			}
			trace := strings.Join(calls, " ")
			if strings.Contains(out.String(), "service is running") || strings.Contains(trace, "loginctl") {
				t.Fatal(trace)
			}
			if tc.upgrade {
				if got, err := os.ReadFile(bin); err != nil || string(got) != "previous" {
					t.Fatal("old binary lost")
				}
				if got, err := os.ReadFile(unit); err != nil || !bytes.Equal(got, old) {
					t.Fatal("old service lost")
				}
				if !strings.HasSuffix(trace, "stop daemon-reload start") || strings.Contains(trace, "disable") {
					t.Fatal(trace)
				}
			} else {
				for _, path := range []string{bin, unit} {
					if _, err := os.Lstat(path); !os.IsNotExist(err) {
						t.Fatalf("%s left behind", path)
					}
				}
				if tc.step == "enable" && !strings.Contains(trace, "disable stop daemon-reload") {
					t.Fatal(trace)
				}
			}
		})
	}
}

func TestNotifyReady(t *testing.T) {
	t.Setenv("NOTIFY_SOCKET", "")
	if err := notifyReady(); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(t.TempDir(), "notify")
	conn, err := net.ListenUnixgram("unixgram", &net.UnixAddr{Name: path, Net: "unixgram"})
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	t.Setenv("NOTIFY_SOCKET", path)
	if err := notifyReady(); err != nil {
		t.Fatal(err)
	}
	if err := conn.SetReadDeadline(time.Now().Add(time.Second)); err != nil {
		t.Fatal(err)
	}
	b := make([]byte, 32)
	if n, err := conn.Read(b); err != nil || string(b[:n]) != "READY=1" {
		t.Fatalf("notification %q: %v", b[:n], err)
	}
}

func TestUserUnitDir(t *testing.T) {
	const home = "/home/cli user"
	const def = home + "/.config/systemd/user"
	const manager = "/custom/persistent config/systemd/user"
	for _, tc := range []struct{ paths, want string }{
		{def + ".control " + def + " /etc/systemd/user", def},
		{manager + ".control /run/user/1000/systemd/user.control " + manager + " /etc/systemd/user", manager},
		{"/shell/systemd/user /etc/systemd/user", "/shell/systemd/user"},
		{def + ".control /run/user/1000/systemd/user /etc/systemd/user", ""},
		{"/other/shell/systemd/user /shell/systemd/user.control", ""},
		{"", ""},
	} {
		got, err := userUnitDir(home, "/shell", tc.paths)
		if got != tc.want || (err != nil) != (tc.want == "") {
			t.Errorf("UnitPath %q: got %q, %v; want %q", tc.paths, got, err, tc.want)
		}
	}
}
