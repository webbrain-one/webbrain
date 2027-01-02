//go:build !windows || (!amd64 && !arm64)

package main

func terminalHelper([]string) (bool, error) { return false, nil }
