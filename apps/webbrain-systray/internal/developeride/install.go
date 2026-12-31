package developeride

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/osutil"
)

const (
	Version      = "0.26.1"
	archiveURL   = "https://registry.npmjs.org/@agegr/pi-web/-/pi-web-" + Version + ".tgz"
	archiveSHA   = "66f231d822edf3d0cf302536448fa6b6dffec63041618e401c5dcb1b8d26001c"
	archiveBytes = 7851363
	cliSHA       = "0fcdab255ef30de209d59902d92db510e629ee24921b63dd0f50416cc5c9ec65"
	packageDir   = "node_modules/@agegr/pi-web"
	cli          = packageDir + "/bin/pi-web.js"
)

var (
	errNode     = errors.New("Developer IDE needs Node.js 22.19 or later and npm")
	errInstall  = errors.New("Could not install Pi Web")
	verifiedCLI download.Verifier
)

func prefix(root string) string {
	return filepath.Join(root, "pi-web-"+Version+"-"+runtime.GOOS+"-"+runtime.GOARCH)
}

func installed(root string) bool {
	return filepath.IsAbs(root) && validPrefix(prefix(root))
}

// npm runs in an unpublished directory. Check the pinned launcher and the
// required Next build before promoting it, and again before a later launch.
func validPrefix(dir string) bool {
	if st, err := os.Lstat(dir); err != nil || !st.IsDir() {
		return false
	}
	tree, err := os.OpenRoot(dir)
	if err != nil {
		return false
	}
	defer tree.Close()
	for _, file := range []string{cli, packageDir + "/.next/BUILD_ID", packageDir + "/bin/next-server.js", "node_modules/next/dist/bin/next"} {
		if st, err := tree.Lstat(file); err != nil || !st.Mode().IsRegular() || st.Size() == 0 {
			return false
		}
	}
	return verifiedCLI.Valid(filepath.Join(dir, cli), 0, cliSHA)
}

func runtimePaths(ctx context.Context, root string) (node, entry string, err error) {
	if !installed(root) {
		return "", "", errInstall
	}
	tools, err := findNode(ctx, root, false)
	if err != nil {
		return "", "", err
	}
	return tools.node, filepath.Join(prefix(root), cli), nil
}

type nodeTools struct{ node, npm, arch string }

// Finder and login items often start without the user's interactive PATH.
// Never resolve node from a relative path, a project bin directory or cwd.
func nodeDirs() []string {
	dirs := filepath.SplitList(os.Getenv("PATH"))
	if home, err := os.UserHomeDir(); err == nil {
		dirs = append(dirs, filepath.Join(home, ".local", "bin"), filepath.Join(home, ".nvm", "current", "bin"))
	}
	if runtime.GOOS == "windows" {
		dirs = append(dirs, filepath.Join(os.Getenv("ProgramFiles"), "nodejs"), filepath.Join(os.Getenv("LOCALAPPDATA"), "Programs", "nodejs"))
	} else {
		dirs = append(dirs, "/opt/homebrew/bin", "/usr/local/bin", "/usr/bin")
	}
	var out []string
	cwd, _ := os.Getwd()
	for _, dir := range dirs {
		dir = filepath.Clean(dir)
		if !filepath.IsAbs(dir) || slices.Contains(out, dir) || strings.Contains(strings.ToLower(filepath.ToSlash(dir))+"/", "/node_modules/") {
			continue
		}
		if rel, err := filepath.Rel(cwd, dir); err == nil && filepath.IsLocal(rel) && filepath.Dir(cwd) != cwd {
			continue
		}
		out = append(out, dir)
	}
	return out
}

// Run the JavaScript CLI with the discovered Node, never npm.cmd or a
// shell. npm is only needed for installation.
func npmCLI(bin string) string {
	for _, candidate := range []string{
		filepath.Join(bin, "npm"),
		filepath.Join(bin, "node_modules/npm/bin/npm-cli.js"),
		filepath.Join(bin, "../lib/node_modules/npm/bin/npm-cli.js"),
	} {
		file, err := filepath.EvalSymlinks(candidate)
		if err == nil && filepath.Base(file) == "npm-cli.js" {
			return file
		}
	}
	return ""
}

func supportedNode(version string) (string, bool) {
	var major, minor, patch int
	var arch string
	n, err := fmt.Sscanf(version, "%d.%d.%d %s", &major, &minor, &patch, &arch)
	return arch, err == nil && n == 4 && (major > 22 || major == 22 && minor >= 19) && (arch == "x64" || arch == "arm64")
}

func probeNode(ctx context.Context, node string) (string, bool) {
	probe, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	cmd := osutil.CommandContext(probe, node, "-p", "process.versions.node+' '+process.arch")
	cmd.Dir = filepath.Dir(node)
	cmd.Env = installEnv(filepath.Dir(node), os.TempDir())
	version, err := cmd.Output()
	if err != nil {
		return "", false
	}
	return supportedNode(string(version))
}

// Prefer an existing managed runtime. An explicit installation may provision
// a private Node if no compatible system pair exists. Opening never downloads.
func findNode(ctx context.Context, root string, setup bool) (nodeTools, error) {
	if ctx.Err() != nil {
		return nodeTools{}, ctx.Err()
	}
	if node, npm, err := privateNode(ctx, root, false); err == nil {
		if arch, ok := probeNode(ctx, node); ok {
			return nodeTools{node: node, npm: npm, arch: arch}, nil
		}
	}
	name := "node"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	for _, dir := range nodeDirs() {
		if ctx.Err() != nil {
			return nodeTools{}, ctx.Err()
		}
		node, err := filepath.EvalSymlinks(filepath.Join(dir, name))
		if err != nil {
			continue
		}
		tools := nodeTools{node: node}
		if setup {
			tools.npm = npmCLI(dir)
			if tools.npm == "" {
				tools.npm = npmCLI(filepath.Dir(node))
			}
			if tools.npm == "" {
				continue
			}
		}
		if arch, ok := probeNode(ctx, node); ok {
			tools.arch = arch
			return tools, nil
		}
	}
	if setup && ctx.Err() == nil {
		node, npm, err := privateNode(ctx, root, true)
		if err == nil {
			if arch, ok := probeNode(ctx, node); ok {
				return nodeTools{node: node, npm: npm, arch: arch}, nil
			}
		}
	}
	if ctx.Err() != nil {
		return nodeTools{}, ctx.Err()
	}
	return nodeTools{}, errNode
}

// Isolate npm from the user's registry credentials, project .npmrc,
// NODE_OPTIONS, global cache and incidental processes on PATH.
func installEnv(bin, home string) []string {
	env := []string{"PATH=" + bin, "HOME=" + home, "USERPROFILE=" + home, "APPDATA=" + home, "LOCALAPPDATA=" + home,
		"TMPDIR=" + home, "TMP=" + home, "TEMP=" + home,
		"NPM_CONFIG_USERCONFIG=" + filepath.Join(home, "user.npmrc"),
		"NPM_CONFIG_GLOBALCONFIG=" + filepath.Join(home, "global.npmrc")}
	if runtime.GOOS == "windows" {
		env = append(env, "SystemRoot="+os.Getenv("SystemRoot"), "WINDIR="+os.Getenv("WINDIR"))
	}
	return env
}

func install(ctx context.Context, root string) (err error) {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if !filepath.IsAbs(root) {
		return errInstall
	}
	have := installed(root)
	tools, err := findNode(ctx, root, true)
	if err != nil || have {
		return err
	}
	// Do not expose local paths, npm diagnostics or network responses to the panel.
	defer func() {
		if err != nil {
			if ctx.Err() != nil {
				err = ctx.Err()
			} else {
				err = errInstall
			}
		}
	}()
	if err := os.MkdirAll(root, 0700); err != nil {
		return err
	}
	scratch, err := os.MkdirTemp(root, ".install-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(scratch)
	stage := filepath.Join(scratch, "app")
	if err := os.Mkdir(stage, 0700); err != nil {
		return err
	}
	archive := filepath.Join(scratch, "pi-web.tgz")
	if err := download.File(ctx, archiveURL, archive, archiveBytes, archiveSHA, nil); err != nil {
		return err
	}
	cmd := osutil.CommandContext(ctx, tools.node, tools.npm, "install", "--prefix", stage,
		"--registry=https://registry.npmjs.org/", "--cache", filepath.Join(scratch, "cache"),
		"--ignore-scripts", "--no-audit", "--no-fund", "--no-save", "--package-lock=false", "--logs-max=0", archive)
	cmd.Dir = stage
	cmd.Env = installEnv(filepath.Dir(tools.node), scratch)
	if err := cmd.Run(); err != nil {
		return err
	}
	if !validPrefix(stage) {
		return errInstall
	}
	if runtime.GOOS == "darwin" {
		// The only operation in Pi Web's postinstall is enabling its prebuilt
		// node-pty helper. Restrict the permission change to the staging tree.
		tree, err := os.OpenRoot(stage)
		if err != nil {
			return err
		}
		err = tree.Chmod("node_modules/node-pty/prebuilds/darwin-"+tools.arch+"/spawn-helper", 0755)
		tree.Close()
		if err != nil {
			return err
		}
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	// Only an incomplete copy of this exact version may need replacing.
	dst := prefix(root)
	previous := filepath.Join(scratch, "old")
	if err := os.Rename(dst, previous); err != nil && !os.IsNotExist(err) {
		return err
	}
	if err := os.Rename(stage, dst); err != nil {
		_ = os.Rename(previous, dst)
		return err
	}
	return nil
}
