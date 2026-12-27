//go:build !linux

package main

import (
	"context"
	"errors"
	"io"
)

func installService(context.Context, io.Reader, io.Writer) error {
	return errors.New("wbc install currently supports Linux with systemd")
}

func notifyReady() error { return nil }
