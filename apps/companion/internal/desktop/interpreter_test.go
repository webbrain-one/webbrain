package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sync/atomic"
	"testing"
)

type mockReview struct {
	voiceReview
	launches, pending int
	denyAction, stop  bool
}

func (r *mockReview) progress(cancel context.CancelFunc, _ string) func() {
	r.pending++
	if r.stop {
		cancel()
	}
	return func() { r.pending-- }
}

func (r *mockReview) launch(_ context.Context, _ string, _ string) error {
	r.launches++
	if r.denyAction {
		return context.Canceled
	}
	return nil
}

func TestOnlyConfiguredVoiceModelReceivesSpeech(t *testing.T) {
	var posts atomic.Int32
	c := server(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method == "GET" {
			io.WriteString(w, `{"data":[{"id":"other"},{"id":"chosen"}]}`)
			return
		}
		posts.Add(1)
		var payload struct{ Model string }
		if json.NewDecoder(r.Body).Decode(&payload) != nil || payload.Model != "chosen" {
			t.Error("unexpected model")
		}
		io.WriteString(w, `{"choices":[{"message":{"content":"{\"action\":\"ask\"}"}}]}`)
	})
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	for _, model := range []string{"", "missing", "bad model", "chosen"} {
		got, err := interpret(ctx, cancel, c, &mockReview{}, "Bu sayfada ne var?", model)
		if model == "chosen" {
			if err != nil || got != "ask" {
				t.Fatalf("%s: %v", got, err)
			}
		} else if err != errVoiceModel || got != "" {
			t.Fatalf("unexpected fallback %q %v", got, err)
		}
	}
	if posts.Load() != 1 {
		t.Fatal("unexpected transcript upload")
	}
}

func TestSessionReviewAndStop(t *testing.T) {
	for _, tc := range []struct {
		name, response, want string
		review               mockReview
		posts, launches      int
	}{
		{"cancel", `{"action":"ask"}`, "", mockReview{stop: true}, 0, 0},
		{"unclear", `{"action":"stop"}`, "", mockReview{}, 1, 0},
		{"invalid", `{"action":"shell"}`, "", mockReview{}, 1, 0},
		{"navigation", `{"action":"scroll_up"}`, "scroll_up", mockReview{}, 1, 0},
		{"open", `{"action":"open_app","app":"Music"}`, "open_app", mockReview{}, 1, 1},
		{"denied app", `{"action":"open_app","app":"Music"}`, "", mockReview{denyAction: true}, 1, 1},
		{"desktop review", `{"action":"desktop"}`, "desktop", mockReview{}, 1, 0},
		{"web review", `{"action":"act"}`, "act", mockReview{}, 1, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var posts atomic.Int32
			c := server(t, func(w http.ResponseWriter, r *http.Request) {
				if r.Method == "GET" {
					io.WriteString(w, `{"data":[{"id":"language"}]}`)
					return
				}
				posts.Add(1)
				fmt.Fprintf(w, `{"choices":[{"message":{"content":%q}}]}`, tc.response)
			})
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			got, err := interpret(ctx, cancel, c, &tc.review, "Something in any language", "language")
			if (err == nil) != (tc.want != "") || got != tc.want || posts.Load() != int32(tc.posts) || tc.review.pending != 0 || tc.review.launches != tc.launches {
				t.Fatalf("got %q, %v, %d posts, %+v", got, err, posts.Load(), tc.review)
			}

		})
	}
}
