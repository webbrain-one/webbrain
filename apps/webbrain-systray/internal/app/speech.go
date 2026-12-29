package app

import (
	"context"
	"errors"
	"io"
	"net/http"
	"regexp"

	"github.com/esokullu/webbrain-systray/internal/access"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/gin-gonic/gin"
)

// Speech never inherits the proxy's LAN access or API key exemptions.
// The extension uses a privileged host permission, not a web page fetch.
// GET may omit Origin; a body-carrying request must identify its origin.
func guardExtension(c *gin.Context) {
	r := c.Request
	origin := r.Header.Get("Origin")
	absentGET := origin == "" && r.Method == http.MethodGet && !access.CrossSite(r)
	if r.Header.Get("X-WebBrain-Client") != "extension" || !(access.ExtensionOrigin(origin) || absentGET) {
		access.Deny(c, access.MsgWebPage)
		return
	}
	c.Header("Cache-Control", "no-store")
	c.Next()
}

// Keep the Whisper model's installation state in the panel, but don't
// invite a browser to record while TinyASR owns the shared manager. A
// Whisper preview must still allow the final request for that recording.
func extensionSpeechStatus(s speech.Status) gin.H {
	busy := s.TinyRunning || s.Installing
	status := gin.H{"ready": s.Ready && !busy, "model": s.Model, "prepare": speech.CanPrepare}
	if busy {
		status["busy"] = true
	}
	if speech.CanDetectLanguage {
		status["detectLanguage"] = true
	}
	return status
}

func (a *App) speechRoutes(e *gin.Engine, panel *gin.RouterGroup) {
	speechAPI := e.Group("/v1/audio", access.Local, guardExtension)
	speechAPI.GET("/status", func(c *gin.Context) {
		c.JSON(http.StatusOK, extensionSpeechStatus(a.Speech.Status()))
	})
	speechAPI.POST("/prepare", func(c *gin.Context) {
		if c.Request.ContentLength != 0 {
			fail(c, http.StatusBadRequest, errors.New("expected an empty prepare request"))
			return
		}
		writePreviewHint(c, a.Speech.Prepare(c.Request.Context()))
	})
	speechAPI.POST("/transcriptions", a.transcribe)
	panel.PATCH("/speech/engine", func(c *gin.Context) {
		var req struct {
			Engine string `json:"engine"`
		}
		if c.ShouldBindJSON(&req) != nil || (req.Engine != settings.TinyASR && req.Engine != settings.Whisper) {
			fail(c, http.StatusBadRequest, errors.New("unknown offline dictation engine"))
			return
		}
		a.voice.setup.Lock()
		defer a.voice.setup.Unlock()
		if a.voiceStatus().Enabled || a.Speech.Busy() {
			fail(c, http.StatusConflict, speech.ErrBusy)
			return
		}
		if _, err := a.Store.Update(func(s *settings.Settings) { s.SpeechEngine = req.Engine }); err != nil {
			fail(c, http.StatusInternalServerError, err)
			return
		}
		a.changed()
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	panel.POST("/speech/cancel", func(c *gin.Context) {
		a.Speech.Cancel()
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	panel.POST("/speech/tiny/cancel", func(c *gin.Context) {
		a.Speech.CancelTiny()
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	// Installs and shortcut activation must be mutually exclusive in
	// either order. The manager reserves the installer before returning.
	for path, action := range map[string]func() error{
		"/speech/install":      a.Speech.Install,
		"/speech/cuda/install": a.Speech.InstallCUDA,
		"/speech/cuda/remove":  a.Speech.RemoveCUDA,
		"/speech/remove":       a.Speech.Remove,
		"/speech/tiny/remove":  a.Speech.RemoveTiny,
	} {
		panel.POST(path, func(c *gin.Context) {
			a.voice.setup.Lock()
			defer a.voice.setup.Unlock()
			if a.voiceStatus().Enabled {
				fail(c, http.StatusConflict, speech.ErrBusy)
				return
			}
			if err := action(); err != nil {
				fail(c, http.StatusConflict, err)
				return
			}
			c.JSON(http.StatusOK, gin.H{"ok": true})
		})
	}
}

// Only successful prepare and detection requests can hint at the current
// worker. The extension reads this header using its loopback host permission.
func writePreviewHint(c *gin.Context, cuda bool) {
	if cuda {
		c.Header("X-WebBrain-Preview", "cuda")
	}
	c.Status(http.StatusNoContent)
}

// Read directly into bounded memory instead of ParseMultipartForm which can
// spill private recordings into the user's temporary directory.
func readRecording(c *gin.Context, detect bool) ([]byte, string, error) {
	r := c.Request
	maxBytes := int64(speech.MaxBytes)
	if detect {
		maxBytes = speech.MaxDetectionBytes
	}
	r.Body = http.MaxBytesReader(c.Writer, r.Body, maxBytes+16384)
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
			wav, err = io.ReadAll(io.LimitReader(p, maxBytes+1))
			if err != nil || int64(len(wav)) > maxBytes || !speech.ValidWAV(wav) {
				return nil, "", speech.ErrInvalid
			}
		case "language":
			field, err := io.ReadAll(io.LimitReader(p, 5))
			if err != nil || len(field) > 4 {
				return nil, "", speech.ErrInvalid
			}
			lang = string(field)
			if detect && lang != "auto" {
				return nil, "", speech.ErrInvalid
			}
		}
	}
	if wav == nil {
		return nil, "", speech.ErrInvalid
	}
	return wav, lang, nil
}

// The extension generates a fresh UUID for each microphone session. Only the
// final WAV from the same extension and session can interrupt its preview.
var dictationHeader = regexp.MustCompile(`^(detect|preview|final) ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$`)

func recordingFromHeaders(h http.Header) (speech.Recording, bool) {
	values := h.Values("X-WebBrain-Dictation")
	if len(values) == 0 {
		return speech.Recording{}, true // Older extensions send only a final WAV.
	}
	if len(values) != 1 || len(h.Values("Origin")) != 1 {
		return speech.Recording{}, false
	}
	fields := dictationHeader.FindStringSubmatch(values[0])
	if fields == nil {
		return speech.Recording{}, false
	}
	return speech.Recording{
		Origin: h.Get("Origin"), ID: fields[2],
		Preview: fields[1] == "preview", Detect: fields[1] == "detect",
	}, true
}

func (a *App) transcribe(c *gin.Context) {
	r := c.Request
	recording, ok := recordingFromHeaders(r.Header)
	if !ok {
		fail(c, http.StatusBadRequest, errors.New("invalid dictation header"))
		return
	}
	wav, language, err := readRecording(c, recording.Detect)
	if err != nil {
		fail(c, http.StatusBadRequest, err)
		return
	}
	text, err := a.Speech.TranscribeRecording(r.Context(), wav, language, recording)
	writeTranscription(c, recording, text, err, a.Speech.CUDAPreviewReady)
}

func writeTranscription(c *gin.Context, recording speech.Recording, text string, err error, cudaPreviewReady func() bool) {
	switch {
	case recording.Detect && err == nil:
		writePreviewHint(c, cudaPreviewReady())
	case (recording.Preview || recording.Detect) && errors.Is(err, context.Canceled):
		// Stop superseding work during recording is an expected end to the request.
		c.Status(http.StatusNoContent)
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
