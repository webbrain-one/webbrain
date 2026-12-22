package app

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/esokullu/webbrain-systray/internal/compass"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

func TestVoiceModelMigration(t *testing.T) {
	for _, tc := range []struct{ file, language, vision string }{
		{`{"version":2}`, compass.ModelID, compass.ModelID},
		{`{"version":2,"voice_model":"vendor/custom"}`, "vendor/custom", compass.ModelID},
		{`{"version":2,"voice_vision_model":""}`, compass.ModelID, ""},
		{`{"version":2,"voice_model":"","voice_vision_model":"vendor/image"}`, "", "vendor/image"},
		{`{"version":2,"voice_model":"","voice_vision_model":""}`, "", ""},
	} {
		home := t.TempDir()
		t.Setenv("WBC_HOME", home)
		if err := os.WriteFile(filepath.Join(home, "companion.json"), []byte(tc.file), 0o600); err != nil {
			t.Fatal(err)
		}
		// Check both the migration and the next launch after rewriting the file.
		for range 2 {
			st, err := settings.Open()
			if err != nil {
				t.Fatal(err)
			}
			s := st.Get()
			if s.VoiceModel != tc.language || s.VoiceVisionModel != tc.vision || s.ServeCompass {
				t.Fatalf("migrating %s: got %q, %q, serve_compass=%t", tc.file, s.VoiceModel, s.VoiceVisionModel, s.ServeCompass)
			}
		}
	}
}

func TestVoiceModelSettings(t *testing.T) {
	a, e := speechTestApp(t)
	const choices = `{"model":"vendor/language:1.0","vision_model":"vision-small+v2"}`
	a.models = []string{"vendor/language:1.0", "vision-small+v2", "bad model", strings.Repeat("x", 129)}
	key := a.Store.Get().PanelToken
	patch := func(body, token string, status int) {
		t.Helper()
		r := httptest.NewRequest(http.MethodPatch, "http://127.0.0.1:8327/companion/api/voice/models", strings.NewReader(body))
		r.RemoteAddr = "127.0.0.1:52000"
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("X-Companion-Key", token)
		w := httptest.NewRecorder()
		e.ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("PATCH %s: got %d %s, want %d", body, w.Code, w.Body.String(), status)
		}
	}
	check := func(model, vision string) {
		t.Helper()
		st, err := settings.Open()
		if err != nil {
			t.Fatal(err)
		}
		if got := st.Get(); got.VoiceModel != model || got.VoiceVisionModel != vision {
			t.Fatalf("reopened settings: got %q, %q, want %q, %q", got.VoiceModel, got.VoiceVisionModel, model, vision)
		}
		if v := a.voiceStatus(); v.Enabled || v.Paired || v.Model != model || v.VisionModel != vision {
			t.Fatalf("unexpected panel state: %+v", v)
		}
	}
	check(compass.ModelID, compass.ModelID)
	patch(choices, "", http.StatusUnauthorized)
	patch(choices, a.Store.Get().APIKey, http.StatusUnauthorized)
	for _, bad := range []string{
		`{}`, `{"model":null}`, `{"model":true}`, `{"model":"unavailable"}`,
		`{"vision_model":"bad model"}`, `{"model":"` + strings.Repeat("x", 129) + `"}`,
		`{"model":"vendor/language:1.0","vision_model":"missing"}`,
	} {
		patch(bad, key, http.StatusBadRequest)
	}
	for _, phase := range []string{"recording", "processing"} {
		a.voice.phase = phase
		patch(choices, key, http.StatusConflict)
	}
	a.voice.phase = ""
	check(compass.ModelID, compass.ModelID)
	changed, unsubscribe := a.Subscribe()
	defer unsubscribe()
	patch(choices, key, http.StatusOK)
	select {
	case <-changed:
	default:
		t.Fatal("model change was not published to the panel")
	}
	a.disableVoice()
	check("vendor/language:1.0", "vision-small+v2")
	a.models = nil
	patch(choices, key, http.StatusBadRequest)
	patch(`{"model":""}`, key, http.StatusOK)
	check("", "vision-small+v2")
	patch(`{"vision_model":""}`, key, http.StatusOK)
	check("", "")
	patch(`{"model":"compass-max"}`, key, http.StatusBadRequest)
	patch(`{"vision_model":"compass"}`, key, http.StatusOK)
	check("", compass.ModelID)
	patch(`{"model":"compass"}`, key, http.StatusOK)
	check(compass.ModelID, compass.ModelID)
	if a.Store.Get().ServeCompass {
		t.Fatal("choosing Compass for voice enabled the proxy upstream")
	}
}
