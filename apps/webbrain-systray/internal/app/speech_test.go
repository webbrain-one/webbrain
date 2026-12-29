package app

import (
	"bytes"
	"context"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/access"
	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
	"github.com/gin-gonic/gin"
)

func speechTestApp(t *testing.T) (*App, *gin.Engine) {
	t.Helper()
	t.Setenv("WBC_HOME", t.TempDir())
	store, err := settings.Open()
	if err != nil {
		t.Fatal(err)
	}
	a := New("test", store)
	t.Cleanup(a.cancel)
	gin.SetMode(gin.TestMode)
	e := gin.New()
	e.Use(access.NoCORS, a.modelAccess())
	a.routes(e)
	return a, e
}

func TestSpeechChoiceRequiresPanelAndInactiveShortcut(t *testing.T) {
	a, e := speechTestApp(t)
	key := a.Store.Get().PanelToken
	request := func(path, body, token string, want int) {
		t.Helper()
		method := http.MethodPost
		if path == "engine" {
			method = http.MethodPatch
		}
		r := httptest.NewRequest(method, "http://127.0.0.1:8327/companion/api/speech/"+path, strings.NewReader(body))
		r.RemoteAddr = "127.0.0.1:52000"
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("X-Companion-Key", token)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		if w.Code != want {
			t.Fatalf("%s: got %d %s, want %d", path, w.Code, w.Body.String(), want)
		}
	}
	const whisper = `{"engine":"whisper"}`
	if status := a.Snapshot().Speech; status.Engine != settings.TinyASR || !status.NativeReady() || status.Ready || status.TinyFiles {
		t.Fatalf("unexpected default: %+v", status)
	}
	for _, path := range []string{"engine", "tiny/remove", "tiny/cancel"} {
		request(path, whisper, a.Store.Get().APIKey, http.StatusUnauthorized)
	}
	request("engine", `{"engine":"cloud"}`, key, http.StatusBadRequest)
	ctx, stop := context.WithCancel(t.Context())
	a.voice.active = &voiceSession{ctx: ctx, stop: stop}
	request("engine", whisper, key, http.StatusConflict)
	for _, path := range []string{"install", "cuda/install", "cuda/remove", "tiny/remove", "remove"} {
		request(path, "", key, http.StatusConflict)
	}
	if a.Speech.Busy() || !a.voiceStatus().Enabled {
		t.Fatal("blocked changes must leave the shortcut armed and the installer idle")
	}
	a.disableVoice()
	if ctx.Err() == nil || a.voiceStatus().Enabled {
		t.Fatal("the shortcut must remain stoppable")
	}
	request("engine", whisper, key, http.StatusOK)
	if status := a.Snapshot().Speech; status.Engine != settings.Whisper || status.NativeReady() || status.HasFiles || status.TinyFiles {
		t.Fatalf("selection should not download either engine: %+v", status)
	}
	if got, err := settings.ReadSpeechEngine(); err != nil || got != settings.Whisper {
		t.Fatalf("terminal settings: %q %v", got, err)
	}
	request("engine", `{"engine":"tinyasr"}`, key, http.StatusOK)
	request("tiny/cancel", "", key, http.StatusOK)
	request("tiny/remove", "", key, http.StatusOK)
}

func TestExtensionSpeechReadiness(t *testing.T) {
	for _, tc := range []struct {
		name   string
		status speech.Status
		busy   bool
	}{
		{"idle", speech.Status{Ready: true}, false},
		{"Whisper preview", speech.Status{Ready: true, Running: true}, false},
		{"TinyASR preparation or recording", speech.Status{Ready: true, Running: true, TinyRunning: true}, true},
		{"Whisper install", speech.Status{Installing: true}, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			response := extensionSpeechStatus(tc.status)
			if response["ready"] != !tc.busy || (response["busy"] == true) != tc.busy {
				t.Fatalf("unexpected extension status: %v", response)
			}
		})
	}
}

func TestSpeechRoutes(t *testing.T) {
	a, e := speechTestApp(t)
	if _, err := a.Store.Update(func(s *settings.Settings) { s.Network = true }); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		method, path, client, origin, peer string
		code                               int
	}{
		{"GET", "status", "extension", "chrome-extension://test", "127.0.0.1", 200},
		{"GET", "status", "extension", "", "127.0.0.1", 200},
		{"GET", "status", "", "moz-extension://test", "127.0.0.1", 403},
		{"GET", "status", "extension", "https://bad.test", "127.0.0.1", 403},
		{"POST", "transcriptions", "extension", "moz-extension://test", "192.168.1.40", 403},
		{"POST", "transcriptions", "extension", "http://localhost:8080", "127.0.0.1", 403},
		{"POST", "transcriptions", "extension", "", "127.0.0.1", 403},
		{"POST", "transcriptions", "extension", "moz-extension://test", "127.0.0.1", 503},
		{"POST", "transcriptions", "extension", "chrome-extension://test", "127.0.0.1", 503},
	} {
		var b bytes.Buffer
		form := multipart.NewWriter(&b)
		f, _ := form.CreateFormFile("file", "test.wav")
		f.Write([]byte("RIFF\x26\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x80\x3e\x00\x00\x00\x7d\x00\x00\x02\x00\x10\x00data\x02\x00\x00\x00\x00\x00"))
		form.WriteField("language", "tr")
		form.Close()
		r := httptest.NewRequest(tc.method, "http://127.0.0.1:8327/v1/audio/"+tc.path, &b)
		r.RemoteAddr = tc.peer + ":52210"
		r.Header.Set("Content-Type", form.FormDataContentType())
		r.Header.Set("X-WebBrain-Client", tc.client)
		r.Header.Set("Origin", tc.origin)
		r.Header.Set("Authorization", "Bearer "+a.Store.Get().APIKey)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		if hint := w.Header().Get("X-WebBrain-Preview"); hint != "" {
			t.Errorf("%+v: unexpected preview hint %q", tc, hint)
		}
		if w.Code != tc.code {
			t.Errorf("%+v: %d %s", tc, w.Code, w.Body.String())
		}
		if tc.code == http.StatusOK {
			var status map[string]any
			if err := json.Unmarshal(w.Body.Bytes(), &status); err != nil {
				t.Fatal(err)
			}
			detect, advertised := status["detectLanguage"]
			if status["ready"] != false || status["model"] != speech.Model || status["engine"] != nil || advertised != speech.CanDetectLanguage || (advertised && detect != true) {
				t.Errorf("unexpected speech status: %s", w.Body.String())
			}
		}
	}
}

func TestSpeechPrepareIsLocalAndOptional(t *testing.T) {
	a, e := speechTestApp(t)
	for _, tc := range []struct {
		origin, client, peer, body string
		status                     int
	}{
		{"chrome-extension://test", "extension", "127.0.0.1", "", 204},
		{"moz-extension://test", "extension", "127.0.0.1", "", 204},
		{"https://example.com", "extension", "127.0.0.1", "", 403},
		{"chrome-extension://test", "", "127.0.0.1", "", 403},
		{"", "extension", "127.0.0.1", "", 403},
		{"moz-extension://test", "extension", "192.168.1.45", "", 403},
		{"moz-extension://test", "extension", "127.0.0.1", "unexpected", 400},
	} {
		r := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:8327/v1/audio/prepare", strings.NewReader(tc.body))
		r.RemoteAddr = tc.peer + ":52210"
		r.Header.Set("X-WebBrain-Client", tc.client)
		r.Header.Set("Origin", tc.origin)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		if hint := w.Header().Get("X-WebBrain-Preview"); hint != "" {
			t.Errorf("%+v: prepare without a worker advertised %q", tc, hint)
		}
		if w.Code != tc.status || a.Speech.Busy() || a.Speech.Status().HasFiles {
			t.Errorf("%+v: got %d, warmup must not install anything", tc, w.Code)
		}
	}
}

func TestSpeechPreviewHintThroughGuards(t *testing.T) {
	a, _ := speechTestApp(t)
	e := gin.New()
	e.Use(access.NoCORS, a.modelAccess())
	e.POST("/v1/audio/prepare", access.Local, guardExtension, func(c *gin.Context) {
		// Simulate a CUDA worker behind the same middleware as the real route.
		c.Header("Access-Control-Allow-Origin", "*")
		writePreviewHint(c, true)
	})
	for _, origin := range []string{"chrome-extension://test", "moz-extension://test"} {
		req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:8327/v1/audio/prepare", nil)
		req.RemoteAddr = "127.0.0.1:52210"
		req.Header.Set("X-WebBrain-Client", "extension")
		req.Header.Set("Origin", origin)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, req)
		h := w.Result().Header
		if w.Code != http.StatusNoContent || w.Body.Len() != 0 || h.Get("X-WebBrain-Preview") != "cuda" ||
			h.Get("Cache-Control") != "no-store" || h.Get("Access-Control-Allow-Origin") != "" {
			t.Errorf("CUDA hint for %s: got %d, headers %v, body %q", origin, w.Code, h, w.Body.String())
		}
	}
}

func dictationRequest(origin string, headers []string, samples int, languages ...string) *http.Request {
	var body bytes.Buffer
	form := multipart.NewWriter(&body)
	file, _ := form.CreateFormFile("file", "test.wav")
	file.Write(speech.NewWAV(samples))
	for _, language := range languages {
		form.WriteField("language", language)
	}
	form.Close()
	req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:8327/v1/audio/transcriptions", &body)
	req.RemoteAddr = "127.0.0.1:52210"
	req.Header.Set("Content-Type", form.FormDataContentType())
	req.Header.Set("X-WebBrain-Client", "extension")
	req.Header.Set("Origin", origin)
	for _, h := range headers {
		req.Header.Add("X-WebBrain-Dictation", h)
	}
	return req
}

func TestDictationRecordingScope(t *testing.T) {
	const id = "4a3a72c6-f67d-47c8-baf7-06387d3fb9a4"
	_, e := speechTestApp(t)
	for _, origin := range []string{"chrome-extension://test", "moz-extension://test"} {
		for _, tc := range []struct {
			headers []string
			want    speech.Recording
			code    int
		}{
			{nil, speech.Recording{}, 503},
			{[]string{"preview " + id}, speech.Recording{Origin: origin, ID: id, Preview: true}, 503},
			{[]string{"final " + id}, speech.Recording{Origin: origin, ID: id}, 503},
			{[]string{"preview " + id, "final " + id}, speech.Recording{}, 400},
			{[]string{"detect " + id, "final " + id}, speech.Recording{}, 400},
			{[]string{"detect "}, speech.Recording{}, 400},
			{[]string{"detect not-a-uuid"}, speech.Recording{}, 400},
			{[]string{"cancel " + id}, speech.Recording{}, 400},
			{[]string{"final "}, speech.Recording{}, 400},
			{[]string{"final not-a-uuid"}, speech.Recording{}, 400},
			{[]string{""}, speech.Recording{}, 400},
		} {
			req := dictationRequest(origin, tc.headers, 100)
			if got, ok := recordingFromHeaders(req.Header); got != tc.want || ok != (tc.code != 400) {
				t.Errorf("%q: recording = %+v, ok = %t", tc.headers, got, ok)
			}
			w := httptest.NewRecorder()
			e.ServeHTTP(w, req)
			// A valid recording reaches the manager, with no model in the test profile.
			if w.Code != tc.code {
				t.Errorf("%q: got %d, want %d", tc.headers, w.Code, tc.code)
			}
			if tc.want.Preview {
				ctx, cancel := context.WithCancel(req.Context())
				cancel()
				w = httptest.NewRecorder()
				e.ServeHTTP(w, dictationRequest(origin, tc.headers, 100).WithContext(ctx))
				if w.Code != http.StatusNoContent || w.Body.Len() != 0 {
					t.Errorf("cancelled preview: got %d %s", w.Code, w.Body.String())
				}
			}
		}
	}
}

func TestDictationDetection(t *testing.T) {
	const id = "4a3a72c6-f67d-47c8-baf7-06387d3fb9a4"
	const limit = 3 * 16000
	_, e := speechTestApp(t)
	// A supported request reaches the manager with no model installed.
	valid := http.StatusBadRequest
	if speech.CanDetectLanguage {
		valid = http.StatusServiceUnavailable
	}
	for _, tc := range []struct {
		origin    string
		samples   int
		languages []string
		code      int
	}{
		{"chrome-extension://test", limit, nil, valid},
		{"moz-extension://test", limit, []string{"auto"}, valid},
		{"chrome-extension://test", limit + 1, nil, 400},
		{"moz-extension://test", limit, []string{"tr"}, 400},
		{"moz-extension://test", limit, []string{"en", "auto"}, 400},
		{"", limit, nil, 403},
		{"https://bad.test", limit, nil, 403},
	} {
		req := dictationRequest(tc.origin, []string{"detect " + id}, tc.samples, tc.languages...)
		want := speech.Recording{Origin: tc.origin, ID: id, Detect: true}
		if got, ok := recordingFromHeaders(req.Header); tc.code != http.StatusForbidden && (!ok || got != want) {
			t.Errorf("recording = %+v, ok = %t, want %+v", got, ok, want)
		}
		w := httptest.NewRecorder()
		e.ServeHTTP(w, req)
		if w.Code != tc.code {
			t.Errorf("%+v: got %d %s", tc, w.Code, w.Body.String())
		}
	}
	req := dictationRequest("chrome-extension://test", []string{"detect " + id}, limit)
	req.Header.Add("Origin", "moz-extension://test")
	w := httptest.NewRecorder()
	e.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Errorf("ambiguous detection origin: got %d", w.Code)
	}
	// The shorter limit and Auto requirement must not affect transcription.
	for _, kind := range []string{"preview", "final"} {
		w := httptest.NewRecorder()
		e.ServeHTTP(w, dictationRequest("chrome-extension://test", []string{kind + " " + id}, limit+1, "tr"))
		if w.Code != http.StatusServiceUnavailable {
			t.Errorf("%s with explicit language: got %d", kind, w.Code)
		}
	}
}

func TestDictationDetectionResponse(t *testing.T) {
	detect := speech.Recording{Detect: true}
	preview := speech.Recording{Preview: true}
	for _, tc := range []struct {
		recording speech.Recording
		cuda      bool
		err       error
		code      int
		hint      string
	}{
		{detect, true, nil, 204, "cuda"},
		{detect, false, nil, 204, ""},
		{detect, true, context.Canceled, 204, ""},
		{detect, true, speech.ErrBusy, 409, ""},
		{detect, true, speech.ErrMissing, 503, ""},
		{preview, true, nil, 200, ""},
		{preview, true, context.Canceled, 204, ""},
		{speech.Recording{}, true, nil, 200, ""},
	} {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		writeTranscription(c, tc.recording, "tr", tc.err, func() bool {
			if !tc.recording.Detect || tc.err != nil {
				t.Errorf("%+v: unexpected CUDA readiness check", tc)
			}
			return tc.cuda
		})
		c.Writer.WriteHeaderNow()
		if w.Code != tc.code || w.Result().Header.Get("X-WebBrain-Preview") != tc.hint ||
			(tc.code == http.StatusNoContent && w.Body.Len() != 0) {
			t.Errorf("%+v: got %d, headers %v, body %q", tc, w.Code, w.Header(), w.Body.String())
		}
	}
}

func TestWhisperCUDAControlsRequirePanel(t *testing.T) {
	a, e := speechTestApp(t)
	for _, path := range []string{"/speech/cuda/install", "/speech/cuda/remove"} {
		for _, tc := range []struct {
			origin, token string
			want          int
		}{
			{"", "", http.StatusUnauthorized},
			{"chrome-extension://test", a.Store.Get().PanelToken, http.StatusForbidden},
			{"moz-extension://test", a.Store.Get().PanelToken, http.StatusForbidden},
			{"https://example.com", a.Store.Get().PanelToken, http.StatusForbidden},
		} {
			req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:8327/companion/api"+path, nil)
			req.RemoteAddr = "127.0.0.1:50001"
			req.Header.Set("Origin", tc.origin)
			req.Header.Set("X-Companion-Key", tc.token)
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, req)
			if rec.Code != tc.want {
				t.Errorf("%s from %q: got %d, want %d", path, tc.origin, rec.Code, tc.want)
			}
		}
	}
}
