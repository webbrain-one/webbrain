package desktop

import (
	"context"
	"net"
	"net/http"
	"net/url"
	"time"

	"github.com/esokullu/webbrain-systray/internal/compass"
)

type compassConnectionKey struct{}

type compassConnection struct {
	ctx   context.Context
	ready chan *http.ClientConn
}

// PrepareCompass overlaps one anonymous TLS handshake with transcription.
// It sends no HTTP request. Call release even for purely local shortcuts.
func PrepareCompass(ctx context.Context, model, deviceID string) (context.Context, func()) {
	// No environment proxy. Use the same certificate checks as newClient.
	return prepareCompass(ctx, model, deviceID, &http.Transport{})
}

func prepareCompass(ctx context.Context, model, deviceID string, transport *http.Transport) (context.Context, func()) {
	if model != compass.ModelID || !compass.ValidGuid(deviceID) || ctx.Err() != nil {
		return ctx, func() {}
	}
	origin, err := url.Parse(compass.DefaultUpstream)
	if err != nil || origin.Scheme != "https" || origin.Hostname() == "" {
		return ctx, func() {}
	}

	address := origin.Host
	if origin.Port() == "" {
		address = net.JoinHostPort(origin.Hostname(), "443")
	}
	// Expire unused connections promptly, including when speech recognition
	// takes longer than the upstream's idle timeout.
	warm, release := context.WithTimeout(ctx, 2*time.Second)
	p := &compassConnection{ctx: warm, ready: make(chan *http.ClientConn)}
	go func() {
		defer close(p.ready)
		conn, err := transport.NewClientConn(warm, "https", address)
		if err != nil {
			return
		}
		// Transfer ownership to exactly one command, or close it ourselves.
		select {
		case p.ready <- conn:
		case <-warm.Done():
			conn.Close()
		}
	}()
	return context.WithValue(ctx, compassConnectionKey{}, p), release
}

func takeCompassConnection(ctx context.Context) *http.ClientConn {
	p, _ := ctx.Value(compassConnectionKey{}).(*compassConnection)
	if p == nil {
		return nil
	}
	select {
	case <-ctx.Done():
		return nil
	case <-p.ctx.Done():
		return nil
	case conn := <-p.ready:
		if conn != nil && (p.ctx.Err() != nil || conn.Err() != nil) {
			conn.Close()
			return nil
		}
		return conn
	}
}
