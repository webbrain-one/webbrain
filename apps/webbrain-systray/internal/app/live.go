package app

import (
	"context"
	"crypto/rand"
	"encoding/binary"
	"errors"
	"net/http"
	"runtime"
	"sync"
	"time"

	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/minilive"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/esokullu/webbrain-systray/internal/tray"
	"github.com/gin-gonic/gin"
)

type liveStart struct {
	Consent  bool   `json:"consent"`
	Mode     string `json:"mode"`
	Language string `json:"language"`
	Port     int    `json:"port"`
}

func (r liveStart) valid() bool {
	return r.Consent && (r.Language == "en" || r.Language == "tr") &&
		(r.Mode == "tiny" || (r.Mode == "mini" && r.Port > 0 && r.Port <= 65535))
}

func (a *App) liveSession() *voiceSession {
	a.voice.mu.Lock()
	defer a.voice.mu.Unlock()
	s := a.voice.active
	if s == nil || s.live == nil || s.ctx.Err() != nil {
		return nil
	}
	return s
}

// Only the authenticated loopback panel can opt in, edit or approve. Raw
// speech, local AX labels and proposals never enter the global snapshot.
func (a *App) liveRoutes(panel *gin.RouterGroup) {
	live := panel.Group("/voice/live", func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 8192)
		c.Next()
	})
	live.GET("/state", func(c *gin.Context) {
		if s := a.liveSession(); s != nil {
			c.JSON(200, s.live.snapshot())
			return
		}
		c.JSON(200, gin.H{"id": ""})
	})
	live.POST("/start", func(c *gin.Context) {
		var req liveStart
		if c.ShouldBindJSON(&req) != nil || !req.valid() {
			fail(c, 400, errors.New("choose a Live Voice mode and language and confirm microphone access"))
			return
		}
		if err := a.startLive(req); err != nil {
			fail(c, 409, err)
			return
		}
		c.JSON(200, gin.H{"ok": true})
	})
	live.POST("/control", func(c *gin.Context) {
		var req liveControl
		if c.ShouldBindJSON(&req) != nil || req.ID == "" {
			fail(c, 400, errLiveControl)
			return
		}
		s := a.liveSession()
		if s == nil || req.ID != s.live.state.ID {
			fail(c, 409, errLiveControl)
			return
		}
		if req.Action == "end" {
			s.stop()
		} else if err := s.live.control(req); err != nil {
			fail(c, 409, err)
			return
		}
		c.JSON(200, gin.H{"ok": true})
	})
}

func (a *App) startLive(req liveStart) error {
	if a.Headless || runtime.GOOS != "darwin" || !req.valid() {
		return errors.New("use the macOS Companion app for Live Voice")
	}
	if err := tray.CheckLiveAudio(); err != nil {
		return err
	}
	v := &a.voice
	v.setup.Lock()
	defer v.setup.Unlock()
	v.mu.Lock()
	if v.active != nil || a.Speech.Busy() {
		v.mu.Unlock()
		return speech.ErrBusy
	}
	prefs := a.Store.Get()
	if req.Mode == "tiny" && (prefs.VoiceModel != compass.ModelID || !compass.ValidGuid(prefs.CompassGuid)) {
		v.mu.Unlock()
		return errors.New("choose WebBrain Compass as the voice model first")
	}
	ctx, cancel := context.WithCancel(a.ctx)
	audio := new(tray.LiveAudio)
	s := &voiceSession{ctx: ctx, stop: cancel, live: newLive(ctx, rand.Text(), req.Mode, req.Language, audio.Speak)}
	s.live.show = audio.Show
	v.active, v.phase, v.failure = s, "starting", ""
	v.mu.Unlock()
	a.changed()
	go a.runLive(s, req, prefs, audio)
	return nil
}

func (a *App) runLive(s *voiceSession, req liveStart, prefs settings.Settings, audio *tray.LiveAudio) {
	ctx, l := s.ctx, s.live
	// Start capturing only after the recognizer/loopback server is ready.
	// Both directions are bounded. A stalled peer cannot cause replay of
	// arbitrarily old microphone input.
	frames := make(chan []byte, 50)
	ready := make(chan struct{})
	done := make(chan error, 1)
	go func() {
		started := func() { close(ready) }
		if req.Mode == "mini" {
			done <- minilive.Run(ctx, req.Port, frames, started, l.miniSpeak, l.propose, func() { _ = l.control(liveControl{Action: "stop"}) }, l.miniTurn)
		} else {
			done <- a.Speech.LiveTiny(ctx, req.Language, frames, started, l.hear)
		}
		s.stop()
	}()
	var workers sync.WaitGroup
	var audioErr error
	select {
	case <-ctx.Done():
	case <-ready:
		workers.Go(func() {
			l.worker(func(ctx context.Context, job liveJob) error { return a.executeLive(ctx, s, job, prefs) })
		})

		var gate speechGate
		var captured int
		frame := func(pcm []byte) error {
			if gate.activity(pcm) {
				l.onset(captured / minilive.PCMUnitBytes)
			}
			captured += len(pcm)
			select {
			case frames <- pcm:
				return nil
			case <-ctx.Done():
				return ctx.Err()
			default:
				return errors.New("Live Voice could not keep up with the microphone. Use the native Companion build")
			}
		}
		button := func(action string) {
			switch action {
			case "end":
				s.stop()
			case "queue":
				if a.OpenPanel != nil {
					go a.OpenPanel("speech")
				}
			default:
				_ = l.control(liveControl{Action: action})
			}
		}
		audioErr = audio.Capture(ctx, req.Language, func() {
			a.voicePhase(s, "listening", nil)
			workers.Go(func() { _ = desktop.WatchPoints(ctx, l.selection) })
		}, frame, button, func() { audio.Card(l.card()) })
		s.stop()
	}
	err := <-done
	workers.Wait()
	if audioErr != nil && !errors.Is(audioErr, context.Canceled) {
		err = audioErr
	}
	a.voicePhase(s, "", err)
}

// A fast local gate on the echo-cancelled PCM only interrupts or delays.
// It never creates a task. Require 60ms above the noise floor before
// interrupting, then renew the dispatch hold during sustained speech.
type speechGate struct {
	loud int
	last time.Time
}

func (g *speechGate) activity(pcm []byte) bool {
	var energy int64
	for len(pcm) >= 2 {
		x := int64(int16(binary.LittleEndian.Uint16(pcm)))
		energy += x * x
		pcm = pcm[2:]
	}
	if energy < 320*500*500 {
		g.loud = 0
		return false
	}
	g.loud++
	if g.loud >= 3 && (g.loud == 3 || time.Since(g.last) > 300*time.Millisecond) {
		g.last = time.Now()
		return true
	}
	return false
}
