package app

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"slices"
	"time"

	"github.com/esokullu/webbrain-systray/internal/access"
	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/desktop"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/gin-gonic/gin"
)

type delivery struct {
	accepted chan bool
	ctx      context.Context
	session  *voiceSession
	command  voiceCommand
}

type voiceReceiver struct {
	command  chan delivery
	revoked  chan struct{}
	nonce    string
	reviewed chan bool
}

func (a *App) voiceRoutes(e *gin.Engine, panel *gin.RouterGroup) {
	e.GET("/v1/voice/commands", access.Local, guardExtension, a.pollVoice)
	a.liveRoutes(panel)
	panel.PATCH("/voice/models", a.updateVoiceModels)
	panel.POST("/voice/enable", func(c *gin.Context) {
		if err := a.enableVoice(); err != nil {
			fail(c, http.StatusConflict, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	panel.POST("/voice/disable", func(c *gin.Context) {
		a.disableVoice()
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	panel.POST("/voice/pair", func(c *gin.Context) {
		key := settings.NewVoiceKey()
		if err := a.setVoiceKey(key); err != nil {
			fail(c, http.StatusInternalServerError, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"key": key})
	})
	panel.POST("/voice/unpair", func(c *gin.Context) {
		if err := a.setVoiceKey(""); err != nil {
			fail(c, http.StatusInternalServerError, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
}

// Only validate the choices being changed. A disconnected model must not
// prevent turning off either feature or updating the other model.
func (a *App) updateVoiceModels(c *gin.Context) {
	var req struct {
		Model       *string `json:"model"`
		VisionModel *string `json:"vision_model"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || (req.Model == nil && req.VisionModel == nil) {
		fail(c, http.StatusBadRequest, errors.New("expected a voice model setting"))
		return
	}
	a.mu.Lock()
	available := func(id *string) bool {
		// Native Compass requests don't need the optional proxy upstream.
		return id == nil || *id == "" || *id == compass.ModelID ||
			(desktop.ValidModelName(*id) && slices.Contains(a.models, *id))
	}
	valid := available(req.Model) && available(req.VisionModel)
	a.mu.Unlock()
	if !valid {
		fail(c, http.StatusBadRequest, errors.New("choose an available model or turn it off"))
		return
	}
	// Don't change who can receive a command between recording and review.
	v := &a.voice
	v.mu.Lock()
	if (v.active != nil && v.active.live != nil) || v.phase == "recording" || v.phase == "processing" {
		v.mu.Unlock()
		fail(c, http.StatusConflict, errors.New("finish the current voice command first"))
		return
	}
	_, err := a.Store.Update(func(s *settings.Settings) {
		if req.Model != nil {
			s.VoiceModel = *req.Model
		}
		if req.VisionModel != nil {
			s.VoiceVisionModel = *req.VisionModel
		}
	})
	v.mu.Unlock()
	if err != nil {
		fail(c, http.StatusInternalServerError, err)
		return
	}
	a.changed()
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// Pairing is a local, panel-only operation. Never send the voice key via
// discovery, panel events, or browser polling, even on loopback.
func (a *App) setVoiceKey(key string) error {
	v := &a.voice
	v.mu.Lock()
	if key != "" && v.active != nil && v.active.live != nil {
		v.mu.Unlock()
		return errors.New("end Live Voice before pairing")
	}
	_, err := a.Store.Update(func(s *settings.Settings) { s.VoiceKey = key })
	if err == nil {
		if v.receiver != nil {
			close(v.receiver.revoked)
			v.receiver = nil
		}
		if s := v.active; s != nil && s.review != nil {
			close(s.review.revoked)
			s.review = nil
		}
		v.nonces = nil
	}
	v.mu.Unlock()
	a.changed()
	return err
}

func voiceMAC(key, payload string) string {
	h := hmac.New(sha256.New, []byte(key))
	h.Write([]byte(payload))
	return hex.EncodeToString(h.Sum(nil))
}

var voiceNonce = regexp.MustCompile("^[0-9a-f]{32}$")
var voiceReceipt = regexp.MustCompile("^[0-9a-f]{32}:(ready|stopped)$")

func (a *App) pollVoice(c *gin.Context) {
	v := &a.voice
	nonce := c.GetHeader("X-WebBrain-Voice-Nonce")
	sig := c.GetHeader("X-WebBrain-Voice-MAC")
	receipt := c.GetHeader("X-WebBrain-Voice-Review")
	payload := "poll:" + nonce
	if receipt != "" {
		if !voiceReceipt.MatchString(receipt) {
			c.Status(http.StatusUnauthorized)
			return
		}
		payload += ":" + receipt
	}
	v.mu.Lock()
	key := a.Store.Get().VoiceKey
	if key == "" || !voiceNonce.MatchString(nonce) || !hmac.Equal([]byte(sig), []byte(voiceMAC(key, payload))) {
		v.mu.Unlock()
		c.Status(http.StatusUnauthorized)
		return
	}
	if _, used := v.nonces[nonce]; used || v.receiver != nil {
		v.mu.Unlock()
		c.Status(http.StatusConflict)
		return
	}
	if v.nonces == nil {
		v.nonces = make(map[string]struct{})
	}
	// Bound memory even if a paired client is broken and polls in a tight
	// loop. Keep consumed nonces for the lifetime of this process/pairing.
	if len(v.nonces) >= 65536 {
		v.mu.Unlock()
		c.Status(http.StatusTooManyRequests)
		return
	}
	v.nonces[nonce] = struct{}{}
	r := &voiceReceiver{command: make(chan delivery), revoked: make(chan struct{}), nonce: nonce}
	v.receiver = r
	// Register the next receiver before releasing the serial worker. A
	// reconnect or an older extension can't claim that a review succeeded.
	if s := v.active; s != nil && s.review != nil {
		prev := s.review
		s.review = nil
		prev.reviewed <- receipt == prev.nonce+":ready"
	}
	if s := v.active; s != nil && s.nextPoll != nil {
		close(s.nextPoll)
		s.nextPoll = nil
	}
	v.mu.Unlock()
	defer func() {
		v.mu.Lock()
		if v.receiver == r {
			v.receiver = nil
		}
		v.mu.Unlock()
	}()
	select {
	case <-a.ctx.Done():
	case <-c.Request.Context().Done():
	case <-r.revoked:
		c.Status(http.StatusUnauthorized)
	case <-time.After(20 * time.Second):
		c.Status(http.StatusNoContent)
	case d := <-r.command:
		reply := struct {
			voiceCommand
			Review string `json:"review,omitempty"`
		}{voiceCommand: d.command}
		v.mu.Lock()
		allowed := v.receiver == r && v.active == d.session && d.session.ctx.Err() == nil && d.ctx.Err() == nil
		if allowed && d.session.live != nil {
			// Detach the spent receiver before waking the queue. The extension
			// waits up to one second before polling again after a fast dispatch.
			v.receiver = nil
			d.session.nextPoll = make(chan struct{})
			d.session.pollUntil = time.Now().Add(1500 * time.Millisecond)
			if d.command.Type == "ask" || d.command.Type == "act" {
				reply.Review = nonce
				r.reviewed = make(chan bool, 1)
				d.session.review = r
			}
		}
		v.mu.Unlock()
		d.accepted <- allowed
		if !allowed {
			c.Status(http.StatusNoContent)
			return
		}
		raw, _ := json.Marshal(reply)
		c.Header("Access-Control-Expose-Headers", "X-WebBrain-Voice-MAC")
		c.Header("X-WebBrain-Voice-MAC", voiceMAC(key, "reply:"+nonce+":"+string(raw)))
		c.Data(http.StatusOK, "application/json; charset=utf-8", raw)
	}
}

// A disconnected browser must not receive stale commands when it reconnects.
// Only a live authenticated poll can receive a command. Live Voice edits
// are bound to an existing queue item and require separate approval.
func (a *App) sendVoice(ctx context.Context, s *voiceSession, cmd voiceCommand) error {
	v := &a.voice
	v.mu.Lock()
	r := v.receiver
	wait, delay := s.nextPoll, time.Until(s.pollUntil)
	v.mu.Unlock()
	if r == nil && wait != nil && delay > 0 {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(delay):
		case <-wait:
			v.mu.Lock()
			r = v.receiver
			v.mu.Unlock()
		}
	}
	if r == nil {
		return errors.New("no paired browser listening")
	}
	accepted := make(chan bool, 1)
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-r.revoked:
		return errors.New("browser unpaired")
	case <-time.After(time.Second):
		return errors.New("browser disconnected")
	case r.command <- delivery{accepted: accepted, ctx: ctx, session: s, command: cmd}:
		// Keep the command context alive through the receiver's final check.
		if !<-accepted {
			return context.Canceled
		}
		if r.reviewed == nil {
			return nil
		}
	}
	// Delivery is not review. While this request owns the worker, later
	// jobs remain editable in Pending. Never resubmit an uncertain command.
	l := s.live
	l.mu.Lock()
	if ctx.Err() == nil {
		l.state.Last = l.label("Waiting for browser review", "Tarayıcı onayı bekleniyor")
	}
	l.mu.Unlock()
	defer func() {
		v.mu.Lock()
		if s.review == r {
			s.review = nil
		}
		v.mu.Unlock()
	}()
	select {
	case <-ctx.Done():
		// Speech onset can also cancel the worker. The panel may still
		// own the first request, so don't drain the remaining queue.
		l.mu.Lock()
		if len(l.state.Pending) > 0 {
			l.state.Paused = true
		}
		l.mu.Unlock()
		return ctx.Err()
	case <-s.ctx.Done():
		return s.ctx.Err()
	case <-r.revoked:
		return errors.New("browser unpaired")
	case ready := <-r.reviewed:
		if ready {
			return nil
		}
	case <-time.After(185 * time.Second):
	}
	return errors.New(l.label("Browser review not confirmed", "Tarayıcı onayı alınamadı"))
}
