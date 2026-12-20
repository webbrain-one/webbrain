package tray

import (
	"context"
	"errors"
	"sync"
	"sync/atomic"
	"time"
	"unsafe"

	"github.com/ebitengine/purego"
	"github.com/ebitengine/purego/objc"
)

// Only register one Carbon shortcut. No event tap, keyboard monitoring, or
// Accessibility permission is needed to capture a push-to-talk gesture.
const (
	hotKeyID     = uint64(1<<32 | 0x57424356) // EventHotKeyID { 'WBCV', 1 } on little endian
	hotKeyDown   = 5
	hotKeyUp     = 6
	keyClass     = 0x6b657962 // 'keyb'
	maxRecording = 60 * time.Second
)

var (
	errMic     = errors.New("allow microphone access in System Settings → Privacy & Security")
	errOpen    = errors.New("could not open the microphone")
	errKey     = errors.New("Control Shift Space is unavailable")
	errTimeout = errors.New("recording cancelled at 60 seconds")
)

type eventType struct{ Class, Kind uint32 }

// AudioStreamBasicDescription, AudioQueueBuffer prefix (AudioToolbox.h).
type pcmFormat struct {
	rate                                                                       float64
	id, flags, bytesPacket, framesPacket, bytesFrame, channels, bits, reserved uint32
}
type audioBuffer struct {
	capacity uint32
	data     *byte
	size     uint32
}

type nativeVoice struct {
	target                     func() uintptr
	install                    func(uintptr, uintptr, uint32, *eventType, uintptr, *uintptr) int32
	remove                     func(uintptr) int32
	register                   func(uint32, uint32, uint64, uintptr, uint32, *uintptr) int32
	unregister                 func(uintptr) int32
	eventKind                  func(uintptr) uint32
	parameter                  func(uintptr, uint32, uint32, uintptr, uintptr, uintptr, *uint64) int32
	input                      func(*pcmFormat, uintptr, uintptr, uintptr, uintptr, uint32, *uintptr) int32
	allocate                   func(uintptr, uint32, **audioBuffer) int32
	enqueue                    func(uintptr, *audioBuffer, uint32, uintptr) int32
	start                      func(uintptr, uintptr) int32
	dispose                    func(uintptr, bool) int32
	keyCallback, audioCallback uintptr
}

var loadVoice = sync.OnceValues(func() (*nativeVoice, error) {
	system := func(name string) (uintptr, error) {
		return purego.Dlopen("/System/Library/Frameworks/"+name+".framework/"+name, purego.RTLD_NOW|purego.RTLD_GLOBAL)
	}
	carbon, err := system("Carbon")
	if err != nil {
		return nil, err
	}
	audio, err := system("AudioToolbox")
	if err != nil {
		return nil, err
	}
	if _, err = system("AVFoundation"); err != nil {
		return nil, err
	}
	n := new(nativeVoice)
	purego.RegisterLibFunc(&n.target, carbon, "GetApplicationEventTarget")
	purego.RegisterLibFunc(&n.install, carbon, "InstallEventHandler")
	purego.RegisterLibFunc(&n.remove, carbon, "RemoveEventHandler")
	purego.RegisterLibFunc(&n.register, carbon, "RegisterEventHotKey")
	purego.RegisterLibFunc(&n.unregister, carbon, "UnregisterEventHotKey")
	purego.RegisterLibFunc(&n.eventKind, carbon, "GetEventKind")
	purego.RegisterLibFunc(&n.parameter, carbon, "GetEventParameter")
	purego.RegisterLibFunc(&n.input, audio, "AudioQueueNewInput")
	purego.RegisterLibFunc(&n.allocate, audio, "AudioQueueAllocateBuffer")
	purego.RegisterLibFunc(&n.enqueue, audio, "AudioQueueEnqueueBuffer")
	purego.RegisterLibFunc(&n.start, audio, "AudioQueueStart")
	purego.RegisterLibFunc(&n.dispose, audio, "AudioQueueDispose")
	n.keyCallback = purego.NewCallback(handleHotKey)
	n.audioCallback = purego.NewCallback(collectAudio)
	return n, nil
})

type shortcut struct {
	*nativeVoice
	ctx          context.Context
	ready        func(error)
	begin        func() bool
	finish       func([]byte, error)
	handler, key uintptr
	clip         *recording
}

var current *shortcut // main thread only
var audioInput atomic.Pointer[recording]

type recording struct {
	native *nativeVoice
	queue  uintptr
	timer  *time.Timer
	mu     sync.Mutex
	pcm    []byte
	failed bool
}

// PushToTalk starts from a tray click or authenticated panel gesture. The system prompt
// must run in the signed Companion bundle with NSMicrophoneUsageDescription.
// Releasing the registration, including during permission UI, disarms it.
func PushToTalk(ctx context.Context, ready func(error), begin func() bool, finish func([]byte, error)) {
	s := &shortcut{ctx: ctx, ready: ready, begin: begin, finish: finish}
	onMain(func() {
		if ctx.Err() != nil {
			return
		}
		if current != nil {
			current.close()
		}
		current = s
		context.AfterFunc(ctx, func() {
			onMain(func() {
				if current == s {
					s.close()
				}
			})
		})
		bundle := cls("NSBundle").Send(sel("mainBundle"))
		if bundle.Send(sel("objectForInfoDictionaryKey:"), nsString("NSMicrophoneUsageDescription")) == 0 {
			ready(errors.New("install the packaged Companion app for global voice commands"))
			return
		}
		n, err := loadVoice()
		if err != nil {
			ready(err)
			return
		}
		s.nativeVoice = n
		device := cls("AVCaptureDevice")
		audio := nsString("soun")
		switch device.Send(sel("authorizationStatusForMediaType:"), audio) {
		case 3:
			s.registerShortcut()
		case 0:
			cb := objc.NewBlock(func(b objc.Block, granted bool) {
				defer b.Release()
				onMain(func() {
					if current != s || ctx.Err() != nil {
						return
					}
					if !granted {
						ready(errMic)
						return
					}
					s.registerShortcut()
				})
			})
			device.Send(sel("requestAccessForMediaType:completionHandler:"), audio, cb)
		default:
			ready(errMic)
		}
	})
}

func (s *shortcut) registerShortcut() {
	events := [2]eventType{{keyClass, hotKeyDown}, {keyClass, hotKeyUp}}
	target := s.target()
	if s.install(target, s.keyCallback, 2, &events[0], 0, &s.handler) != 0 ||
		s.register(49, 1<<12|1<<9, hotKeyID, target, 0, &s.key) != 0 { // Space, Control + Shift
		s.close()
		s.ready(errKey)
		return
	}
	s.ready(nil)
}

func (s *shortcut) close() {
	current = nil
	if s.clip != nil {
		s.stop(context.Canceled)
	}
	if s.key != 0 {
		_ = s.unregister(s.key)
	}
	if s.handler != 0 {
		_ = s.remove(s.handler)
	}
}

func handleHotKey(_ uintptr, event uintptr, _ uintptr) int32 {
	s := current
	var id uint64
	if s == nil || s.ctx.Err() != nil || s.parameter(event, 0x2d2d2d2d, 0x686b6964, 0, 8, 0, &id) != 0 || id != hotKeyID {
		return -9874 // eventNotHandledErr
	}
	switch s.eventKind(event) {
	case hotKeyDown:
		if s.clip == nil && s.begin() {
			s.record()
		}
	case hotKeyUp:
		if s.clip != nil {
			s.stop(nil)
		}
	}
	return 0
}

func (s *shortcut) record() {
	format := pcmFormat{rate: 16000, id: 0x6c70636d, flags: 4 | 8, bytesPacket: 2, framesPacket: 1, bytesFrame: 2, channels: 1, bits: 16}
	r := &recording{native: s.nativeVoice, pcm: make([]byte, 0, 60*32000)}
	if s.input(&format, s.audioCallback, 0, 0, 0, 0, &r.queue) != 0 {
		s.finish(nil, errOpen)
		return
	}
	s.clip = r
	audioInput.Store(r)
	for range 3 {
		var buf *audioBuffer
		if s.allocate(r.queue, 640, &buf) != 0 || s.enqueue(r.queue, buf, 0, 0) != 0 {
			s.stop(errOpen)
			return
		}
	}
	if s.start(r.queue, 0) != 0 {
		s.stop(errOpen)
		return
	}
	statusItem.Send(sel("button")).Send(sel("setTitle:"), nsString(" ●"))
	r.timer = time.AfterFunc(maxRecording, func() {
		onMain(func() {
			if s.clip == r {
				s.stop(errTimeout)
			}
		})
	})
}

// Called on an AudioQueue thread. Audio stays in RAM, bounded even when
// macOS does not deliver key-up (sleep, switching users or changing inputs).
func collectAudio(_ uintptr, queue uintptr, buf *audioBuffer, _ uintptr, _ uint32, _ uintptr) {
	r := audioInput.Load()
	if r == nil || queue != r.queue {
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	if buf.size > buf.capacity || buf.size%2 != 0 || buf.data == nil || len(r.pcm)+int(buf.size) > cap(r.pcm) {
		r.failed = true
		return
	}
	r.pcm = append(r.pcm, unsafe.Slice(buf.data, int(buf.size))...)
	if audioInput.Load() == r && r.native.enqueue(queue, buf, 0, 0) != 0 {
		r.failed = true
	}
}

func (s *shortcut) stop(err error) {
	r := s.clip
	s.clip = nil
	if r.timer != nil {
		r.timer.Stop()
	}
	audioInput.Store(nil)
	_ = s.dispose(r.queue, true)
	statusItem.Send(sel("button")).Send(sel("setTitle:"), nsString(""))
	r.mu.Lock()
	defer r.mu.Unlock()
	if err == nil && r.failed {
		err = errOpen
	}
	s.finish(r.pcm, err)
}
