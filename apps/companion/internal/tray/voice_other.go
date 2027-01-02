//go:build !darwin

package tray

import (
	"context"
	"errors"
)

func PushToTalk(ctx context.Context, ready func(error), begin func() bool, finish func([]byte, error), interrupt func()) {
	ready(errors.New("global voice commands require macOS"))
}

func EndVoiceCommand(context.Context)    {}
func CancelVoiceCommand(context.Context) {}
func VoiceLevel() float64                { return 0 }
