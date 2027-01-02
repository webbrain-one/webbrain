package developeride

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestPiWebNodeVersions(t *testing.T) {
	for version, want := range map[string]bool{
		"22.19.0 arm64\n": true, "22.20.10 x64": true, "26.2.1 x64": true,
		"22.18.99 arm64": false, "21.30.0 x64": false, "bad": false, "24.5.1 ia32": false,
	} {
		if _, got := supportedNode(version); got != want {
			t.Errorf("%q: got %t", version, got)
		}
	}
}

func TestPiWebIsolatedInstall(t *testing.T) {
	dir := t.TempDir()
	t.Chdir(dir)
	t.Setenv("PATH", strings.Join([]string{".", "bin", dir, filepath.Join(dir, "bin"), filepath.Join(filepath.Dir(dir), "node_modules", ".bin")}, string(os.PathListSeparator)))
	t.Setenv("NODE_OPTIONS", "--require ./workspace.js")
	t.Setenv("npm_config_registry", "http://invalid.example/")
	t.Setenv("NPM_TOKEN", "sensitive")
	for _, path := range nodeDirs() {
		if !filepath.IsAbs(path) || path == dir || strings.HasPrefix(path, dir+string(os.PathSeparator)) || strings.Contains(path, "node_modules") {
			t.Errorf("unsafe node directory %q", path)
		}
	}
	for _, item := range installEnv("node-bin", dir) {
		if strings.Contains(item, "sensitive") || strings.Contains(item, "workspace") || strings.Contains(item, "invalid.example") {
			t.Fatal("inherited npm config")
		}
	}
	if err := install(t.Context(), "relative"); !errors.Is(err, errInstall) {
		t.Fatalf("relative prefix accepted: %v", err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	root := filepath.Join(dir, "runtime")
	if err := install(ctx, root); !errors.Is(err, context.Canceled) {
		t.Fatalf("cancel: %v", err)
	}
	if _, err := os.Stat(root); !os.IsNotExist(err) {
		t.Fatal("created files after cancellation")
	}
}

func TestPiWebRejectsIncompleteInstall(t *testing.T) {
	root := t.TempDir()
	for _, path := range []string{cli, packageDir + "/.next/BUILD_ID", packageDir + "/bin/next-server.js", "node_modules/next/dist/bin/next"} {
		file := filepath.Join(prefix(root), path)
		if err := os.MkdirAll(filepath.Dir(file), 0700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(file, []byte("changed"), 0600); err != nil {
			t.Fatal(err)
		}
	}
	if installed(root) {
		t.Fatal("accepted invalid CLI hash")
	}
	if _, _, err := runtimePaths(t.Context(), root); !errors.Is(err, errInstall) {
		t.Fatalf("invalid CLI path: %v", err)
	}
}

func TestPiWebRealInstall(t *testing.T) {
	mode := os.Getenv("WB_TEST_DEVELOPER_IDE_INSTALL")
	if mode != "1" && mode != "managed" {
		t.Skip("uses npm registry, set WB_TEST_DEVELOPER_IDE_INSTALL=1")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 4*time.Minute)
	defer cancel()
	root := filepath.Join(t.TempDir(), "Developer IDE")
	t.Setenv("NODE_OPTIONS", "--require ./never-run.js")
	t.Setenv("npm_config_registry", "http://invalid.example/")
	expectedNode := ""
	if mode == "managed" {
		managed, _, err := privateNode(ctx, root, true)
		if err != nil {
			t.Fatal(err)
		}
		expectedNode = managed
	}
	if err := install(ctx, root); err != nil {
		t.Fatal(err)
	}
	if !installed(root) {
		t.Fatal("install incomplete")
	}
	node, entry, err := runtimePaths(ctx, root)
	if expectedNode != "" && node != expectedNode {
		t.Fatal("managed runtime was not reused")
	}
	if err != nil || !filepath.IsAbs(node) || entry != filepath.Join(prefix(root), cli) {
		t.Fatal("invalid runtime paths", err)
	}
	if err := install(ctx, root); err != nil {
		t.Fatal("retry failed", err)
	}
}
