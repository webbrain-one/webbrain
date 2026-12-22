package desktop

import (
	"context"
	"errors"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

func TestCompassPreparationOnlyForSelectedModel(t *testing.T) {
	cancelled, cancel := context.WithCancel(context.Background())
	cancel()
	for _, tc := range []struct {
		ctx       context.Context
		model, id string
	}{
		{context.Background(), "", compass.NewGuid()},
		{context.Background(), "my-model", compass.NewGuid()},
		{context.Background(), "provider/compass", compass.NewGuid()},
		{context.Background(), compass.ModelID, "missing"},
		{cancelled, compass.ModelID, compass.NewGuid()},
	} {
		ctx, release := prepareCompass(tc.ctx, tc.model, tc.id, nil)
		release()
		if ctx != tc.ctx {
			t.Fatal("unexpected preparation")
		}
	}
}

func TestCompassUsesPreparedTLSOnce(t *testing.T) {
	for _, status := range []int{200, 307, 503} {
		t.Run(http.StatusText(status), func(t *testing.T) {
			c := newClient(8327)
			c.deviceID = compass.NewGuid()
			var requests atomic.Int32
			server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				requests.Add(1)
				if r.Host != "api.webbrain.one" || r.Method != http.MethodPost || r.URL.Path != "/v1/voice/commands" ||
					r.Header.Get("X-WebBrain-Device-Id") != c.deviceID {
					t.Error("wrong Compass request")
				}
				w.Header().Set("Location", "https://example.org")
				w.WriteHeader(status)
				io.WriteString(w, `{"action":"ask"}`)
			}))
			defer server.Close()
			transport := server.Client().Transport.(*http.Transport).Clone()
			transport.TLSClientConfig.ServerName = "example.com"
			transport.DialContext = func(ctx context.Context, network, addr string) (net.Conn, error) {
				if network != "tcp" || addr != "api.webbrain.one:443" {
					return nil, errors.New("wrong Compass destination")
				}
				return (&net.Dialer{}).DialContext(ctx, network, server.Listener.Addr().String())
			}
			c.http.Transport = commandTransport(func(*http.Request) (*http.Response, error) {
				t.Error("unexpected fallback")
				return nil, errors.New("no fallback")
			})
			ctx, release := prepareCompass(context.Background(), compass.ModelID, c.deviceID, transport)
			defer release()
			intent, err := c.classify(ctx, compass.ModelID, "Summarize the article")
			if status == 200 && (err != nil || intent.Kind != "ask") || status != 200 && err == nil {
				t.Fatalf("unexpected result: %v, %v", intent, err)
			}
			if requests.Load() != 1 || takeCompassConnection(ctx) != nil {
				t.Fatal("command replayed or connection left available")
			}
		})
	}
}

func TestCompassPreparationFailureFallsBack(t *testing.T) {
	c := newClient(8327)
	c.deviceID = compass.NewGuid()
	transport := &http.Transport{DialContext: func(context.Context, string, string) (net.Conn, error) {
		return nil, errors.New("speculative dial failed")
	}}
	calls := 0
	c.http.Transport = commandTransport(func(*http.Request) (*http.Response, error) {
		calls++
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(`{"action":"ask"}`))}, nil
	})
	ctx, release := prepareCompass(context.Background(), compass.ModelID, c.deviceID, transport)
	defer release()
	intent, err := c.classify(ctx, compass.ModelID, "Summarize")
	if err != nil || intent.Kind != "ask" || calls != 1 {
		t.Fatalf("bad fallback: %v, %v, %d calls", intent, err, calls)
	}
}

func TestCompassUnusedConnectionSendsNothing(t *testing.T) {
	client, peer := net.Pipe()
	defer peer.Close()
	dialed := make(chan struct{})
	transport := &http.Transport{DialTLSContext: func(context.Context, string, string) (net.Conn, error) {
		close(dialed)
		return client, nil
	}}
	ctx, release := prepareCompass(context.Background(), compass.ModelID, compass.NewGuid(), transport)
	defer release()
	select {
	case <-dialed:
	case <-time.After(time.Second):
		t.Fatal("handshake did not start during transcription")
	}
	release()
	peer.SetReadDeadline(time.Now().Add(time.Second))
	if n, err := peer.Read(make([]byte, 1)); n != 0 || err != io.EOF || ctx.Err() != nil {
		t.Fatalf("expected silent close, got %d bytes, %v, command %v", n, err, ctx.Err())
	}
}

func TestCompassCancellationInterruptsDial(t *testing.T) {
	parent, cancel := context.WithCancel(context.Background())
	defer cancel()
	stopped := make(chan struct{})
	transport := &http.Transport{DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
		<-ctx.Done()
		close(stopped)
		return nil, ctx.Err()
	}}
	ctx, release := prepareCompass(parent, compass.ModelID, compass.NewGuid(), transport)
	defer release()
	cancel()
	select {
	case <-stopped:
	case <-time.After(time.Second):
		t.Fatal("dial was not cancelled")
	}
	c := newClient(8327)
	c.deviceID = compass.NewGuid()
	c.http.Transport = commandTransport(func(*http.Request) (*http.Response, error) {
		t.Fatal("cancelled command attempted a request")
		return nil, context.Canceled
	})
	if _, err := c.classify(ctx, compass.ModelID, "Summarize"); err != context.Canceled {
		t.Fatalf("expected cancellation, got %v", err)
	}
}
