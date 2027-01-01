package app

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/settings"
)

func TestLiveBrowserReview(t *testing.T) {
	for _, outcome := range []string{"ready", "stopped", "legacy", "stale", "interrupt", "unpair"} {
		t.Run(outcome, func(t *testing.T) {
			a, engine := speechTestApp(t)
			key := settings.NewVoiceKey()
			if err := a.setVoiceKey(key); err != nil {
				t.Fatal(err)
			}
			ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
			defer cancel()
			l := newLive(ctx, "paired", "tiny", "en", func(string) {})
			s := &voiceSession{ctx: ctx, stop: cancel, live: l}
			a.voice.active = s

			poll := func(nonce, receipt string, signReceipt bool) <-chan *httptest.ResponseRecorder {
				r := httptest.NewRequest(http.MethodGet, "http://127.0.0.1:8327/v1/voice/commands", nil).WithContext(ctx)
				r.RemoteAddr = "127.0.0.1:52000"
				r.Header.Set("Origin", "chrome-extension://test")
				r.Header.Set("X-WebBrain-Client", "extension")
				r.Header.Set("X-WebBrain-Voice-Nonce", nonce)
				payload := "poll:" + nonce
				if receipt != "" {
					r.Header.Set("X-WebBrain-Voice-Review", receipt)
					if signReceipt {
						payload += ":" + receipt
					}
				}
				r.Header.Set("X-WebBrain-Voice-MAC", voiceMAC(key, payload))
				done := make(chan *httptest.ResponseRecorder, 1)
				go func() {
					w := httptest.NewRecorder()
					engine.ServeHTTP(w, r)
					done <- w
				}()
				return done
			}
			wait := func(ready func() bool) {
				t.Helper()
				for !ready() {
					if ctx.Err() != nil {
						t.Fatalf("queue stalled: %+v", l.snapshot())
					}
					time.Sleep(time.Millisecond)
				}
			}
			check := func(res *httptest.ResponseRecorder, kind, nonce string) {
				t.Helper()
				var cmd struct{ Type, Review string }
				if res.Code != 200 || json.Unmarshal(res.Body.Bytes(), &cmd) != nil || cmd.Type != kind || cmd.Review != nonce ||
					res.Header().Get("X-WebBrain-Voice-MAC") != voiceMAC(key, "reply:"+nonce+":"+res.Body.String()) {
					t.Fatalf("wrong delivery: %d %s", res.Code, res.Body)
				}
			}
			one, two := strings.Repeat("a", 32), strings.Repeat("b", 32)
			first := poll(one, "", true)
			wait(func() bool {
				a.voice.mu.Lock()
				defer a.voice.mu.Unlock()
				return a.voice.receiver != nil
			})
			final(l, "queue Ask: first")
			final(l, "queue Act: second")
			go l.worker(func(ctx context.Context, job liveJob) error {
				return a.executeLive(ctx, s, job, a.Store.Get())
			})
			final(l, "resume")
			check(<-first, "ask", one)
			// A valid poll signature alone must not allow a modified receipt.
			if w := <-poll(two, one+":ready", false); w.Code != http.StatusUnauthorized {
				t.Fatal(w.Code)
			}
			wait(func() bool { return l.snapshot().Last == "Waiting for browser review" })
			if state := l.snapshot(); state.Current == nil || state.Current.ID != 1 || len(state.Pending) != 1 || state.Pending[0].ID != 2 {
				t.Fatalf("lost next job during review: %+v", state)
			}
			switch outcome {
			case "ready":
				check(<-poll(two, one+":ready", true), "act", two)
				// Reusing the first result must not approve the second request.
				poll(strings.Repeat("c", 32), one+":ready", true)
			case "stopped":
				poll(two, one+":stopped", true)
			case "legacy":
				poll(two, "", true)
			case "stale":
				poll(two, strings.Repeat("e", 32)+":ready", true)
			case "interrupt":
				l.onset(0)
			case "unpair":
				if err := a.setVoiceKey(""); err != nil {
					t.Fatal(err)
				}
			}
			wait(func() bool { return l.snapshot().Current == nil })
			state := l.snapshot()
			if outcome == "ready" {
				if len(state.Pending) != 0 || state.Last != "Browser review not confirmed" {
					t.Fatal(state)
				}
			} else if !state.Paused || len(state.Pending) != 1 || state.Pending[0].ID != 2 || state.Last == "" {
				t.Fatalf("pending review work was lost: %+v", state)
			}
			cancel()
		})
	}
}
