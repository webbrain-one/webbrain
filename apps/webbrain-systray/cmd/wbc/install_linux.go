//go:build linux

package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/instance"
)

const serviceMarker = "# Managed by WebBrain Companion CLI"

func notifyReady() error {
	socket := os.Getenv("NOTIFY_SOCKET")
	if socket == "" {
		return nil
	}
	conn, err := net.DialUnix("unixgram", nil, &net.UnixAddr{Name: socket, Net: "unixgram"})
	if err != nil {
		return err
	}
	defer conn.Close()
	if err := conn.SetWriteDeadline(time.Now().Add(2 * time.Second)); err != nil {
		return err
	}
	_, err = conn.Write([]byte("READY=1"))
	return err
}

func unitQuote(s string) (string, error) {
	if strings.ContainsAny(s, "\n\r\x00") {
		return "", errors.New("paths must not contain newlines")
	}
	// systemd expands percent specifiers even inside quoted arguments.
	return strconv.Quote(strings.ReplaceAll(s, "%", "%%")), nil
}

func installService(ctx context.Context, in io.Reader, out io.Writer) error {
	home, err := os.UserHomeDir()
	if err != nil || !filepath.IsAbs(home) {
		return errors.New("could not determine your home directory")
	}
	exe, err := os.Executable()
	if err != nil {
		return fmt.Errorf("find executable: %w", err)
	}
	return installSystemd(ctx, home, exe, os.Getenv, in, out, runInstallCommand)
}

type installRunner func(context.Context, io.Reader, io.Writer, string, ...string) error

func runInstallCommand(ctx context.Context, in io.Reader, out io.Writer, name string, args ...string) error {
	cmd := exec.CommandContext(ctx, name, args...)
	cmd.Stdin, cmd.Stdout, cmd.Stderr = in, out, out
	return cmd.Run()
}

func serviceUnit(home, bin string, env func(string) string) (string, error) {
	quotedBin, err := unitQuote(bin)
	if err != nil {
		return "", err
	}
	unit := fmt.Sprintf(`[Unit]
Description=WebBrain Companion CLI
After=network.target

[Service]
Type=notify
TimeoutStartSec=30
ExecStart=%s serve
Restart=on-failure
RestartSec=5
`, quotedBin)
	for _, key := range []string{"WBC_HOME", "XDG_CONFIG_HOME", "XDG_DATA_HOME"} {
		value := env(key)
		if key == "XDG_CONFIG_HOME" && value == "" {
			value = filepath.Join(home, ".config")
		}
		if key == "XDG_DATA_HOME" && value == "" {
			value = filepath.Join(home, ".local", "share")
		}
		if value != "" && !filepath.IsAbs(value) {
			return "", fmt.Errorf("%s must be an absolute path", key)
		}
		value, err = unitQuote(key + "=" + value)
		if err != nil {
			return "", err
		}
		unit += "Environment=" + value + "\n"
	}
	unit += "\n[Install]\nWantedBy=default.target\n"
	return unit, nil
}

// Keep the original inode alongside the staged replacement until the new
// service is ready. An absent target must still be absent at publication.
type installFile struct {
	path, dir string
	original  os.FileInfo
}

func stageFile(path string, content io.Reader, mode os.FileMode) (*installFile, error) {
	info, err := os.Lstat(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	if info != nil && !info.Mode().IsRegular() {
		return nil, fmt.Errorf("refusing to replace %s", path)
	}
	dir, err := os.MkdirTemp(filepath.Dir(path), ".wbc-install-")
	if err != nil {
		return nil, err
	}
	f := &installFile{path, dir, info}
	tmp, err := os.OpenFile(filepath.Join(dir, "new"), os.O_CREATE|os.O_EXCL|os.O_WRONLY, mode)
	if err == nil {
		_, err = io.Copy(tmp, content)
		err = errors.Join(err, tmp.Close())
	}
	if err == nil && info != nil {
		err = os.Link(path, filepath.Join(dir, "old"))
	}
	if err != nil {
		os.RemoveAll(dir)
		return nil, err
	}
	return f, nil
}

func (f *installFile) publish() error {
	next := filepath.Join(f.dir, "new")
	if f.original == nil {
		return os.Link(next, f.path)
	}
	if now, err := os.Lstat(f.path); err != nil || !os.SameFile(f.original, now) {
		return fmt.Errorf("%s changed during installation", f.path)
	}
	return os.Rename(next, f.path)
}

func (f *installFile) restore() error {
	var err error
	if f.original == nil {
		err = os.Remove(f.path)
	} else {
		err = os.Rename(filepath.Join(f.dir, "old"), f.path)
	}
	if err != nil {
		dir := f.dir
		f.dir = "" // Leave the recovery files in place.
		return fmt.Errorf("restore %s (see %s): %w", f.path, dir, err)
	}
	return nil
}

func (f *installFile) cleanup() {
	if f.dir != "" {
		os.RemoveAll(f.dir)
	}
}

func binaryMarker(path string) (string, error) {
	file, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer file.Close()
	h := sha256.New()
	if _, err = io.Copy(h, file); err != nil {
		return "", err
	}
	return fmt.Sprintf("# wbc sha256=%x\n", h.Sum(nil)), nil
}

// The running user manager may have started with a different XDG_CONFIG_HOME
// than this shell. UnitPath is space-separated, so match whole candidate paths
// (including spaces) instead of splitting it into words.
func userUnitDir(home, config, unitPath string) (string, error) {
	paths := strings.TrimSpace(unitPath)
	// systemd puts its per-user persistent control directory first. Its
	// sibling is usable only if the manager also searches it for units.
	roots := []string{filepath.Join(home, ".config"), config}
	if root, _, ok := strings.Cut(paths, "/systemd/user.control "); ok {
		roots = append([]string{root}, roots...)
	}
	for _, root := range roots {
		dir := filepath.Join(root, "systemd", "user")
		if filepath.IsAbs(root) && strings.Contains(" "+paths+" ", " "+dir+" ") {
			return dir, nil
		}
	}
	return "", errors.New("no user configuration directory found in the systemd manager's UnitPath")
}

func installSystemd(ctx context.Context, home, exe string, env func(string) string, in io.Reader, out io.Writer, run installRunner) error {
	bin := filepath.Join(home, ".local", "bin", "wbc")
	unit, err := serviceUnit(home, bin, env)
	if err != nil {
		return err
	}
	var paths bytes.Buffer
	if err := run(ctx, in, &paths, "systemctl", "--user", "show", "--property=UnitPath", "--value"); err != nil {
		return fmt.Errorf("cannot read the systemd user manager's UnitPath: %w", err)
	}
	dir, err := userUnitDir(home, env("XDG_CONFIG_HOME"), paths.String())
	if err != nil {
		return err
	}
	unitPath := filepath.Join(dir, "wbc.service")
	if err := os.MkdirAll(filepath.Dir(bin), 0o755); err != nil {
		return err
	}
	lock, err := instance.TryAcquire(bin + ".install.lock")
	if err != nil {
		return fmt.Errorf("lock installer: %w", err)
	}
	defer lock.Close()
	src, err := os.Open(exe)
	if err != nil {
		return err
	}
	defer src.Close()
	binary, err := stageFile(bin, src, 0o755)
	if err != nil {
		return err
	}
	defer binary.cleanup()
	marker, err := binaryMarker(filepath.Join(binary.dir, "new"))
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(unitPath), 0o700); err != nil {
		return err
	}
	service, err := stageFile(unitPath, strings.NewReader(serviceMarker+"\n"+marker+unit), 0o600)
	if err != nil {
		return err
	}
	defer service.cleanup()
	var old []byte
	if service.original != nil {
		old, err = os.ReadFile(filepath.Join(service.dir, "old"))
		if err != nil {
			return err
		}
		if !bytes.HasPrefix(old, []byte(serviceMarker+"\n")) {
			return fmt.Errorf("%s already exists and is not managed by wbc", unitPath)
		}
	}
	if binary.original != nil {
		info, err := src.Stat()
		if err != nil {
			return err
		}
		marker, err := binaryMarker(filepath.Join(binary.dir, "old"))
		if err != nil {
			return err
		}
		if !os.SameFile(info, binary.original) && !bytes.HasPrefix(old, []byte(serviceMarker+"\n"+marker)) {
			return fmt.Errorf("refusing to overwrite %s: move the existing executable aside first", bin)
		}
	}

	if err := activateService(ctx, binary, service, in, out, run); err != nil {
		return fmt.Errorf("service setup failed: %w", err)
	}
	fmt.Fprintln(out, "WebBrain Companion service is running.")
	uid := strconv.Itoa(os.Getuid())
	var linger bytes.Buffer
	if err := run(ctx, in, &linger, "loginctl", "show-user", uid, "-p", "Linger", "--value"); err != nil || strings.TrimSpace(linger.String()) != "yes" {
		if err := run(ctx, in, out, "loginctl", "enable-linger", uid); err != nil {
			return errors.New("the service is running, but could not enable startup after logout and reboot. Run sudo loginctl enable-linger \"$USER\"")
		}
	}
	fmt.Fprintln(out, "The service will start at boot and keep running after logout.")
	fmt.Fprintln(out, "Manage it with systemctl --user status wbc.service or systemctl --user stop wbc.service.")
	fmt.Fprintln(out, "Sign in with ~/.local/bin/wbc login.")
	return nil
}

func activateService(ctx context.Context, binary, service *installFile, in io.Reader, out io.Writer, run installRunner) (err error) {
	var state bytes.Buffer
	if err := run(ctx, in, &state, "systemctl", "--user", "show", "-p", "LoadState,FragmentPath,ActiveState,UnitFileState", "wbc.service"); err != nil && !strings.Contains(state.String(), "LoadState=not-found\n") {
		return fmt.Errorf("inspect wbc.service: %w", err)
	}
	props := make(map[string]string)
	for _, line := range strings.Split(state.String(), "\n") {
		key, value, _ := strings.Cut(line, "=")
		props[key] = value
	}
	if path := props["FragmentPath"]; path != "" && (path != service.path || service.original == nil) {
		return fmt.Errorf("another wbc.service is loaded from %s", path)
	}
	active := props["ActiveState"] == "active" || props["ActiveState"] == "activating"
	enabled := props["UnitFileState"] == "enabled"
	if err := binary.publish(); err != nil {
		return err
	}
	if err := service.publish(); err != nil {
		return errors.Join(err, binary.restore())
	}
	ctl := func(ctx context.Context, args ...string) error {
		if err := run(ctx, in, out, "systemctl", append([]string{"--user"}, args...)...); err != nil {
			return fmt.Errorf("systemctl --user %s: %w", strings.Join(args, " "), err)
		}
		return nil
	}
	var restarted, enabling, ready bool
	defer func() {
		if ready {
			return
		}
		// The caller may have pressed Ctrl+C during startup.
		recoverCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), time.Minute)
		defer cancel()
		if enabling {
			err = errors.Join(err, ctl(recoverCtx, "disable", "wbc.service"))
		}
		if restarted {
			err = errors.Join(err, ctl(recoverCtx, "stop", "wbc.service"))
		}
		err = errors.Join(err, service.restore(), binary.restore(), ctl(recoverCtx, "daemon-reload"))
		if restarted && active {
			err = errors.Join(err, ctl(recoverCtx, "start", "wbc.service"))
		}
	}()
	if err := ctl(ctx, "daemon-reload"); err != nil {
		return err
	}
	restarted = true
	if err := ctl(ctx, "restart", "wbc.service"); err != nil {
		return err
	}
	if err := ctl(ctx, "is-active", "--quiet", "wbc.service"); err != nil {
		return err
	}
	if !enabled {
		enabling = true
		if err := ctl(ctx, "enable", "wbc.service"); err != nil {
			return err
		}
	}
	ready = true
	return nil
}
