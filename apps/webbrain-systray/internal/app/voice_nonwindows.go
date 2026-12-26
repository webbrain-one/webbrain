//go:build !windows || (!amd64 && !arm64)

package app

func (*App) startWindowsDictation(*voiceSession) {}
