//go:build !darwin

package tray

import (
	"context"
	"errors"
)

func PushToTalk(ctx context.Context, ready func(error), begin func() bool, finish func([]byte, error)) {
	ready(errors.New("global voice commands require macOS"))
}
