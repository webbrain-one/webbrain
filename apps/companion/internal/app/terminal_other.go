//go:build !darwin

package app

import (
	"context"
	"errors"
	"io"
	"os"
)

func TerminalDictation(context.Context, *os.File, io.Writer, io.Writer) error {
	return errors.New("terminal dictation requires the macOS app")
}
