package speech

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/osutil"
	"github.com/esokullu/webbrain-systray/internal/sysinfo"
)

// The optional upstream bundle includes the CUDA libraries. Keep it apart
// from the CPU binaries so a bad driver or a failed download can't break them.
var cudaAsset = artifact{"whisper-bin-win-cuda-12.4.0-x64.zip", "34f872ce724ca1ff0a4afca481853e5ee74250f8cb22153e499f953562846039", 735571214}

func cudaDir() string  { return filepath.Join(dir(), release, "cuda-12.4-amd64") }
func cudaPath() string { return filepath.Join(cudaDir(), "whisper-cli.exe") }

// SupportsCUDA uses the hardware snapshot already collected for the panel.
// Never run a driver inventory on the extension's /audio/status request.
func SupportsCUDA(info sysinfo.Info) bool {
	if info.OS != "windows" || info.Arch != "amd64" || info.GPU == nil || info.GPU.Vendor != "nvidia" {
		return false
	}
	var major, minor int
	_, err := fmt.Sscanf(info.GPU.CUDA, "%d.%d", &major, &minor)
	return err == nil && (major > 12 || major == 12 && minor >= 4)
}

func cudaReady() bool {
	if runtime.GOOS != "windows" || runtime.GOARCH != "amd64" {
		return false
	}
	for _, name := range []string{"whisper-cli.exe", "ggml-cuda.dll", "cudart64_12.dll", "cublas64_12.dll", "cublasLt64_12.dll"} {
		info, err := os.Stat(filepath.Join(cudaDir(), name))
		if err != nil || !info.Mode().IsRegular() || info.Size() == 0 {
			return false
		}
	}
	return true
}

func (m *Manager) InstallCUDA() error {
	if !SupportsCUDA(sysinfo.Get()) {
		return errors.New("Whisper CUDA requires Windows x64 and an NVIDIA driver supporting CUDA 12.4 or newer")
	}
	return m.install(true)
}

func installCUDA(ctx context.Context, progress func(download.Progress)) error {
	if err := installArtifact(ctx, cudaAsset, cudaDir(), progress); err != nil || !cudaReady() {
		return errors.New("Whisper CUDA installation failed. Check your connection and available storage")
	}
	// The first run can spend tens of seconds compiling kernels for a new
	// GPU. Prime the driver's cache during installation, without a microphone.
	if device := cudaDevice(ctx); device != "" {
		progress(download.Progress{})
		warm, cancel := context.WithTimeout(ctx, 2*time.Minute)
		defer cancel()
		if _, err := runCLI(warm, NewWAV(2*16000), "auto", device, 384); err != nil {
			_ = os.RemoveAll(cudaDir())
			return errors.New("Whisper CUDA preparation failed. Dictation will use the CPU")
		}
	}
	return nil
}

func (m *Manager) RemoveCUDA() error {
	m.mu.Lock()
	if m.running || m.cancel != nil {
		m.mu.Unlock()
		return ErrBusy
	}
	m.closeWorker()
	err := os.RemoveAll(cudaDir())
	m.cudaFailure = ""
	m.mu.Unlock()
	m.changed()
	return err
}

// Use current free memory instead of the cached total. A large GPU can be
// occupied by a chat model, or the primary adapter can be a display-only GPU.
func cudaDevice(ctx context.Context) string {
	if !cudaReady() || ctx.Err() != nil {
		return ""
	}
	if mask, ok := os.LookupEnv("CUDA_VISIBLE_DEVICES"); ok {
		// Respect a host device restriction, including an empty mask.
		if mask == "-1" {
			return ""
		}
		return mask
	}
	smi := sysinfo.NvidiaSMI()
	if smi == "" {
		return ""
	}
	probe, cancel := context.WithTimeout(ctx, time.Second)
	defer cancel()
	out, err := osutil.CommandContext(probe, smi, "--query-gpu=uuid,memory.free", "--format=csv,noheader,nounits").Output()
	if err != nil {
		return ""
	}
	return selectCUDADevice(string(out))
}

func selectCUDADevice(csv string) string {
	const minFreeMiB = 2048 // room for model, scratch buffers and driver overhead
	var device string
	var best int
	for line := range strings.Lines(csv) {
		id, available, ok := strings.Cut(line, ",")
		free, err := strconv.Atoi(strings.TrimSpace(available))
		if ok && err == nil && strings.HasPrefix(id, "GPU-") && free >= minFreeMiB && free > best {
			device, best = id, free
		}
	}
	return device
}
