package compass

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/esokullu/webbrain-systray/internal/logx"
)

// DefaultUpstream is the endpoint the WebBrain extension itself calls. It is
// OpenAI-compatible, and it authenticates with the device id rather than a
// key: the companion forwards the id it already holds and adds a client
// marker, so the service can tell a tray-app request from an extension one.
const DefaultUpstream = "https://api.webbrain.one/v1"

// Model aliases clients use through the companion. The upstream ids differ:
// Compass Light is "webbrain-cloud 1.0" and Max is "max", and neither is a
// safe model name for an OpenAI client.
const (
	ModelID    = "compass"
	MaxModelID = "compass-max"

	lightModelID = "webbrain-cloud 1.0"
	maxModelID   = "max"
)

// maxBody bounds one request body; the proxy in front of us already limits it.
const maxBody = 32 << 20

// Proxy is a loopback OpenAI-compatible server for WebBrain Compass. The
// companion registers it with its own proxy as a normal upstream, so models
// reach clients the same way a local llama.cpp server does.
//
// It listens on 127.0.0.1 only, on a port the operating system picks, and it
// refuses requests that a web page could have made: the device id it forwards
// is a bearer credential for the plan behind it.
type Proxy struct {
	upstream string
	deviceID string
	client   *http.Client
	srv      *http.Server
	port     int
}

// Start launches the forwarder for one device id.
func Start(deviceID string) (*Proxy, error) {
	return start(deviceID, DefaultUpstream)
}

func start(deviceID, upstream string) (*Proxy, error) {
	if strings.TrimSpace(deviceID) == "" {
		return nil, errors.New("compass: a device id is required to serve Compass")
	}
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return nil, fmt.Errorf("compass: listen: %w", err)
	}
	p := &Proxy{
		upstream: strings.TrimRight(upstream, "/"),
		deviceID: strings.TrimSpace(deviceID),
		client: &http.Client{
			// No overall timeout: a streamed answer can run for minutes. The
			// header timeout is what catches a dead upstream.
			Transport: &http.Transport{
				Proxy:                 http.ProxyFromEnvironment,
				ResponseHeaderTimeout: 90 * time.Second,
				IdleConnTimeout:       90 * time.Second,
			},
		},
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/v1/models", p.models)
	mux.HandleFunc("/v1/chat/completions", p.chat)
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "webbrain_companion_not_found", "Only /v1/models and /v1/chat/completions are served here.")
	})
	p.srv = &http.Server{
		Handler:           mux,
		ReadHeaderTimeout: 20 * time.Second,
	}
	p.port = ln.Addr().(*net.TCPAddr).Port
	go func() {
		if err := p.srv.Serve(ln); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logx.Printf("compass: serve: %v", err)
		}
	}()
	logx.Printf("compass: serving Compass on 127.0.0.1:%d", p.port)
	return p, nil
}

// BaseURL is the OpenAI-compatible root the companion registers upstream.
func (p *Proxy) BaseURL() string { return fmt.Sprintf("http://127.0.0.1:%d/v1", p.port) }

// Port is the loopback port, for logging and tests.
func (p *Proxy) Port() int { return p.port }

// Close stops the listener; in-flight streams end.
func (p *Proxy) Close() error {
	if p == nil || p.srv == nil {
		return nil
	}
	return p.srv.Close()
}

func (p *Proxy) models(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "webbrain_companion_method", "Use GET.")
		return
	}
	if !localRequest(r) {
		writeError(w, http.StatusForbidden, "webbrain_companion_local_only", "This endpoint serves this computer only.")
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{
		"object": "list",
		"data": []map[string]any{
			{"id": ModelID, "object": "model", "owned_by": "webbrain", "description": "WebBrain Compass"},
			{"id": MaxModelID, "object": "model", "owned_by": "webbrain", "description": "WebBrain Compass Max"},
		},
	})
}

func (p *Proxy) chat(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "webbrain_companion_method", "Use POST.")
		return
	}
	if !localRequest(r) {
		writeError(w, http.StatusForbidden, "webbrain_companion_local_only", "This endpoint serves this computer only.")
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, maxBody))
	if err != nil {
		writeError(w, http.StatusBadRequest, "webbrain_companion_bad_request", "Could not read the request body.")
		return
	}
	body, err = rewriteModel(body)
	if err != nil {
		writeError(w, http.StatusBadRequest, "webbrain_companion_bad_request", "The request body is not valid JSON.")
		return
	}

	req, err := http.NewRequestWithContext(r.Context(), http.MethodPost, p.upstream+"/chat/completions", bytes.NewReader(body))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "webbrain_companion_request", "Could not build the upstream request.")
		return
	}
	req.Header.Set("Content-Type", "application/json")
	// The identity Compass meters: the extension's device id (Murshid hands it
	// over, or the companion generated one), plus the client marker the
	// service uses to require a paid plan for tray-app traffic.
	req.Header.Set("X-WebBrain-Device-Id", p.deviceID)
	req.Header.Set("X-WebBrain-Client", "companion")
	if accept := r.Header.Get("Accept"); accept != "" {
		req.Header.Set("Accept", accept)
	}

	resp, err := p.client.Do(req)
	if err != nil {
		logx.Printf("compass: upstream: %v", err)
		writeError(w, http.StatusBadGateway, "webbrain_companion_unreachable", "Could not reach WebBrain Compass. Check this computer's connection and try again.")
		return
	}
	defer resp.Body.Close()

	for _, h := range []string{"Content-Type", "Cache-Control", "Retry-After"} {
		if v := resp.Header.Get(h); v != "" {
			w.Header().Set(h, v)
		}
	}
	w.WriteHeader(resp.StatusCode)
	streamCopy(w, resp.Body)
}

// rewriteModel maps the client-facing aliases to the ids the service meters,
// so a client that skips the proxy's own mapping still works.
func rewriteModel(body []byte) ([]byte, error) {
	var payload map[string]any
	if err := json.Unmarshal(body, &payload); err != nil {
		return nil, err
	}
	switch model, _ := payload["model"].(string); strings.ToLower(strings.TrimSpace(model)) {
	case ModelID, lightModelID:
		payload["model"] = lightModelID
	case MaxModelID, maxModelID, "webbrain-cloud-max 1.0", "webbrain compass max 1.0":
		payload["model"] = maxModelID
	}
	return json.Marshal(payload)
}

// localRequest refuses anything a browser could have produced. The listener is
// loopback-only, but a page can still target 127.0.0.1, and the device id
// behind this server spends a real plan.
//
// The proxy calls this listener server-to-server, so a legitimate request has
// no Origin and no Sec-Fetch-Site. Browsers always send at least one of them,
// and extensions that rewrite Origin to 127.0.0.1 still send
// Sec-Fetch-Site: cross-site, so both headers are refused outright rather than
// checked for loopback: a page on this computer is not a client of this
// listener either. The Host header is checked too, which defeats DNS
// rebinding to the port.
func localRequest(r *http.Request) bool {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil {
		if ip := net.ParseIP(strings.Trim(host, "[]")); ip == nil || !ip.IsLoopback() {
			return false
		}
	}
	if !loopbackName(r.Host) {
		return false
	}
	return strings.TrimSpace(r.Header.Get("Origin")) == "" &&
		strings.TrimSpace(r.Header.Get("Sec-Fetch-Site")) == ""
}

func loopbackName(host string) bool {
	h, _, err := net.SplitHostPort(host)
	if err != nil {
		h = host
	}
	h = strings.ToLower(strings.TrimSuffix(strings.Trim(h, "[]"), "."))
	if h == "localhost" || strings.HasSuffix(h, ".localhost") {
		return true
	}
	ip := net.ParseIP(h)
	return ip != nil && ip.IsLoopback()
}

func streamCopy(w http.ResponseWriter, body io.Reader) {
	flusher, _ := w.(http.Flusher)
	buf := make([]byte, 8<<10)
	for {
		n, err := body.Read(buf)
		if n > 0 {
			if _, werr := w.Write(buf[:n]); werr != nil {
				return
			}
			if flusher != nil {
				flusher.Flush()
			}
		}
		if err != nil {
			return
		}
	}
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"message": message,
			"type":    "webbrain_companion_error",
			"code":    code,
		},
	})
}
