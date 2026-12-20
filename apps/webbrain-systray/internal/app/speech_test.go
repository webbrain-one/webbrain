package app

import (
	"bytes"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/settings"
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
	e.Use(noCORS, a.access)
	a.routes(e)
	return a, e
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
		if w.Code != tc.code || (tc.code == http.StatusOK && !strings.Contains(w.Body.String(), `"ready":false`)) {
			t.Errorf("%+v: %d %s", tc, w.Code, w.Body.String())
		}
	}
}
