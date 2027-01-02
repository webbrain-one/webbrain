//go:build windows && (amd64 || arm64)

package tray

import (
	"context"
	"errors"
	"runtime"
	"sync/atomic"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

// One bounded input block. WAVEFORMATEX and WAVEHDR on 64-bit Windows.
type pcmFormat struct {
	tag, channels      uint16
	rate, bytes        uint32
	align, bits, extra uint16
}

type waveHeader struct {
	data             *byte
	length, recorded uint32
	user             uintptr
	flags, loops     uint32
	next, reserved   uintptr
}

var (
	winMM         = windows.NewLazySystemDLL("winmm.dll")
	waveOpen      = winMM.NewProc("waveInOpen")
	wavePrepare   = winMM.NewProc("waveInPrepareHeader")
	waveAdd       = winMM.NewProc("waveInAddBuffer")
	waveStart     = winMM.NewProc("waveInStart")
	waveReset     = winMM.NewProc("waveInReset")
	waveUnprepare = winMM.NewProc("waveInUnprepareHeader")
	waveClose     = winMM.NewProc("waveInClose")

	errMicrophone     = errors.New("Check your microphone and allow desktop apps to use it in Windows Settings.")
	errRecordingLimit = errors.New("Recording cancelled after 60 seconds.")
	// If a broken driver refuses to return our only input block, keep that
	// memory pinned until exit and do not attempt to record again.
	stuckInput atomic.Pointer[runtime.Pinner]
)

// RecordDictation records 16 kHz mono signed PCM only until release. Cancellation,
// timeout and device errors discard the entire clip. WinMM owns the input
// memory from AddBuffer until Reset returns it and Unprepare succeeds.
func RecordDictation(ctx context.Context, released <-chan struct{}) ([]byte, error) {
	select {
	case <-ctx.Done():
		return nil, ctx.Err()
	case <-released:
		return nil, context.Canceled
	default:
	}
	if stuckInput.Load() != nil {
		return nil, errMicrophone
	}
	const bytesPerSecond = 16000 * 2
	fmt := pcmFormat{tag: 1, channels: 1, rate: 16000, bytes: bytesPerSecond, align: 2, bits: 16}
	var device uintptr
	if rc, _, _ := waveOpen.Call(uintptr(unsafe.Pointer(&device)), 0xffffffff, uintptr(unsafe.Pointer(&fmt)), 0, 0, 0); rc != 0 {
		return nil, errMicrophone
	}
	defer waveClose.Call(device)
	pcm := make([]byte, 60*bytesPerSecond)
	hdr := &waveHeader{data: &pcm[0], length: uint32(len(pcm))}
	pins := new(runtime.Pinner)
	pins.Pin(hdr)
	pins.Pin(hdr.data)
	header := func(proc *windows.LazyProc) bool {
		rc, _, _ := proc.Call(device, uintptr(unsafe.Pointer(hdr)), unsafe.Sizeof(*hdr))
		return rc == 0
	}
	if !header(wavePrepare) {
		pins.Unpin()
		return nil, errMicrophone
	}
	var err error
	if !header(waveAdd) {
		err = errMicrophone
	} else {
		select {
		case <-ctx.Done():
			err = ctx.Err()
		case <-released:
			err = context.Canceled
		default:
			if rc, _, _ := waveStart.Call(device); rc != 0 {
				err = errMicrophone
			} else {
				select {
				case <-released:
				case <-ctx.Done():
					err = ctx.Err()
				case <-time.After(60 * time.Second):
					err = errRecordingLimit
				}
			}
		}
	}
	if rc, _, _ := waveReset.Call(device); rc != 0 {
		err = errMicrophone
	}
	if !header(waveUnprepare) {
		stuckInput.Store(pins)
		return nil, errMicrophone
	}
	pins.Unpin()
	if err != nil {
		return nil, err
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	if hdr.recorded >= uint32(len(pcm)) {
		return nil, errRecordingLimit
	}
	return pcm[:hdr.recorded], nil
}
