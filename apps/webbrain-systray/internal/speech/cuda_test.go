package speech

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/sysinfo"
)

func TestCancelCUDAAfterExtraction(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	m.cancel, m.cudaInstalling = cancel, true
	if err := os.MkdirAll(cudaDir(), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(modelPath(), []byte("model"), 0600); err != nil {
		t.Fatal(err)
	}
	m.Cancel()
	m.finishInstall(ctx, nil)
	if _, err := os.Stat(cudaDir()); !errors.Is(err, os.ErrNotExist) {
		t.Fatal("canceled installation left CUDA enabled")
	}
	if _, err := os.Stat(modelPath()); err != nil || m.Busy() || m.Status().CUDAInstalling {
		t.Fatal("cancellation disturbed the base installation")
	}
}

func TestCUDAFailureSeparateFromSpeech(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	m.cudaInstalling = true
	m.finishInstall(t.Context(), errors.New("GPU unavailable"))
	s := m.Status()
	if s.CUDAError != "GPU unavailable" || s.Error != "" || s.Installing || s.CUDAInstalling {
		t.Errorf("wrong status after CUDA failure: %+v", s)
	}
}

func TestWhisperCUDASupport(t *testing.T) {
	for _, tc := range []struct {
		os, arch, vendor, version string
		want                      bool
	}{
		{"windows", "amd64", "nvidia", "12.4", true},
		{"windows", "amd64", "nvidia", "13.2", true},
		{"windows", "amd64", "nvidia", "12.3", false},
		{"windows", "amd64", "nvidia", "", false},
		{"windows", "amd64", "amd", "13.2", false},
		{"windows", "arm64", "nvidia", "13.2", false},
		{"linux", "amd64", "nvidia", "13.2", false},
	} {
		info := sysinfo.Info{OS: tc.os, Arch: tc.arch, GPU: &sysinfo.GPU{Vendor: tc.vendor, CUDA: tc.version}}
		if SupportsCUDA(info) != tc.want {
			t.Errorf("wrong availability for %+v", tc)
		}
	}
	if SupportsCUDA(sysinfo.Info{OS: "windows", Arch: "amd64"}) {
		t.Fatal("offered CUDA without an NVIDIA device")
	}
}

func TestWhisperCUDADevice(t *testing.T) {
	for csv, want := range map[string]string{
		"GPU-a, 900\r\nGPU-b, 31000\r\nGPU-c, 5000\r\n": "GPU-b",
		"GPU-a, 2048":                      "GPU-a",
		"GPU-a, 2047\nGPU-b, 800":          "",
		"GPU-a, N/A\nnot-a-device, 4096\n": "",
		"":                                 "",
	} {
		if got := selectCUDADevice(csv); got != want {
			t.Errorf("selectCUDADevice(%q) = %q, want %q", csv, got, want)
		}
	}
	t.Setenv("WBC_HOME", t.TempDir())
	if cudaDevice(t.Context()) != "" {
		t.Fatal("unexpected device before explicit CUDA install")
	}
	cmd := command(t.Context(), "tr", "GPU-b", 384)
	if cmd.Path != cudaPath() || !slices.Contains(cmd.Env, "CUDA_VISIBLE_DEVICES=GPU-b") ||
		!slices.Equal(cmd.Args[len(cmd.Args)-2:], []string{"-ac", "384"}) {
		t.Fatalf("CUDA command = %v", cmd.Args)
	}
}

func TestWhisperCUDARequiresBaseAndRemovesOnlyAccelerator(t *testing.T) {
	t.Setenv("WBC_HOME", t.TempDir())
	m := New(t.Context(), func() {})
	if m.install(true) == nil || m.Busy() || m.Status().HasFiles {
		t.Fatal("unexpected download without offline speech")
	}
	for _, f := range []string{modelPath(), filepath.Join(runtimeDir(), "cpu"), cudaPath()} {
		if err := os.MkdirAll(filepath.Dir(f), 0700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(f, []byte("fixture"), 0600); err != nil {
			t.Fatal(err)
		}
	}
	if cudaReady() {
		t.Fatal("incomplete CUDA bundle accepted")
	}
	m.running = true
	if !errors.Is(m.RemoveCUDA(), ErrBusy) || !errors.Is(m.install(true), ErrBusy) {
		t.Fatal("accelerator changed while transcribing")
	}
	m.running = false
	if err := m.RemoveCUDA(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(cudaDir()); !errors.Is(err, os.ErrNotExist) {
		t.Fatal("CUDA runtime left behind")
	}
	for _, f := range []string{modelPath(), filepath.Join(runtimeDir(), "cpu")} {
		if _, err := os.Stat(f); err != nil {
			t.Fatal(err)
		}
	}
}
