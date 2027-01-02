package tray

import (
	"context"
	"encoding/json"
	"errors"
	"sync"
	"time"
)

// The native bridge never calls into Go on an audio or AppKit thread.
type liveBridge struct {
	begin  func(int32) uintptr
	read   func(uintptr, *byte) int32
	action func(uintptr) int32
	speak  func(uintptr, string)
	card   func(uintptr, string, string, int32)
	result func(uintptr, string)
	close  func(uintptr)
}

type LiveAudio struct {
	mu     sync.Mutex
	lib    liveBridge
	handle uintptr
}

type ResultCard struct {
	Chart  bool     `json:"chart"`
	Labels []string `json:"labels"`
	Values []uint64 `json:"values"`
}

func (a *LiveAudio) Show(card ResultCard) error {
	data, err := json.Marshal(card)
	if err != nil {
		return err
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.handle == 0 {
		return errLiveAudio
	}
	a.lib.result(a.handle, string(data))
	return nil
}

func (a *LiveAudio) Speak(text string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.handle != 0 {
		a.lib.speak(a.handle, text)
	}
}

func (a *LiveAudio) Card(line, detail string, paused bool) {
	a.mu.Lock()
	defer a.mu.Unlock()
	var flag int32
	if paused {
		flag = 1
	}
	if a.handle != 0 {
		a.lib.card(a.handle, line, detail, flag)
	}
}

var errLiveAudio = errors.New("Live Voice requires the macOS Companion app with LiveAudio installed")

// CheckLiveAudio verifies the packaged bridge before any network connection
// or model download. Loading the library does not access audio devices.
func CheckLiveAudio() error {
	_, err := loadLiveAudio()
	return err
}

func (a *LiveAudio) Capture(ctx context.Context, language string, ready func(), frame func([]byte) error, button func(string), refresh func()) error {
	lib, err := loadLiveAudio()
	if err != nil {
		return err
	}
	return a.capture(ctx, lib, language, ready, frame, button, refresh)
}

func (a *LiveAudio) capture(ctx context.Context, lib liveBridge, language string, ready func(), frame func([]byte) error, button func(string), refresh func()) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	var tr int32
	if language == "tr" {
		tr = 1
	}
	handle := lib.begin(tr)
	if handle == 0 {
		return errLiveAudio
	}
	a.mu.Lock()
	a.handle, a.lib = handle, lib
	a.mu.Unlock()
	defer func() {
		a.mu.Lock()
		a.handle = 0
		lib.close(handle)
		a.mu.Unlock()
	}()
	tick := time.NewTicker(10 * time.Millisecond)
	defer tick.Stop()
	started := false
	var updated, last time.Time
	buf := make([]byte, 640)
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case now := <-tick.C:
			if op := lib.action(handle); op > 0 && op <= 5 {
				button([...]string{"", "pause", "resume", "stop", "end", "queue"}[op])
			}
			if ctx.Err() != nil {
				return ctx.Err()
			}
			if now.Sub(updated) >= 150*time.Millisecond {
				refresh()
				updated = now
			}
			for range 12 {
				n := lib.read(handle, &buf[0])
				if n == -1 { // do not time out the permission prompt
					break
				}
				if n == 0 {
					if last.IsZero() {
						last = now
					}
					if now.Sub(last) > 3*time.Second {
						return errors.New("Live Voice microphone disconnected")
					}
					break
				}
				if n == -2 {
					return errors.New("allow microphone access in System Settings → Privacy & Security")
				}
				if n != 320 {
					return errors.New("Live Voice lost the microphone or echo cancellation. Check audio devices and try again")
				}
				if !started {
					started = true
					ready()
				}
				last = now
				if err := frame(buf); err != nil {
					return err
				}
				buf = make([]byte, 640)
			}
		}
	}
}
