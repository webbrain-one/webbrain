//go:build !darwin

package tray

func loadLiveAudio() (liveBridge, error) { return liveBridge{}, errLiveAudio }
