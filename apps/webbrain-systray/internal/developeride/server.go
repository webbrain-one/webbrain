package developeride

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/osutil"
)

var (
	errStart   = errors.New("Could not start Pi Web")
	errExit    = errors.New("Pi Web stopped unexpectedly")
	errBrowser = errors.New("Could not open the browser")
)

// Stdin is a private liveness pipe, never a terminal. An EOF also covers
// Companion crashing. Pi Web forwards SIGTERM and tracks Next over IPC.
// Keep the absolute CLI file and all arguments outside the fixed JS source.
const launch = `
process.stdin.once("end", () => process.kill(process.pid, "SIGTERM"));
process.stdin.resume();
require(process.argv[1]);
`

// Keep the desktop user's shell tools, without forwarding
// Companion secrets, Node preloads or settings that broaden browser access.
func serverEnv(node string) []string {
	var env []string
	for _, key := range []string{
		"HOME", "USER", "USERPROFILE", "LOGNAME", "USERNAME", "SHELL", "LANG", "LC_ALL", "LC_CTYPE", "TZ",
		"TEMP", "TMP", "TMPDIR", "APPDATA", "LOCALAPPDATA", "SystemRoot", "WINDIR", "COMSPEC", "PATHEXT",
		"ProgramFiles", "ProgramFiles(x86)", "ProgramData", "HOMEDRIVE", "HOMEPATH", "SYSTEMDRIVE",
		"XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "XDG_RUNTIME_DIR", "DISPLAY", "WAYLAND_DISPLAY",
		"SSH_AUTH_SOCK", "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "PI_WEB_PASSWORD",
	} {
		if v, ok := os.LookupEnv(key); ok {
			env = append(env, key+"="+v)
		}
	}
	dirs := []string{filepath.Dir(node)}
	for _, dir := range filepath.SplitList(os.Getenv("PATH")) {
		if filepath.IsAbs(dir) {
			dirs = append(dirs, dir)
		}
	}
	return append(env, "PATH="+strings.Join(dirs, string(os.PathListSeparator)),
		"PI_WEB_SKIP_VERSION_CHECK=1", "NEXT_TELEMETRY_DISABLED=1", "PI_WEB_NO_OPEN=1")
}

// Observe only the pinned launcher's readiness marker, without retaining
// or logging process output, which may include private project information.
type readyOutput struct {
	ready chan struct{}
	tail  []byte
}

func (w *readyOutput) Write(p []byte) (int, error) {
	select {
	case <-w.ready:
		return len(p), nil
	default:
	}
	const marker = "Ready"
	data := append(w.tail, p...)
	if bytes.Contains(data, []byte(marker)) {
		close(w.ready)
		w.tail = nil
	} else {
		w.tail = append(w.tail[:0], data[max(0, len(data)-len(marker)+1):]...)
	}
	return len(p), nil
}

func serving(ctx context.Context, url string) bool {
	client := http.Client{Timeout: 2 * time.Second, Transport: &http.Transport{DisableKeepAlives: true},
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url+"/api/web-auth", nil)
	if err != nil {
		return false
	}
	resp, err := client.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	var state struct {
		Enabled       *bool `json:"enabled"`
		Authenticated *bool `json:"authenticated"`
	}
	return resp.StatusCode == http.StatusOK && json.NewDecoder(io.LimitReader(resp.Body, 2048)).Decode(&state) == nil &&
		state.Enabled != nil && state.Authenticated != nil && (*state.Enabled || *state.Authenticated)
}

func (m *Manager) runServer(ctx context.Context, root string, reopen <-chan struct{}, started func() error) error {
	node, entry, err := runtimePaths(ctx, root)
	if err != nil {
		return err
	}
	// Keep sessions and Pi configuration in a dedicated, version-independent
	// profile. Never write to or inherit the user's personal Pi directory.
	var models catalog
	if err := models.sync(ctx, m); err != nil {
		return err
	}
	// Generate the destination locally. Never open a URL supplied by a process
	// or another server already listening at the upstream default port.
	listener, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		return errStart
	}
	hostPort := listener.Addr().String()
	_, port, _ := net.SplitHostPort(hostPort)
	url := "http://" + hostPort
	force, kill := context.WithCancel(context.Background())
	defer kill()
	cmd := osutil.CommandContext(force, node, "-e", launch, entry, "--hostname", "127.0.0.1", "--port", port, "--no-open")
	cmd.Dir = filepath.Dir(entry)
	cmd.Env = append(serverEnv(node), "PI_CODING_AGENT_DIR="+m.profile)
	out := &readyOutput{ready: make(chan struct{})}
	cmd.Stdout = out
	pipe, err := cmd.StdinPipe()
	listener.Close()
	if err != nil {
		return errStart
	}
	defer pipe.Close()
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if err := cmd.Start(); err != nil {
		return errStart
	}
	exited := make(chan struct{})
	go func() { _ = cmd.Wait(); close(exited) }()
	defer func() {
		_ = pipe.Close()
		select {
		case <-exited:
		case <-time.After(6 * time.Second):
			kill() // force only our process group/tree if graceful stop stalls
			<-exited
		}
	}()
	startup, cancel := context.WithTimeout(ctx, 60*time.Second)
	defer cancel()
	select {
	case <-startup.Done():
		return errStart
	case <-exited:
		return errStart
	case <-out.ready:
	}
	for !serving(startup, url) {
		select {
		case <-startup.Done():
			return errStart
		case <-exited:
			return errStart
		case <-time.After(150 * time.Millisecond):
		}
	}
	cancel()
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if err := m.browser(url); err != nil {
		return errBrowser
	}
	if err := started(); err != nil {
		return err
	}
	refresh := time.NewTicker(10 * time.Second)
	defer refresh.Stop()
	var syncErr, openErr error
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-exited:
			return errExit
		case <-refresh.C:
			syncErr = models.sync(ctx, m)
		case <-reopen:
			// A failed refresh or browser handoff must not interrupt active work.
			syncErr = models.sync(ctx, m)
			openErr = nil
			if !serving(ctx, url) || ctx.Err() != nil || m.browser(url) != nil {
				openErr = errBrowser
			}
		}
		message := ""
		if openErr != nil {
			message = openErr.Error()
		} else if syncErr != nil {
			message = syncErr.Error()
		}
		m.mu.Lock()
		changed := ctx.Err() == nil && m.state.Error != message
		if changed {
			m.state.Error = message
		}
		m.mu.Unlock()
		if changed {
			m.changed()
		}
	}
}
