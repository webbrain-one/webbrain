package tray

import (
	"context"
	"errors"
	"runtime"

	"github.com/ebitengine/purego/objc"
)

// RecordTerminal shares the native microphone queue and peak limits with
// the tray. This process has no global hotkeys, status item or AppKit loop.
func RecordTerminal(ctx context.Context, wait func(context.Context) error) ([]byte, error) {
	n, err := loadVoice()
	if err != nil {
		return nil, errOpen
	}
	// An autorelease pool must be drained on its creating thread.
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	bundle := cls("NSBundle").Send(sel("mainBundle"))
	if bundle.Send(sel("objectForInfoDictionaryKey:"), nsString("NSMicrophoneUsageDescription")) == 0 {
		return nil, errors.New("use the packaged WebBrain Companion app")
	}
	device := cls("AVCaptureDevice")
	audio := nsString("soun")
	switch device.Send(sel("authorizationStatusForMediaType:"), audio) {
	case 3:
	case 0:
		granted := make(chan bool, 1)
		cb := objc.NewBlock(func(b objc.Block, ok bool) {
			defer b.Release()
			granted <- ok
		})
		device.Send(sel("requestAccessForMediaType:completionHandler:"), audio, cb)
		select {
		case ok := <-granted:
			if !ok {
				return nil, errMic
			}
			// The permission sheet can outlive the original gesture.
			return nil, errors.New("microphone allowed, press the shortcut again to dictate")
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	default:
		return nil, errMic
	}
	return recordClip(ctx, n, wait)
}

func recordClip(ctx context.Context, device *nativeVoice, wait func(context.Context) error) ([]byte, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	var clip []byte
	var failure error
	s := &shortcut{nativeVoice: device, finish: func(data []byte, err error) {
		clip, failure = data, err
	}}
	s.record()
	if failure == nil {
		// Unlike the tray timer, this timeout needs no AppKit event loop.
		recording, stop := context.WithTimeout(ctx, maxRecording)
		defer stop()
		err := wait(recording)
		if recording.Err() == context.DeadlineExceeded {
			err = errTimeout
		} else if recording.Err() != nil {
			err = recording.Err()
		}
		s.stop(err)
	}
	return clip, failure
}
