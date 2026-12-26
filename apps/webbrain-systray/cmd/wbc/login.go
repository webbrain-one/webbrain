package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/accounts"
	"github.com/esokullu/webbrain-systray/internal/core"
)

type loginAPI interface {
	StartTerminalLogin(context.Context, string) (core.LoginStart, error)
	SubmitCallback(context.Context, string, string) error
	LoginStatus(context.Context, string) (string, string, error)
	CancelLogin(context.Context, string) error
}

func (c *console) login(ctx context.Context, provider accounts.Provider, api loginAPI) error {
	start, cancel := context.WithTimeout(ctx, 30*time.Second)
	ls, err := api.StartTerminalLogin(start, provider.ID)
	cancel()
	if err != nil || ls.State == "" {
		return fmt.Errorf("could not start %s sign-in. Check your connection and try again", provider.Name)
	}
	complete := false
	defer func() {
		if !complete {
			// The original context may already be canceled by Ctrl+C.
			cleanup, cancel := context.WithTimeout(context.Background(), 3*time.Second)
			defer cancel()
			_ = api.CancelLogin(cleanup, ls.State)
		}
	}()

	link, err := url.Parse(ls.URL)
	if err != nil || link.Scheme != "https" || link.Hostname() == "" || link.User != nil || plain(ls.URL) != ls.URL {
		return errors.New("the provider did not return a valid sign-in link")
	}
	device := ls.Flow == "device" || provider.Flow == "device"
	var redirect *url.URL
	var callbacks <-chan string
	if !device {
		redirect, err = parseRedirect(link, ls.State)
		if err != nil {
			return err
		}
		// Devin redirects to the proxy itself. The other providers use
		// dedicated ports, which may be busy or on the user's SSH client.
		if redirect.Port() != strconv.Itoa(c.port) {
			incoming := make(chan string, 1)
			srv, err := listenCallback(redirect, ls.State, incoming)
			if err != nil {
				fmt.Fprintln(c.out, "The callback port is busy. You can still paste the final address below.")
			} else {
				defer srv.Close()
				callbacks = incoming
			}
		}
		if c.terminal != nil {
			restore, err := hideInput(c.terminal.Fd())
			if err != nil {
				return errors.New("could not hide terminal input for the callback")
			}
			defer restore()
		}
	}
	fmt.Fprintf(c.out, "\nOpen this link in your browser to sign in to %s\n\n%s\n\n", provider.Name, ls.URL)
	if ls.UserCode != "" {
		fmt.Fprintf(c.out, "Enter this code when prompted    %s\n\n", plain(ls.UserCode))
	}
	if !device {
		fmt.Fprintln(c.out, "If the browser cannot reach localhost, paste the full redirect URL here and press Enter. Input is hidden.")
	}
	fmt.Fprintln(c.out, "Waiting for approval. Type cancel and press Enter to stop signing in.")

	wait := 5*time.Minute + 15*time.Second
	if device {
		wait = 31 * time.Minute
	}
	if ls.ExpiresIn > 0 && ls.ExpiresIn < int(wait.Seconds()) {
		wait = time.Duration(ls.ExpiresIn) * time.Second
	}
	ctx, cancel = context.WithTimeout(ctx, wait)
	defer cancel()
	poll := time.NewTicker(1500 * time.Millisecond)
	defer poll.Stop()
	input := c.input
	submitted := false
	for {
		var raw string
		select {
		case <-ctx.Done():
			if errors.Is(ctx.Err(), context.DeadlineExceeded) {
				return errors.New("sign-in expired. Run wbc login to get a new link")
			}
			return ctx.Err()
		case <-poll.C:
			check, stop := context.WithTimeout(ctx, 8*time.Second)
			status, _, err := api.LoginStatus(check, ls.State)
			stop()
			if err != nil {
				return errors.New("lost contact with Companion during sign-in")
			}
			switch status {
			case "ok":
				complete = true
				fmt.Fprintf(c.out, "Signed in to %s.\n", provider.Name)
				return nil
			case "wait":
				continue
			default:
				// Provider errors can include private callback values.
				return errors.New("sign-in failed or expired. Run wbc login to try again")
			}
		case line, ok := <-input:
			if !ok {
				input = nil // Keep polling for browser and device approval without stdin.
				continue
			}
			if strings.EqualFold(line, "cancel") {
				return errors.New("sign-in canceled")
			}
			if line == "" || device || submitted {
				continue
			}
			raw = line
		case raw = <-callbacks:
		}
		if submitted {
			continue
		}
		if !validCallback(redirect, ls.State, raw) {
			fmt.Fprintln(c.out, "That address does not match this sign-in. Paste the full redirect URL from the same browser tab.")
			continue
		}
		if err := api.SubmitCallback(ctx, provider.ID, raw); err != nil {
			fmt.Fprintln(c.out, "Could not submit the redirect. Check the address or type cancel.")
			continue
		}
		submitted = true
		fmt.Fprintln(c.out, "Redirect received. Finishing sign-in…")
	}
}

func parseRedirect(link *url.URL, state string) (*url.URL, error) {
	q := link.Query()
	u, err := url.Parse(q.Get("redirect_uri"))
	if err != nil || u.Scheme != "http" || u.User != nil || u.Port() == "" ||
		(u.Hostname() != "localhost" && u.Hostname() != "127.0.0.1") ||
		u.Path == "" || u.RawQuery != "" || u.Fragment != "" || q.Get("state") != state {
		return nil, errors.New("the provider returned an unexpected callback address")
	}
	return u, nil
}

// Both input paths must refer to this exact sign-in. The SDK also verifies
// the state against the pending provider before it exchanges the code.
func validCallback(target *url.URL, state, raw string) bool {
	u, err := url.Parse(raw)
	if err != nil || target == nil || u.Scheme != target.Scheme || u.Host != target.Host ||
		u.Path != target.Path || u.User != nil || u.Fragment != "" {
		return false
	}
	q, err := url.ParseQuery(u.RawQuery)
	return err == nil && len(q["state"]) == 1 && q.Get("state") == state &&
		((len(q["code"]) == 1 && q.Get("code") != "" && !q.Has("error")) ||
			(len(q["error"]) == 1 && q.Get("error") != "" && !q.Has("code")))
}

func listenCallback(target *url.URL, state string, incoming chan<- string) (*http.Server, error) {
	ln, err := net.Listen("tcp4", net.JoinHostPort("127.0.0.1", target.Port()))
	if err != nil {
		return nil, err
	}
	srv := &http.Server{ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 5 * time.Second}
	srv.Handler = http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		raw := "http://" + r.Host + r.URL.RequestURI()
		if r.Method != http.MethodGet || !validCallback(target, state, raw) {
			http.Error(w, "This address does not match the pending sign-in.", http.StatusBadRequest)
			return
		}
		select {
		case incoming <- raw:
			_, _ = io.WriteString(w, "Return to WebBrain Companion in your terminal to check the result. You can close this tab.")
		default:
			http.Error(w, "A redirect is already pending.", http.StatusConflict)
		}
	})
	go func() { _ = srv.Serve(ln) }()
	return srv, nil
}
