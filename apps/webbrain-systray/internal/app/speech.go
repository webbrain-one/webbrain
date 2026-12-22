package app

import (
	"errors"
	"io"
	"net/http"

	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/gin-gonic/gin"
)

// Speech never inherits the proxy's LAN access or API key exemptions.
// The extension uses a privileged host permission, not a web page fetch.
// GET may omit Origin; a body-carrying request must identify its origin.
func guardExtension(c *gin.Context) {
	r := c.Request
	origin := r.Header.Get("Origin")
	absentGET := origin == "" && r.Method == http.MethodGet && !crossSite(r)
	if r.Header.Get("X-WebBrain-Client") != "extension" || !(extensionOrigin(origin) || absentGET) {
		deny(c, msgWebPage)
		return
	}
	c.Header("Cache-Control", "no-store")
	c.Next()
}

func (a *App) speechRoutes(e *gin.Engine, panel *gin.RouterGroup) {
	speechAPI := e.Group("/v1/audio", a.guardLocal, guardExtension)
	speechAPI.GET("/status", func(c *gin.Context) {
		s := a.Speech.Status()
		c.JSON(http.StatusOK, gin.H{"ready": s.Ready, "model": s.Model})
	})
	speechAPI.POST("/transcriptions", a.transcribe)
	for path, action := range map[string]func() error{
		"/speech/install":      a.Speech.Install,
		"/speech/cuda/install": a.Speech.InstallCUDA,
		"/speech/cuda/remove":  a.Speech.RemoveCUDA,
	} {
		panel.POST(path, func(c *gin.Context) {
			if err := action(); err != nil {
				fail(c, http.StatusConflict, err)
				return
			}
			c.JSON(http.StatusOK, gin.H{"ok": true})
		})
	}
	panel.POST("/speech/cancel", func(c *gin.Context) {
		a.Speech.Cancel()
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	panel.POST("/speech/remove", func(c *gin.Context) {
		if a.voiceStatus().Enabled {
			a.disableVoice()
		}
		if err := a.Speech.Remove(); err != nil {
			fail(c, http.StatusConflict, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
}

// Read directly into bounded memory instead of ParseMultipartForm which can
// spill private recordings into the user's temporary directory.
func readRecording(r *http.Request) ([]byte, string, error) {
	reader, err := r.MultipartReader()
	if err != nil {
		return nil, "", speech.ErrInvalid
	}
	var wav []byte
	var lang string
	for {
		p, err := reader.NextPart()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return nil, "", speech.ErrInvalid
		}
		switch p.FormName() {
		case "file":
			if wav != nil {
				return nil, "", speech.ErrInvalid
			}
			wav, err = io.ReadAll(io.LimitReader(p, speech.MaxBytes+1))
			if err != nil || !speech.ValidWAV(wav) {
				return nil, "", speech.ErrInvalid
			}
		case "language":
			field, err := io.ReadAll(io.LimitReader(p, 5))
			if err != nil || len(field) > 4 {
				return nil, "", speech.ErrInvalid
			}
			lang = string(field)
		}
	}
	if wav == nil {
		return nil, "", speech.ErrInvalid
	}
	return wav, lang, nil
}

func (a *App) transcribe(c *gin.Context) {
	r := c.Request
	r.Body = http.MaxBytesReader(c.Writer, r.Body, speech.MaxBytes+16384)
	wav, language, err := readRecording(r)
	if err != nil {
		fail(c, http.StatusBadRequest, err)
		return
	}
	text, err := a.Speech.Transcribe(r.Context(), wav, language)
	switch {
	case errors.Is(err, speech.ErrBusy):
		fail(c, http.StatusConflict, err)
	case errors.Is(err, speech.ErrMissing):
		fail(c, http.StatusServiceUnavailable, err)
	case errors.Is(err, speech.ErrInvalid):
		fail(c, http.StatusBadRequest, err)
	case err != nil:
		fail(c, http.StatusInternalServerError, err)
	default:
		c.JSON(http.StatusOK, gin.H{"text": text})
	}
}
