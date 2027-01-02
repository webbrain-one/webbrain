package hermes

import (
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"testing"
)

func TestParseProfiles(t *testing.T) {
	// Literal rows from the CLI format. The marker is independent of the
	// gateway, and a custom display name can exceed the column width.
	list := `
 Profile          Model                        Gateway      Alias        Distribution
 ───────────────    ───────────────────────────    ───────────    ───────────    ────────────────────
 ◆default         —                            stopped      —            —
  personal        —                            running      —            —
  Pazar Araştırması ✨ (research-2) model with spaces            running      r            custom
  personal        —                            stopped      —            —
  --danger        —                            running      —            —
  example (../work) —                            running      —            —
  unfinished      —                            delete incomplete

Warning: two profiles share credentials.
`
	want := []Agent{
		{ID: "default", Name: "default"},
		{ID: "personal", Name: "personal", GatewayRunning: true},
		{ID: "research-2", Name: "Pazar Araştırması ✨", GatewayRunning: true},
	}
	if got := parseProfiles([]byte(list)); !slices.Equal(got, want) {
		t.Fatalf("got %+v, want %+v", got, want)
	}
}

// Simulate a desktop launch with no shell PATH and a CLI in ~/.local/bin.
func localCLI(t *testing.T) string {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("fixture uses /bin/sh")
	}
	home := t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("PATH", "/usr/bin:/bin")
	bin := filepath.Join(home, ".local", "bin")
	if err := os.MkdirAll(bin, 0o700); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(bin, "hermes")
	const script = `#!/bin/sh
set -eu
test "$NO_COLOR" = 1
case "$1" in
  --help)
    echo help >> "$HOME/probes"
    echo '    profile             Manage profiles'
    if [ -z "$LEGACY" ]; then echo '    webapp              Open Webapp'; fi ;;
  profile)
    if [ "$2" = create ]; then printf '%s\n' "$@" > "$HOME/create"; exit 0; fi
    test "$2" = list
    echo ' ◆default         —                            stopped      —            —'
    echo '  personal        —                            running      —            —' ;;
  -p)
    printf '%s\n' "$@" > "$HOME/args"
    if [ "$2" = manual ]; then echo 'Open this link in your browser within 60 seconds: PRIVATE'; fi ;;
  *) exit 1 ;;
esac
`
	if err := os.WriteFile(path, []byte(script), 0o700); err != nil {
		t.Fatal(err)
	}
	t.Setenv("LEGACY", "")
	return path
}

func TestDiscoverAndOpen(t *testing.T) {
	path := localCLI(t)
	cli, err := Discover(t.Context())
	if err != nil || cli.Path != path || !cli.Webapp || len(cli.Agents) != 2 {
		t.Fatalf("discovery %+v, %v", cli, err)
	}
	if err := cli.Open(t.Context(), cli.Agents[1].ID); err != nil {
		t.Fatal(err)
	}
	args, err := os.ReadFile(filepath.Join(os.Getenv("HOME"), "args"))
	if err != nil || string(args) != "-p\npersonal\nwebapp\n" {
		t.Fatalf("launch args %q, %v", args, err)
	}
	if err := cli.Open(t.Context(), "manual"); err == nil || strings.Contains(err.Error(), "PRIVATE") {
		t.Fatalf("manual login must fail without exposing the link, got %v", err)
	}
}

func TestNoLaunchOnLegacyOrInvalidProfile(t *testing.T) {
	localCLI(t)
	t.Setenv("LEGACY", "1")
	cli, err := Discover(t.Context())
	if err != nil || cli.Webapp || len(cli.Agents) != 2 {
		t.Fatalf("legacy discovery %+v, %v", cli, err)
	}
	if err := cli.Open(t.Context(), "default"); err == nil {
		t.Fatal("attempted to launch on a CLI without Webapp")
	}
	cli.Webapp = true
	for _, id := range []string{"", "--update", "../home", "a;b", "my bot", "x\n", strings.Repeat("a", 65)} {
		if err := cli.Open(t.Context(), id); err == nil {
			t.Fatalf("accepted profile %q", id)
		}
	}
	if _, err := os.Stat(filepath.Join(os.Getenv("HOME"), "args")); !os.IsNotExist(err) {
		t.Fatalf("unexpected launch, stat error %v", err)
	}
}

func TestCreateAndRefresh(t *testing.T) {
	path := localCLI(t)
	cli, err := Discover(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"default", "--clone", "../root", "name;echo", ""} {
		if cli.Create(t.Context(), name) == nil {
			t.Fatalf("accepted invalid name %q", name)
		}
	}
	if err := cli.Create(t.Context(), "denemeci"); err != nil {
		t.Fatal(err)
	}
	args, err := os.ReadFile(filepath.Join(os.Getenv("HOME"), "create"))
	if err != nil || string(args) != "profile\ncreate\ndenemeci\n--no-alias\n" {
		t.Fatalf("args %q: %v", args, err)
	}
	if _, err := cli.Refresh(t.Context()); err != nil {
		t.Fatal(err)
	}
	f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = f.WriteString("\n# changed\n"); err != nil {
		t.Fatal(err)
	}
	f.Close()
	t.Setenv("LEGACY", "1")
	if newer, err := cli.Refresh(t.Context()); err != nil || newer.Webapp {
		t.Fatal("stale capability cache")
	}
	probes, err := os.ReadFile(filepath.Join(os.Getenv("HOME"), "probes"))
	if err != nil || string(probes) != "help\nhelp\n" {
		t.Fatalf("probes %q: %v", probes, err)
	}
}
