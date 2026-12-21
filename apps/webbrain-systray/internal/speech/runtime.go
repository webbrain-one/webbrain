package speech

import (
	"bytes"
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"

	"github.com/esokullu/webbrain-systray/internal/download"
	"github.com/esokullu/webbrain-systray/internal/osutil"
)

const release = "b5907"

type artifact struct {
	name, sha string
	bytes     int64
}

// Published by ggml-org/whisper.cpp. Pin both the release and each asset,
// including the extracted Apple framework (its ABI is version-specific).
var binaries = map[string]artifact{
	"darwin/arm64":  {"whisper-b5907-xcframework.zip", "2482ad38f3c8f25a0521d284c9ad3e5838aaa812f57c936f32624b9b7b1bc36c", 67242929},
	"linux/amd64":   {"whisper-bin-ubuntu-x64.tar.gz", "a6199027fe5b4239c84171d2bca4c0ff44ec86a515494d5a39b237b212d429bd", 10413708},
	"linux/arm64":   {"whisper-bin-ubuntu-arm64.tar.gz", "da2e86ac058e1db0281167355428665b82c0d92e4506d186a3894bec55ceefef", 4623550},
	"windows/amd64": {"whisper-bin-x64.zip", "ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b", 9168428},
	"windows/arm64": {"whisper-bin-win-cpu-arm64.zip", "4e522946827dcbc517d3cd7ee8d6cfe760e8143076924ac8513622694aa3ccfd", 4379517},
}

func runtimeAsset() artifact { return binaries[runtime.GOOS+"/"+runtime.GOARCH] }

const frameworkName = "whisper.framework/Versions/A/whisper"
const frameworkSHA = "5ff3d6115d4e5e883c2b27082afd777804191cf2caed1456d08ea2e9578c4531"

func runtimeDir() string { return filepath.Join(dir(), release, runtime.GOARCH) }

func runtimePath() string {
	switch runtime.GOOS {
	case "darwin":
		if runtime.GOARCH == "amd64" {
			return "/usr/local/bin/whisper-cli"
		}
		return filepath.Join(runtimeDir(), frameworkName)
	case "windows":
		return filepath.Join(runtimeDir(), "whisper-cli.exe")
	default:
		return filepath.Join(runtimeDir(), "whisper-cli")
	}
}

func runtimeReady() bool {
	if runtime.GOOS == "darwin" && runtime.GOARCH == "arm64" {
		return verified.Valid(runtimePath(), 15709568, frameworkSHA)
	}
	info, err := os.Stat(runtimePath())
	return err == nil && info.Mode().IsRegular() && (runtime.GOOS == "windows" || info.Mode().Perm()&0111 != 0)
}

func installRuntime(ctx context.Context, progress func(download.Progress)) error {
	if runtimeReady() {
		return nil
	}
	a := runtimeAsset()
	if a.name == "" {
		return errors.New("Intel Mac: install whisper-cpp with Homebrew first (/usr/local/bin/whisper-cli)")
	}
	archive := filepath.Join(dir(), a.name)
	if err := download.File(ctx, "https://github.com/ggml-org/whisper.cpp/releases/download/"+release+"/"+a.name, archive, a.bytes, a.sha, progress); err != nil {
		return errors.New("whisper.cpp download failed. Check your connection and available storage")
	}
	defer os.Remove(archive)
	parent := filepath.Dir(runtimeDir())
	if err := os.MkdirAll(parent, 0700); err != nil {
		return err
	}
	stage, err := os.MkdirTemp(parent, ".install-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(stage)
	strip := 1
	if runtime.GOOS == "darwin" {
		strip = 3
	}
	err = download.ExtractFiltered(archive, stage, strip, func(rel string) bool {
		if runtime.GOOS == "darwin" {
			return rel == frameworkName
		}
		return strings.HasPrefix(rel, "whisper-cli") || strings.Contains(rel, ".so") || strings.HasSuffix(rel, ".dll") || rel == "LICENSE"
	})
	if err != nil {
		return err
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if err = os.RemoveAll(runtimeDir()); err != nil {
		return err
	}
	if err = os.Rename(stage, runtimeDir()); err != nil {
		return err
	}
	if !runtimeReady() {
		return errors.New("whisper.cpp runtime did not verify")
	}
	return nil
}

// Send the recording on stdin. Do not persist the audio or CLI output.
func command(ctx context.Context, language string) *exec.Cmd {
	// b5907 inherits "-" from stdin as the output basename and disables
	// the stdout segment callback. A non-dash basename keeps it enabled.
	// Leave file formats off, as older CLIs can write "-.txt" for -otxt -of -.
	cmd := osutil.CommandContext(ctx, runtimePath(), "-m", modelPath(), "-l", language,
		"-np", "-nt", "-of", "stdout", "-f", "-")
	if runtime.GOOS == "linux" {
		cmd.Dir = runtimeDir()
		cmd.Env = append(os.Environ(), "LD_LIBRARY_PATH="+runtimeDir())
	}
	return cmd
}

func decode(ctx context.Context, wav []byte, language string) (string, error) {
	cmd := command(ctx, language)
	cmd.Stdin = bytes.NewReader(wav)
	var output bytes.Buffer
	cmd.Stdout = &output
	if err := cmd.Run(); err != nil {
		if ctx.Err() != nil {
			return "", ctx.Err()
		}
		return "", errors.New("local Whisper inference failed")
	}
	return strings.TrimSpace(output.String()), nil
}
