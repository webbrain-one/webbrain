package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"strings"
	"testing"
	"testing/synctest"
	"time"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/core"
)

type fakeLogin struct {
	start     core.LoginStart
	status    string
	submitted []string
	canceled  bool
}

func (f *fakeLogin) StartTerminalLogin(context.Context, string) (core.LoginStart, error) {
	return f.start, nil
}

func (f *fakeLogin) LoginStatus(context.Context, string) (string, string, error) {
	return f.status, "private upstream message", nil
}

func (f *fakeLogin) SubmitCallback(_ context.Context, provider, raw string) error {
	f.submitted = append(f.submitted, provider+" "+raw)
	return nil
}

func (f *fakeLogin) CancelLogin(ctx context.Context, state string) error {
	f.canceled = ctx.Err() == nil && state == f.start.State
	return nil
}

func TestPastedCallback(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		const target = "http://127.0.0.1:8327/callback"
		const callback = target + "?state=pending&code=private-code"
		api := &fakeLogin{start: core.LoginStart{
			State: "pending",
			URL:   "https://provider.test/login?state=pending&redirect_uri=" + url.QueryEscape(target),
		}, status: "ok"}
		var out bytes.Buffer
		c := console{out: &out, port: 8327, input: readLines(t.Context(), strings.NewReader(
			target+"?state=wrong&code=private-code\n"+callback+"\n"))}
		p, _ := accounts.Lookup("devin")
		if err := c.login(t.Context(), p, api); err != nil {
			t.Fatal(err)
		}
		if len(api.submitted) != 1 || api.submitted[0] != "devin "+callback || api.canceled {
			t.Fatal("expected only the matching callback to be submitted")
		}
		if !strings.Contains(out.String(), api.start.URL) || !strings.Contains(out.String(), "Signed in") ||
			!strings.Contains(out.String(), "does not match") || strings.Contains(out.String(), "private-code") {
			t.Fatalf("unexpected sign-in output: %q", out.String())
		}
	})
}

func TestDeviceLogin(t *testing.T) {
	for _, tc := range []struct {
		name, status, input, want string
	}{
		{"approved with closed stdin", "ok", "", "Signed in to Grok"},
		{"canceled", "wait", "cancel\n", "canceled"},
		{"expired", "wait", "", "expired"},
		{"denied", "error", "", "failed"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				api := &fakeLogin{status: tc.status, start: core.LoginStart{
					URL: "https://provider.test/device", State: "pending", Flow: "device",
					UserCode: "1234-5678", ExpiresIn: 6,
				}}
				var out bytes.Buffer
				c := console{out: &out, input: readLines(t.Context(), strings.NewReader(tc.input))}
				p, _ := accounts.Lookup("xai")
				err := c.login(t.Context(), p, api)
				if (err == nil) != (tc.status == "ok") || api.canceled != (err != nil) || len(api.submitted) != 0 {
					t.Fatalf("got error %v, canceled %t, submitted %d", err, api.canceled, len(api.submitted))
				}
				got := out.String() + fmt.Sprint(err)
				if !strings.Contains(got, tc.want) || !strings.Contains(got, api.start.UserCode) ||
					!strings.Contains(got, api.start.URL) || strings.Contains(got, "private upstream") ||
					strings.Contains(got, "redirect URL") {
					t.Fatalf("unexpected flow: %q", got)
				}
			})
		})
	}
}

func TestInterruptedLoginCancelsPendingState(t *testing.T) {
	api := &fakeLogin{start: core.LoginStart{State: "pending", Flow: "device", URL: "https://provider.test/login"}}
	ctx, stop := context.WithCancel(t.Context())
	stop()
	c := console{out: &bytes.Buffer{}}
	err := c.login(ctx, accounts.Provider{Name: "test"}, api)
	if !errors.Is(err, context.Canceled) || !api.canceled {
		t.Fatalf("err=%v, canceled=%t", err, api.canceled)
	}
}

func TestCallbackValidation(t *testing.T) {
	const base = "http://localhost:1455/auth/callback"
	u, _ := url.Parse(base)
	for _, raw := range []string{
		base + "?code=one&state=other",
		base + "?code=one&state=s&state=s",
		base + "?code=one&code=two&state=s",
		base + "?state=s",
		base + "?state=s&code=one&error=denied",
		base + "?state=s&code=one#fragment",
		"http://localhost:1455/elsewhere?code=one&state=s",
		"http://localhost:9999/auth/callback?code=one&state=s",
		"http://name@localhost:1455/auth/callback?code=one&state=s",
		"https://example.com/auth/callback?code=one&state=s",
	} {
		if validCallback(u, "s", raw) {
			t.Errorf("accepted invalid callback %q", raw)
		}
	}
	if !validCallback(u, "s", base+"?error=access_denied&state=s") {
		t.Error("provider denial should be delivered to the pending flow")
	}
	for _, redirect := range []string{"http://0.0.0.0:9999/callback", "https://provider.test/callback", "http://localhost/callback"} {
		link, _ := url.Parse("https://provider.test/?state=s&redirect_uri=" + url.QueryEscape(redirect))
		if _, err := parseRedirect(link, "s"); err == nil {
			t.Errorf("accepted unsafe redirect %q", redirect)
		}
	}
}

func freePort(t *testing.T) int {
	t.Helper()
	l, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer l.Close()
	return l.Addr().(*net.TCPAddr).Port
}

func TestLoopbackCallback(t *testing.T) {
	target, _ := url.Parse(fmt.Sprintf("http://localhost:%d/auth/callback", freePort(t)))
	in := make(chan string, 1)
	srv, err := listenCallback(target, "pending", in)
	if err != nil {
		t.Fatal(err)
	}
	defer srv.Close()
	client := &http.Client{Timeout: 2 * time.Second}
	for _, tc := range []struct {
		host, state string
		want        int
	}{
		{"site.example", "pending", http.StatusBadRequest},
		{target.Host, "wrong", http.StatusBadRequest},
		{target.Host, "pending", http.StatusOK},
	} {
		req, _ := http.NewRequest("GET", "http://127.0.0.1:"+target.Port()+target.Path+"?state="+tc.state+"&code=test", nil)
		req.Host = tc.host
		res, err := client.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		if res.StatusCode != tc.want || res.Header.Get("Cache-Control") != "no-store" {
			t.Errorf("got HTTP %d and cache control %q", res.StatusCode, res.Header.Get("Cache-Control"))
		}
	}
	if len(in) != 1 || <-in != target.String()+"?state=pending&code=test" {
		t.Fatal("valid local redirect was not delivered")
	}
}
