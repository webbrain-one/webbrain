//go:build !darwin

package desktop

func newPilot() (pilot, error) { return nil, errUnavailable }
