package app

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"time"

	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/gin-gonic/gin"
)

type delivery struct {
	session *voiceSession
	command voiceCommand
}

type voiceReceiver struct {
	command chan delivery
	revoked chan struct{}
}

func (a *App) voiceRoutes(e *gin.Engine, panel *gin.RouterGroup) {
	e.GET("/v1/voice/commands", a.guardLocal, guardExtension, a.pollVoice)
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

// Pairing is a local, panel-only operation. Never send the voice key via
// discovery, panel events, or browser polling, even on loopback.
func (a *App) setVoiceKey(key string) error {
	v := &a.voice
	v.mu.Lock()
	_, err := a.Store.Update(func(s *settings.Settings) { s.VoiceKey = key })
	if err == nil {
		if v.receiver != nil {
			close(v.receiver.revoked)
			v.receiver = nil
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

func (a *App) pollVoice(c *gin.Context) {
	v := &a.voice
	nonce := c.GetHeader("X-WebBrain-Voice-Nonce")
	sig := c.GetHeader("X-WebBrain-Voice-MAC")
	v.mu.Lock()
	key := a.Store.Get().VoiceKey
	if key == "" || !voiceNonce.MatchString(nonce) || !hmac.Equal([]byte(sig), []byte(voiceMAC(key, "poll:"+nonce))) {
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
	r := &voiceReceiver{command: make(chan delivery), revoked: make(chan struct{})}
	v.receiver = r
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
		v.mu.Lock()
		allowed := v.receiver == r && v.active == d.session && d.session.ctx.Err() == nil
		v.mu.Unlock()
		if !allowed {
			c.Status(http.StatusNoContent)
			return
		}
		raw, _ := json.Marshal(d.command)
		c.Header("Access-Control-Expose-Headers", "X-WebBrain-Voice-MAC")
		c.Header("X-WebBrain-Voice-MAC", voiceMAC(key, "reply:"+nonce+":"+string(raw)))
		c.Data(http.StatusOK, "application/json; charset=utf-8", raw)
	}
}

// A disconnected browser must not receive stale commands when it reconnects.
// No endpoint accepts command text, and only a live authenticated poll can
// receive a command from the native microphone.
func (a *App) sendVoice(s *voiceSession, cmd voiceCommand) error {
	v := &a.voice
	v.mu.Lock()
	r := v.receiver
	v.mu.Unlock()
	if r == nil {
		return errors.New("no paired browser listening")
	}
	select {
	case <-s.ctx.Done():
		return s.ctx.Err()
	case <-r.revoked:
		return errors.New("browser unpaired")
	case <-time.After(time.Second):
		return errors.New("browser disconnected")
	case r.command <- delivery{session: s, command: cmd}:
		return nil
	}
}
