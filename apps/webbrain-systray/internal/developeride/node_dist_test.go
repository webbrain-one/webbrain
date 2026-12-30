package developeride

import (
	"context"
	"encoding/hex"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestPrivateNodePlatforms(t *testing.T) {
	for _, system := range []string{"darwin", "linux", "windows"} {
		for _, arch := range []string{"amd64", "arm64"} {
			platform := system + "/" + arch
			d := nodeDistribution(platform)
			ext, node, npm, cliSHA := d.files()
			if d.platform == "" || d.bytes <= 0 || !d.keep(node) || !d.keep(npm) || !d.keep("LICENSE") || d.keep("include/node/node.h") || d.keep("node_modules/other/file") {
				t.Fatalf("invalid distribution for %s", platform)
			}
			if (ext == ".zip") != (system == "windows") {
				t.Fatalf("wrong archive for %s", platform)
			}
			for _, digest := range []string{d.archiveSHA, d.nodeSHA, cliSHA} {
				if b, err := hex.DecodeString(digest); err != nil || len(b) != 32 {
					t.Fatalf("invalid SHA-256 for %s", platform)
				}
			}
		}
	}
	if nodeDistribution("linux/386").platform != "" {
		t.Fatal("unsupported platform")
	}
}

func TestPrivateNodeRequiresOptIn(t *testing.T) {
	root := filepath.Join(t.TempDir(), "absent")
	if _, _, err := privateNode(t.Context(), root, false); !errors.Is(err, errNode) {
		t.Fatal(err)
	}
	if _, _, err := privateNode(t.Context(), "relative", true); !errors.Is(err, errNode) {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if _, _, err := privateNode(ctx, root, true); !errors.Is(err, context.Canceled) {
		t.Fatal(err)
	}
	if _, err := os.Stat(root); !os.IsNotExist(err) {
		t.Fatal("probe created a directory")
	}

	d := nodeDistribution(runtime.GOOS + "/" + runtime.GOARCH)
	_, node, npm, _ := d.files()
	for _, rel := range []string{node, npm} {
		path := filepath.Join(root, d.name(), rel)
		if err := os.MkdirAll(filepath.Dir(path), 0700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte("tampered"), 0700); err != nil {
			t.Fatal(err)
		}
	}
	if _, _, err := privateNode(t.Context(), root, false); !errors.Is(err, errNode) {
		t.Fatal("accepted unverified runtime")
	}
}

func TestPrivateNodeRealInstall(t *testing.T) {
	if os.Getenv("WB_TEST_DEVELOPER_IDE_NODE") != "1" {
		t.Skip("downloads the pinned Node.js distribution")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Minute)
	defer cancel()
	home := t.TempDir()
	root := filepath.Join(home, "Developer IDE")
	node, npm, err := privateNode(ctx, root, true)
	if err != nil {
		t.Fatal(err)
	}
	if n, m, err := privateNode(ctx, root, false); err != nil || n != node || m != npm {
		t.Fatalf("cache lookup: %v", err)
	}
	for _, args := range [][]string{{"--version"}, {npm, "--version"}} {
		cmd := exec.CommandContext(ctx, node, args...)
		cmd.Dir = home
		cmd.Env = installEnv(filepath.Dir(node), home)
		out, err := cmd.CombinedOutput()
		if err != nil || len(out) == 0 || (len(args) == 1 && strings.TrimSpace(string(out)) != nodeRelease) {
			t.Fatalf("runtime probe: %v %s", err, out)
		}
		t.Log(strings.TrimSpace(string(out)))
	}
	if err := os.WriteFile(node, []byte("changed"), 0700); err != nil {
		t.Fatal(err)
	}
	if _, _, err := privateNode(ctx, root, false); !errors.Is(err, errNode) {
		t.Fatal("accepted modified Node executable")
	}
}
