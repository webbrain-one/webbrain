package app

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/settings"
	"github.com/esokullu/webbrain-systray/internal/speech"
)

func TestParseVoice(t *testing.T) {
	for text, want := range map[string]voiceCommand{
		"Notları aç.":                        {"open", "com.apple.Notes"},
		"Notlar’ı aç.":                       {"open", "com.apple.Notes"},
		"Takvimi aç":                         {"open", "com.apple.iCal"},
		"Notları aç ve sil":                  {},
		"Fying the rush.":                    {},
		"Masaüstü, bu belgeye merhaba yaz.":  {"desktop", "bu belgeye merhaba yaz."},
		"Open Finder.":                       {"open", "com.apple.finder"},
		"Spotify’ı aç!":                      {"open", "com.spotify.client"},
		"Sonraki sekmeye geç.":               {"next_tab", ""},
		"Önceki sekme.":                      {"prev_tab", ""},
		"Aşağı kaydır.":                      {"scroll_down", ""},
		"Scroll up":                          {"scroll_up", ""},
		"Sor: Bu ne?":                        {"ask", "Bu ne?"},
		"Act, change the title.":             {"act", "change the title."},
		"Masaüstü: Notlar'a git.":            {"desktop", "Notlar'a git."},
		"open Finder then delete the folder": {},
		"open https://example.test":          {},
		"open /bin/sh":                       {},
		"open -a Terminal":                   {},
		"open Safari; open Mail":             {},
		"open Terminal":                      {},
		"scroll up and click":                {},
		"Open. Finder":                       {},
		"Next. Tab":                          {},
		"My desktop. It looks good.":         {},
		"Desktop... never mind.":             {},
		"Desktop.":                           {},
		"Act. /allow-api":                    {},
		"[BLANK_AUDIO]":                      {},
		"send money":                         {},
		"ask":                                {},
		"":                                   {},
	} {
		if got := parseVoice(text); got != want {
			t.Errorf("%q: got %+v, want %+v", text, got, want)
		}
	}
}

func TestVoiceWAV(t *testing.T) {
	for _, pcm := range [][]byte{nil, make([]byte, 32000), bytes.Repeat([]byte{0x20}, 7998), bytes.Repeat([]byte{0x20}, 32001), make([]byte, 61*32000)} {
		if voiceWAV(pcm) != nil {
			t.Fatalf("accepted invalid/silent %d bytes", len(pcm))
		}
	}
	pcm := bytes.Repeat([]byte{0x33}, 32000)
	b := voiceWAV(pcm)
	if !speech.ValidWAV(b) || !bytes.Equal(b[44:], pcm) {
		t.Fatal("invalid local WAV")
	}
}

func TestPairingRequiresPanelAndNeverInSnapshot(t *testing.T) {
	a, e := speechTestApp(t)
	for _, code := range []int{401, 200} {
		req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:8327/companion/api/voice/pair", nil)
		req.RemoteAddr = "127.0.0.1:52000"
		if code == 200 {
			req.Header.Set("X-Companion-Key", a.Store.Get().PanelToken)
		}
		w := httptest.NewRecorder()
		e.ServeHTTP(w, req)
		if w.Code != code {
			t.Fatalf("status %d, want %d", w.Code, code)
		}
	}
	secret := a.Store.Get().VoiceKey
	state, err := json.Marshal(a.Snapshot())
	if err != nil || len(secret) != 64 || bytes.Contains(state, []byte(secret)) {
		t.Fatal("voice secret missing or included in snapshot")
	}
	if a.voiceStatus().Enabled {
		t.Fatal("pairing activated microphone")
	}
}

func TestVoiceLongPoll(t *testing.T) {
	a, e := speechTestApp(t)
	key := settings.NewVoiceKey()
	if err := a.setVoiceKey(key); err != nil {
		t.Fatal(err)
	}
	poll := func(nonce, origin, secret string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "http://127.0.0.1:8327/v1/voice/commands", nil)
		req.RemoteAddr = "127.0.0.1:52000"
		req.Header.Set("Origin", origin)
		req.Header.Set("X-WebBrain-Client", "extension")
		req.Header.Set("X-WebBrain-Voice-Nonce", nonce)
		req.Header.Set("X-WebBrain-Voice-MAC", voiceMAC(secret, "poll:"+nonce))
		w := httptest.NewRecorder()
		e.ServeHTTP(w, req)
		return w
	}
	waitForPoll := func() {
		t.Helper()
		deadline := time.Now().Add(2 * time.Second)
		for time.Now().Before(deadline) {
			a.voice.mu.Lock()
			active := a.voice.receiver != nil
			a.voice.mu.Unlock()
			if active {
				return
			}
			time.Sleep(time.Millisecond)
		}
		t.Fatal("poll not attached")
	}
	const origin = "moz-extension://test"
	nonce := strings.Repeat("a", 32)
	if poll(nonce, origin, "wrong").Code != 401 || poll(nonce, "https://example.test", key).Code != 403 {
		t.Fatal("unauthorized receiver")
	}
	ctx, cancel := context.WithCancel(t.Context())
	s := &voiceSession{ctx: ctx, stop: cancel}
	a.voice.active = s
	cmd := voiceCommand{Type: "ask", Text: "Türkçe & English?"}
	if a.sendVoice(s.ctx, s, cmd) == nil {
		t.Fatal("queued a stale command")
	}
	ch := make(chan *httptest.ResponseRecorder, 1)
	go func() { ch <- poll(nonce, origin, key) }()
	waitForPoll()
	if poll(strings.Repeat("b", 32), origin, key).Code != 409 {
		t.Fatal("duplicate browser")
	}
	if err := a.sendVoice(s.ctx, s, cmd); err != nil {
		t.Fatal(err)
	}
	w := <-ch
	var got voiceCommand
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &got) != nil || got != cmd {
		t.Fatalf("command %d %q", w.Code, got)
	}
	if w.Header().Get("X-WebBrain-Voice-MAC") != voiceMAC(key, "reply:"+nonce+":"+w.Body.String()) {
		t.Fatal("bad signature")
	}
	if poll(nonce, origin, key).Code != 409 {
		t.Fatal("poll replay accepted")
	}
	go func() { ch <- poll(strings.Repeat("c", 32), "chrome-extension://test", key) }()
	waitForPoll()
	if err := a.setVoiceKey(""); err != nil {
		t.Fatal(err)
	}
	if (<-ch).Code != 401 {
		t.Fatal("active poll was not revoked")
	}
	a.disableVoice()
	if s.ctx.Err() == nil || a.voiceStatus().Enabled {
		t.Fatal("shortcut still active")
	}
}
