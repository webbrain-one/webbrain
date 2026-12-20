package desktop

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"sync/atomic"
	"testing"
)

type mockReview struct {
	voiceReview
	choices, approvals, pending  int
	denyChoice, denyAction, stop bool
}

func (r *mockReview) chooseModel(_ context.Context, _ string, models []string) (string, error) {
	r.choices++
	if r.denyChoice {
		return "", context.Canceled
	}
	return models[0], nil
}

func (r *mockReview) progress(cancel context.CancelFunc, _ string) func() {
	r.pending++
	if r.stop {
		cancel()
	}
	return func() { r.pending-- }
}

func (r *mockReview) approve(_ context.Context, _ string, _ Intent) error {
	r.approvals++
	if r.denyAction {
		return context.Canceled
	}
	return nil
}

func TestSessionModelChoice(t *testing.T) {
	var n atomic.Int32
	c := server(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method == "GET" {
			model := "first"
			if n.Load() >= 2 {
				model = "second"
			}
			fmt.Fprintf(w, `{"data":[{"id":%q}]}`, model)
			return
		}
		n.Add(1)
		io.WriteString(w, `{"choices":[{"message":{"content":"{\"action\":\"ask\"}"}}]}`)
	})
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	v := &mockReview{}
	var session Interpreter
	for j, want := range []int{1, 1, 2, 3} {
		if j == 3 {
			session = Interpreter{}
		}
		kind, err := session.interpret(ctx, cancel, c, v, "Bu sayfada ne var?")
		if kind != "ask" || err != nil || v.choices != want || v.approvals != 0 || v.pending != 0 {
			t.Fatalf("iteration %d: %q, %v, %+v", j, kind, err, v)
		}
	}
}

func TestSessionReviewAndStop(t *testing.T) {
	for _, tc := range []struct {
		name, response, want string
		review               mockReview
		posts, approvals     int
	}{
		{"refuse model", `{"action":"ask"}`, "", mockReview{denyChoice: true}, 0, 0},
		{"cancel", `{"action":"ask"}`, "", mockReview{stop: true}, 0, 0},
		{"unclear", `{"action":"stop"}`, "", mockReview{}, 1, 0},
		{"invalid", `{"action":"shell"}`, "", mockReview{}, 1, 0},
		{"denied", `{"action":"next_tab"}`, "", mockReview{denyAction: true}, 1, 1},
		{"navigation", `{"action":"scroll_up"}`, "scroll_up", mockReview{}, 1, 1},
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
			var session Interpreter
			got, err := session.interpret(ctx, cancel, c, &tc.review, "Something in any language")
			if (err == nil) != (tc.want != "") || got != tc.want || posts.Load() != int32(tc.posts) || tc.review.pending != 0 || tc.review.approvals != tc.approvals {
				t.Fatalf("got %q, %v, %d posts, %+v", got, err, posts.Load(), tc.review)
			}
			if tc.name == "invalid" && session.model != "" {
				t.Error("kept incompatible model")
			}
		})
	}
}
