// Package hermes discovers local agents and lets the installed Hermes CLI
// launch its own authenticated Webapp. Companion never reads agent credentials.
package hermes

import (
	"bytes"
	"context"
	"errors"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"time"
	"unicode"

	"github.com/esokullu/webbrain-systray/internal/osutil"
)

type Agent struct {
	ID, Name       string
	GatewayRunning bool
}

type Installation struct {
	binary os.FileInfo
	Path   string
	Webapp bool
	Agents []Agent
}

var (
	profileID      = regexp.MustCompile(`^[a-z0-9][a-z0-9_-]{0,63}$`)
	profileCommand = regexp.MustCompile(`(?m)^[ \t]+profile[ \t]+`)
	webappCommand  = regexp.MustCompile(`(?m)^[ \t]+webapp[ \t]+`)
	// "profile list" in 0.15 and 1.1 uses a 2-character selection marker,
	// a variable-width label and a padded 28-character model column.
	// Match from the gateway column so a label can contain spaces.
	row     = regexp.MustCompile(`^ [ ◆](.{15,}) .{28} (running|stopped)[ \t]+`)
	labelID = regexp.MustCompile(`^(.+) \(([^()]+)\)$`)
)

func parseProfiles(out []byte) []Agent {
	var agents []Agent
	seen := make(map[string]bool)
	for _, line := range strings.Split(string(out), "\n") {
		match := row.FindStringSubmatch(line)
		if match == nil {
			continue
		}
		name := strings.TrimSpace(match[1])
		id := name
		if parts := labelID.FindStringSubmatch(name); parts != nil {
			name, id = strings.TrimSpace(parts[1]), parts[2]
		}
		if !profileID.MatchString(id) || seen[id] || name == "" || strings.IndexFunc(name, unicode.IsControl) >= 0 {
			continue
		}
		seen[id] = true
		agents = append(agents, Agent{ID: id, Name: name, GatewayRunning: match[2] == "running"})
	}
	return agents
}

// LaunchServices does not normally put ~/.local/bin or Homebrew on PATH.
func extraDirs() []string {
	var paths []string
	if home, err := os.UserHomeDir(); err == nil {
		paths = append(paths, filepath.Join(home, ".local", "bin"))
	}
	if runtime.GOOS == "darwin" {
		paths = append(paths, "/opt/homebrew/bin", "/usr/local/bin")
	}
	return paths
}

func findCLI() string {
	if path, err := exec.LookPath("hermes"); err == nil && filepath.IsAbs(path) {
		return path
	}
	for _, dir := range extraDirs() {
		if path, err := exec.LookPath(filepath.Join(dir, "hermes")); err == nil && filepath.IsAbs(path) {
			return path
		}
	}
	return ""
}

func run(ctx context.Context, path string, args ...string) ([]byte, error) {
	cmd := osutil.CommandContext(ctx, path, args...)
	if home, err := os.UserHomeDir(); err == nil {
		cmd.Dir = home
	}
	cmd.Env = append(cmd.Environ(), "NO_COLOR=1", "PYTHONIOENCODING=utf-8")
	if runtime.GOOS == "darwin" {
		// Hermes can need Node on the first Webapp launch from Finder.
		dirs := append(filepath.SplitList(os.Getenv("PATH")), extraDirs()...)
		cmd.Env = append(cmd.Env, "PATH="+strings.Join(dirs, ":"))
	}
	cmd.Stderr = io.Discard
	return cmd.Output()
}

// Discover returns an empty installation if Hermes is not installed. Do not
// run an unknown subcommand on older CLIs that can treat it as a prompt.
func Discover(ctx context.Context) (Installation, error) {
	return Installation{}.Refresh(ctx)
}

// Refresh reuses a successful capability check until the executable changes.
func (prior Installation) Refresh(ctx context.Context) (Installation, error) {
	cli := Installation{Path: findCLI()}
	if cli.Path == "" {
		return cli, nil
	}
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	cli.binary, _ = os.Stat(cli.Path)
	if prior.binary != nil && cli.binary != nil && prior.Path == cli.Path && os.SameFile(prior.binary, cli.binary) && prior.binary.ModTime() == cli.binary.ModTime() && prior.binary.Size() == cli.binary.Size() {
		cli.Webapp = prior.Webapp
	} else {
		help, err := run(ctx, cli.Path, "--help")
		if err != nil || !profileCommand.Match(help) {
			return Installation{Path: cli.Path}, errors.New("Hermes CLI unavailable")
		}
		cli.Webapp = webappCommand.Match(help)
	}
	list, err := run(ctx, cli.Path, "profile", "list")
	if err != nil {
		return cli, err
	}
	cli.Agents = parseProfiles(list)
	if len(cli.Agents) == 0 && !bytes.Contains(list, []byte("No profiles found.")) {
		return cli, errors.New("unrecognized Hermes profile list")
	}
	return cli, nil
}

// Open delegates profile selection, gateway startup and the one-use login
// link to Hermes. Never log the output or pass a URL from stdout to a shell.
func (cli Installation) Open(ctx context.Context, id string) error {
	if !cli.Webapp || !filepath.IsAbs(cli.Path) || !profileID.MatchString(id) {
		return errors.New("Hermes Webapp unavailable")
	}
	ctx, cancel := context.WithTimeout(ctx, 5*time.Minute) // first launch builds the renderer
	defer cancel()
	out, err := run(ctx, cli.Path, "-p", id, "webapp")
	if err != nil {
		return err
	}
	// Hermes can exit successfully after printing a manual link if no
	// graphical browser was available.
	if bytes.Contains(out, []byte("Open this link in your browser")) ||
		bytes.Contains(out, []byte("Open the Webapp with this one-use link")) ||
		bytes.Contains(out, []byte("Open the Webapp and sign in with")) {
		return errors.New("Hermes could not launch the browser")
	}
	return nil
}

// ValidNewName restricts creation to a single canonical, non-default profile.
func ValidNewName(id string) bool {
	return profileID.MatchString(id) && id != "default"
}

func (cli Installation) Create(ctx context.Context, id string) error {
	if !cli.Webapp || !filepath.IsAbs(cli.Path) || !ValidNewName(id) {
		return errors.New("invalid Hermes profile")
	}
	ctx, cancel := context.WithTimeout(ctx, 90*time.Second)
	defer cancel()
	_, err := run(ctx, cli.Path, "profile", "create", id, "--no-alias")
	return err
}
