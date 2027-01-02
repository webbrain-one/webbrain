package tray

import (
	"os"
	"path/filepath"
	"sync"

	"github.com/ebitengine/purego"
)

// Never search the working directory, PATH or an environment override.
var loadLiveAudio = sync.OnceValues(func() (liveBridge, error) {
	exe, err := os.Executable()
	if err != nil {
		return liveBridge{}, errLiveAudio
	}
	// A launch through /tmp, a mounted volume alias or a symlink to the
	// app must still resolve libraries relative to the actual executable.
	exe, err = filepath.EvalSymlinks(exe)
	if err != nil || filepath.Base(filepath.Dir(exe)) != "MacOS" {
		return liveBridge{}, errLiveAudio
	}
	contents := filepath.Dir(filepath.Dir(exe))
	if filepath.Base(contents) != "Contents" {
		return liveBridge{}, errLiveAudio
	}
	path := filepath.Join(contents, "Frameworks", "LiveAudio.dylib")
	if clean, err := filepath.EvalSymlinks(path); err != nil || clean != path {
		return liveBridge{}, errLiveAudio
	}
	handle, err := purego.Dlopen(path, purego.RTLD_NOW|purego.RTLD_LOCAL)
	if err != nil {
		return liveBridge{}, errLiveAudio
	}
	return bindLiveAudio(handle)
})

func bindLiveAudio(handle uintptr) (liveBridge, error) {
	var lib liveBridge
	for name, dest := range map[string]any{
		"begin": &lib.begin, "read": &lib.read, "action": &lib.action,
		"speak": &lib.speak, "card": &lib.card, "close": &lib.close, "result": &lib.result,
	} {
		addr, err := purego.Dlsym(handle, "wb_live_"+name)
		if err != nil {
			return liveBridge{}, errLiveAudio
		}
		purego.RegisterFunc(dest, addr)
	}
	return lib, nil
}
