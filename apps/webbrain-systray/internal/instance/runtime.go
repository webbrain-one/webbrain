package instance

import (
	"encoding/json"
	"os"

	"github.com/esokullu/webbrain-systray/internal/paths"
)

// Runtime belongs to the lock holder. Only the terminal server accepts
// commands from a second process. Its local password expires at shutdown.
type Runtime struct {
	PID    int    `json:"pid"`
	Port   int    `json:"port"`
	CLIKey string `json:"cli_key,omitempty"`
}

func ReadRuntime() (Runtime, error) {
	var r Runtime
	data, err := os.ReadFile(paths.Runtime())
	if err != nil {
		return r, err
	}
	err = json.Unmarshal(data, &r)
	return r, err
}

func WriteRuntime(port int, cliKey string) error {
	// Always create a fresh, private file, even after an interrupted run.
	f, err := os.CreateTemp(paths.Config(), ".runtime-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	err = json.NewEncoder(f).Encode(Runtime{PID: os.Getpid(), Port: port, CLIKey: cliKey})
	closeErr := f.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(f.Name(), paths.Runtime())
}
