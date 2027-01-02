// Package access enforces the HTTP boundaries shared by both Companion binaries.
package access

import (
	"net"
	"net/http"
	"net/url"
	"strings"

	"github.com/gin-gonic/gin"
)

// Who may use the subscriptions:
//
//   - Apps on this computer need no key. That covers native clients (no
//     Origin header), browser extensions such as WebBrain, and pages served
//     from localhost itself.
//   - Web pages from other sites are refused, so a site you visit cannot spend
//     your plans. Some extensions rewrite the Origin of every request to
//     127.0.0.1 (a common trick for Ollama); the browser still marks those
//     requests Sec-Fetch-Site: cross-site, which is checked too.
//   - Other devices can connect only when network access is on, and then need
//     the API key (the proxy checks it).

// ModelPath reports whether a path is one of the proxy's model endpoints.
func ModelPath(p string) bool {
	for _, prefix := range []string{"/v1/", "/v1beta/", "/openai/", "/backend-api/"} {
		if strings.HasPrefix(p, prefix) {
			return true
		}
	}
	return p == "/v1" || p == "/v1beta"
}

// LoopbackAddr reports whether the TCP peer is this computer.
func LoopbackAddr(remote string) bool {
	host, _, err := net.SplitHostPort(remote)
	if err != nil {
		host = remote
	}
	ip := net.ParseIP(strings.Trim(host, "[]"))
	return ip != nil && ip.IsLoopback()
}

// LocalHost accepts only loopback Host headers, which defeats DNS rebinding.
func LocalHost(host string) bool {
	h, _, err := net.SplitHostPort(host)
	if err != nil {
		h = host
	}
	return loopbackName(strings.Trim(h, "[]"))
}

func loopbackName(h string) bool {
	h = strings.ToLower(strings.TrimSuffix(h, "."))
	if h == "localhost" || strings.HasSuffix(h, ".localhost") {
		return true
	}
	ip := net.ParseIP(h)
	return ip != nil && ip.IsLoopback()
}

func ExtensionOrigin(o string) bool {
	for _, p := range []string{"chrome-extension://", "moz-extension://", "safari-web-extension://"} {
		if strings.HasPrefix(o, p) {
			return true
		}
	}
	return false
}

// LoopbackOrigin is a page served from this computer, on any port (extensions
// that rewrite Origin often drop the port).
func LoopbackOrigin(o string) bool {
	u, err := url.Parse(o)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") {
		return false
	}
	return loopbackName(u.Hostname())
}

func CrossSite(r *http.Request) bool {
	return strings.EqualFold(strings.TrimSpace(r.Header.Get("Sec-Fetch-Site")), "cross-site")
}

// LocalClientAllowed decides whether a request that arrived over loopback
// comes from something on this computer that may use the subscriptions
// without a key.
func LocalClientAllowed(r *http.Request) bool {
	origin := strings.TrimSpace(r.Header.Get("Origin"))
	switch {
	case ExtensionOrigin(origin):
		return true
	case CrossSite(r):
		return false
	case origin == "":
		return true
	}
	return LoopbackOrigin(origin)
}

// hasCredential reports whether the client sent an API key in any of the
// forms the proxy accepts.
func hasCredential(r *http.Request) bool {
	if r.Header.Get("Authorization") != "" || r.Header.Get("X-Api-Key") != "" || r.Header.Get("X-Goog-Api-Key") != "" {
		return true
	}
	q := r.URL.Query()
	return q.Get("key") != "" || q.Get("auth_token") != ""
}

func Deny(c *gin.Context, msg string) {
	c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": gin.H{"message": msg, "type": "forbidden", "code": "companion_forbidden"}})
}

const (
	MsgRebinding = "WebBrain Companion only answers to 127.0.0.1 or localhost."
	MsgWebPage   = "Web pages can't use WebBrain Companion. Browser extensions and apps on this computer can; anything else needs the API key."
	MsgNetwork   = "Network access is off. Turn on \"Allow other devices on this network\" in WebBrain Companion's Settings to connect from another device."
)

// Models runs before the proxy's own middleware on its model endpoints.
func Models(internalKey string, networkEnabled func() bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		r := c.Request
		if !ModelPath(r.URL.Path) {
			c.Next()
			return
		}
		if LoopbackAddr(r.RemoteAddr) {
			if !LocalHost(r.Host) {
				Deny(c, MsgRebinding)
				return
			}
			if LocalClientAllowed(r) {
				// Authenticate as the companion itself; whatever key the app sent
				// (WebBrain insists on one) does not matter.
				r.Header.Set("Authorization", "Bearer "+internalKey)
				c.Next()
				return
			}
			if !hasCredential(r) {
				Deny(c, MsgWebPage)
				return
			}
			c.Next() // a web page that knows the API key: the proxy checks it
			return
		}
		if networkEnabled == nil || !networkEnabled() {
			Deny(c, MsgNetwork)
			return
		}
		c.Next() // another device: the proxy checks the API key
	}
}

// NoCORS keeps the proxy's permissive CORS headers off the companion's own
// routes: web pages must not read the panel, the discovery document
// or the decision API. Browser extensions with host
// permissions do not need CORS.
func NoCORS(c *gin.Context) {
	if !strings.HasPrefix(c.Request.URL.Path, "/companion") && !strings.HasPrefix(c.Request.URL.Path, "/v1/audio/") {
		c.Next()
		return
	}
	if c.Request.Method == http.MethodOptions {
		c.AbortWithStatus(http.StatusForbidden)
		return
	}
	c.Writer = &stripCORS{ResponseWriter: c.Writer}
	c.Next()
}

type stripCORS struct {
	gin.ResponseWriter
	done bool
}

func (w *stripCORS) strip() {
	if w.done {
		return
	}
	w.done = true
	h := w.ResponseWriter.Header()
	for k := range h {
		if strings.HasPrefix(strings.ToLower(k), "access-control-") {
			h.Del(k)
		}
	}
}

func (w *stripCORS) WriteHeader(code int)        { w.strip(); w.ResponseWriter.WriteHeader(code) }
func (w *stripCORS) WriteHeaderNow()             { w.strip(); w.ResponseWriter.WriteHeaderNow() }
func (w *stripCORS) Write(b []byte) (int, error) { w.strip(); return w.ResponseWriter.Write(b) }
func (w *stripCORS) WriteString(s string) (int, error) {
	w.strip()
	return w.ResponseWriter.WriteString(s)
}
func (w *stripCORS) Flush() { w.strip(); w.ResponseWriter.Flush() }

// Local admits only requests from this computer addressed to a loopback
// name (DNS rebinding cannot reach the companion's own routes).
func Local(c *gin.Context) {
	if !LoopbackAddr(c.Request.RemoteAddr) || !LocalHost(c.Request.Host) {
		Deny(c, MsgRebinding)
		return
	}
	c.Next()
}
