//go:build !darwin || !arm64

package speech

import "errors"

func Worker() error { return errors.New("this platform uses whisper-cli") }
