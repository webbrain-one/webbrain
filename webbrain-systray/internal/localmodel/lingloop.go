package localmodel

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/logx"
	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/paths"
	"github.com/esokullu/webbrain-systray/internal/sysinfo"
)

// --- locations -----------------------------------------------------------------

func lingLoopModelDir() string { return filepath.Join(paths.Models(), LingLoopModelID) }

// lingLoopRuntimeDir holds the extracted source, the patches and the built
// server for one backend. It is keyed by the pinned source revision and the
// backend so different builds do not collide.
func lingLoopRuntimeDir(p Plan) string {
	return filepath.Join(paths.Runtimes(), "lingloop-"+p.Backend+"-"+lingLoopSourceRev[:8])
}

func lingLoopServerPath(p Plan) string {
	name := "llama-server"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	return filepath.Join(lingLoopRuntimeDir(p), name)
}

func lingLoopBuildID(p Plan) string { return lingLoopSourceRev + " " + p.Backend }

// lingLoopPatchMarker records that the extracted source tree has had the
// LingLoop patches applied. It lives beside the source and is reset whenever
// the source is re-extracted, so a retry never builds unpatched code.
func lingLoopPatchMarker(dir string) string { return filepath.Join(dir, ".patched") }

func clearLingLoopPatchMarker(dir string) error {
	if err := os.Remove(lingLoopPatchMarker(dir)); err != nil && !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("reset LingLoop patch marker: %w", err)
	}
	return nil
}

// lingLoopCheckpointPath is the verified GGUF for the plan's quantization.
func lingLoopCheckpointPath(p Plan) string {
	_, ckpt, _ := lingLoopCheckpoint(p.Quant)
	return filepath.Join(lingLoopModelDir(), ckpt.Name)
}

// --- installed checks ------------------------------------------------------------

func (m *Manager) lingLoopCheckpointInstalled(p Plan) bool {
	_, ckpt, ok := lingLoopCheckpoint(p.Quant)
	if !ok {
		return false
	}
	return m.verified.Valid(filepath.Join(lingLoopModelDir(), ckpt.Name), ckpt.Size, ckpt.SHA256)
}

func lingLoopServerInstalled(p Plan) bool {
	dir := lingLoopRuntimeDir(p)
	bin := lingLoopServerPath(p)
	info, err := os.Stat(bin)
	if err != nil || !info.Mode().IsRegular() {
		return false
	}
	if runtime.GOOS != "windows" && info.Mode().Perm()&0o111 == 0 {
		return false
	}
	data, err := os.ReadFile(filepath.Join(dir, ".installed"))
	return err == nil && string(data) == lingLoopBuildID(p)
}

func (m *Manager) lingloopInstalled(p Plan) bool {
	return m.lingLoopCheckpointInstalled(p) && lingLoopServerInstalled(p)
}

// --- install ---------------------------------------------------------------------

// installLingLoop downloads the selected GGUF checkpoint and builds the
// LingLoop llama.cpp fork from its pinned source, then the caller starts it.
func (m *Manager) installLingLoop(ctx context.Context, info sysinfo.Info) error {
	plan := MakePlan(info, m.store.Get().Local, "gguf")
	_, ckpt, ok := lingLoopCheckpoint(plan.Quant)
	if !ok {
		return fmt.Errorf("no pinned LingLoop checkpoint for %q", plan.Quant)
	}
	if err := m.fetchAll(ctx, []item{
		{LingLoopModelName + " weights (" + strings.ToUpper(plan.Quant) + ")",
			hfURL(lingLoopGGUF.Repo, lingLoopGGUF.Rev, ckpt.Name),
			filepath.Join(lingLoopModelDir(), ckpt.Name), ckpt.Size, ckpt.SHA256},
	}); err != nil {
		return err
	}
	if lingLoopServerInstalled(plan) {
		return nil
	}
	return m.buildLingLoopServer(ctx, plan)
}

// runLoggedOn runs a build step, streaming its output to the log. setPhase may
// be nil when the caller does not track progress.
func runLoggedOn(m *Manager, ctx context.Context, step, dir string, env []string, name string, args ...string) error {
	if m != nil {
		m.setPhase(PhaseInstalling, step, nil)
	}
	cmd := osutil.CommandContext(ctx, name, args...)
	cmd.Dir = dir
	if env != nil {
		cmd.Env = env
	}
	cmd.Stdout = logx.Writer("[lingloop]")
	cmd.Stderr = logx.Writer("[lingloop]")
	if err := cmd.Run(); err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return fmt.Errorf("%s: %w (see log)", step, err)
	}
	return nil
}

// buildLingLoopServer fetches the pinned llama.cpp source, applies the LingLoop
// patches and compiles the llama-server target for the plan's backend.
func (m *Manager) buildLingLoopServer(ctx context.Context, plan Plan) error {
	for _, tool := range []string{"cmake", "git"} {
		if _, err := exec.LookPath(tool); err != nil {
			return fmt.Errorf("the LingLoop engine builds its server from source and needs %s on the PATH", tool)
		}
	}
	dir := lingLoopRuntimeDir(plan)
	sourceDir := filepath.Join(dir, "source")
	patchDir := filepath.Join(dir, "patches")
	buildDir := filepath.Join(dir, "build")
	if err := os.MkdirAll(patchDir, 0o755); err != nil {
		return err
	}

	// Verified source archive.
	archive := filepath.Join(dir, "llama-src.tar.gz")
	if err := m.fetchAll(ctx, []item{{"LingLoop engine source", lingLoopSourceURL(), archive, 0, lingLoopSourceSHA}}); err != nil {
		return err
	}
	if !lingLoopServerInstalled(plan) {
		m.setPhase(PhaseInstalling, "Unpacking the LingLoop source", nil)
		if err := os.RemoveAll(sourceDir); err != nil {
			return fmt.Errorf("replace LingLoop source: %w", err)
		}
		// The patch marker describes the source tree we are about to replace;
		// a cancelled or failed run can leave it behind, and a fresh extraction
		// must be re-patched rather than built unpatched.
		if err := clearLingLoopPatchMarker(dir); err != nil {
			return err
		}
		if err := os.MkdirAll(sourceDir, 0o755); err != nil {
			return err
		}
		if err := download.Extract(archive, sourceDir, download.CommonPrefixDepth(archive)); err != nil {
			return fmt.Errorf("unpack LingLoop source: %w", err)
		}
	}

	// Patches and their application.
	patches := make([]string, 0, len(lingLoopPatches))
	for _, name := range lingLoopPatches {
		p := filepath.Join(patchDir, name)
		if err := m.fetchAll(ctx, []item{{"LingLoop patch " + name, lingLoopPatchURL(name), p, 0, ""}}); err != nil {
			return err
		}
		patches = append(patches, p)
	}
	env := append(os.Environ(), "GIT_CEILING_DIRECTORIES="+dir)
	if _, err := os.Stat(lingLoopPatchMarker(dir)); err != nil {
		m.setPhase(PhaseInstalling, "Patching the LingLoop source", nil)
		for _, p := range patches {
			data, err := os.ReadFile(p)
			if err != nil {
				return err
			}
			cmd := osutil.CommandContext(ctx, "git", "-c", "core.autocrlf=false", "apply", "--whitespace=nowarn", "-")
			cmd.Dir = sourceDir
			cmd.Env = env
			cmd.Stdin = bytes.NewReader(normalizePatch(data))
			cmd.Stdout = logx.Writer("[lingloop]")
			cmd.Stderr = logx.Writer("[lingloop]")
			if err := cmd.Run(); err != nil {
				if ctx.Err() != nil {
					return ctx.Err()
				}
				return fmt.Errorf("apply LingLoop patch %s: %w (see log)", filepath.Base(p), err)
			}
		}
		if err := os.WriteFile(lingLoopPatchMarker(dir), []byte(lingLoopBuildID(plan)), 0o644); err != nil {
			return err
		}
	}

	// Configure and build llama-server for this backend.
	cmakeCommon := []string{
		"-S", sourceDir, "-B", buildDir,
		"-DCMAKE_BUILD_TYPE=Release", "-DBUILD_SHARED_LIBS=OFF",
		"-DLLAMA_BUILD_APP=OFF", "-DLLAMA_BUILD_TESTS=OFF", "-DLLAMA_BUILD_EXAMPLES=OFF",
		"-DLLAMA_OPENSSL=OFF", "-DLLAMA_USE_PREBUILT_UI=OFF",
		"-DGGML_METAL=" + onOff(plan.Backend == "metal"),
		"-DGGML_CUDA=" + onOff(plan.Backend == "cuda"),
		"-DGGML_VULKAN=" + onOff(plan.Backend == "vulkan"),
	}
	if err := runLoggedOn(m, ctx, "Configuring the LingLoop server", dir, env, "cmake", cmakeCommon...); err != nil {
		return err
	}
	jobs := runtime.NumCPU()
	if jobs > 8 {
		jobs = 8
	}
	if jobs < 1 {
		jobs = 1
	}
	buildArgs := []string{"--build", buildDir, "--config", "Release", "--parallel", strconv.Itoa(jobs), "--target", "llama-server"}
	if err := runLoggedOn(m, ctx, "Building the LingLoop server", dir, env, "cmake", buildArgs...); err != nil {
		return err
	}

	built := findBuiltServer(buildDir)
	if built == "" {
		return errors.New("llama-server was not produced by the LingLoop build")
	}
	dest := lingLoopServerPath(plan)
	if err := copyExecutable(built, dest); err != nil {
		return fmt.Errorf("install built LingLoop server: %w", err)
	}
	if runtime.GOOS == "darwin" {
		trustMacBinaries(filepath.Dir(dest))
	}
	return os.WriteFile(filepath.Join(dir, ".installed"), []byte(lingLoopBuildID(plan)), 0o644)
}

func onOff(b bool) string {
	if b {
		return "ON"
	}
	return "OFF"
}

// normalizePatch converts CRLF line endings so a patch checked out on Windows
// still applies, matching the engine's build script.
func normalizePatch(data []byte) []byte {
	return bytes.ReplaceAll(data, []byte("\r\n"), []byte("\n"))
}

func findBuiltServer(buildDir string) string {
	name := "llama-server"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	for _, sub := range []string{filepath.Join("bin", name), filepath.Join("bin", "Release", name)} {
		if p := filepath.Join(buildDir, sub); fileOK(p, 0) {
			return p
		}
	}
	return ""
}

func copyExecutable(src, dst string) error {
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	data, err := os.ReadFile(src)
	if err != nil {
		return err
	}
	mode := os.FileMode(0o755)
	if info, err := os.Stat(src); err == nil {
		mode = info.Mode().Perm() | 0o111
	}
	return os.WriteFile(dst, data, mode)
}

// --- serve -------------------------------------------------------------------------

// lingLoopServerCmd builds the llama-server command for a resident-experts
// placement: every routed expert stays on the GPU and only the output head is
// kept on the CPU, which is what the published checkpoints are tuned for.
func (m *Manager) lingLoopServerCmd(plan Plan, port int) (*exec.Cmd, string, string, error) {
	if !m.lingLoopCheckpointInstalled(plan) {
		return nil, "", "", errors.New("the LingLoop checkpoint is not installed")
	}
	if !lingLoopServerInstalled(plan) {
		return nil, "", "", errors.New("the LingLoop server is not built; reinstall the local model")
	}
	bin := lingLoopServerPath(plan)
	args := []string{
		"--model", lingLoopCheckpointPath(plan),
		"--alias", LingLoopModelID,
		"--host", "127.0.0.1", "--port", strconv.Itoa(port),
		"--split-mode", "none", "--load-mode", "mmap",
		"--ctx-size", strconv.Itoa(plan.Context),
		"--parallel", "1", "--batch-size", "16", "--ubatch-size", "4",
		"--fit", "off", "--no-warmup",
		"--cache-ram", "0", "--no-cache-idle-slots", "--ctx-checkpoints", "0",
	}
	if plan.GPULayers > 0 {
		args = append(args, "--gpu-layers", "all", "--no-repack", "--no-op-offload",
			"--override-tensor", `^output\.weight$=CPU`)
	} else {
		args = append(args, "--gpu-layers", "0")
	}
	cmd := osutil.Command(bin, args...)
	cmd.Dir = filepath.Dir(bin)
	env := os.Environ()
	if runtime.GOOS == "linux" {
		env = append(env, "LD_LIBRARY_PATH="+filepath.Dir(bin)+string(os.PathListSeparator)+os.Getenv("LD_LIBRARY_PATH"))
	}
	cmd.Env = env
	health := fmt.Sprintf("http://127.0.0.1:%d/health", port)
	return cmd, LingLoopModelID, health, nil
}
