package main

import (
	"context"
	"net/http"
	"sort"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/esokullu/webbrain-systray/internal/access"
	"github.com/esokullu/webbrain-systray/internal/core"
	"github.com/esokullu/webbrain-systray/internal/instance"
	"github.com/esokullu/webbrain-systray/internal/settings"
)

// The CLI shares saved subscriptions, never the desktop's LAN or model
// autostart preferences. Only a long-lived server accepts other commands.
func startProxy(s settings.Settings, port int, serve bool) (*core.Proxy, error) {
	p := core.New()
	key := "wbc-local-" + settings.RandomSecret()
	opts := core.Options{
		PreferredPort: s.Port,
		APIKeys:       []string{s.APIKey, key},
		Middleware:    []gin.HandlerFunc{access.NoCORS, access.Models(key, nil)},
	}
	if port != 0 {
		opts.PreferredPort, opts.StrictPort = port, true
	}
	if serve {
		opts.LocalPassword = settings.RandomSecret()
		opts.Routes = func(e *gin.Engine) {
			e.GET("/companion/v1/info", access.Local, func(c *gin.Context) {
				// Discovery is infrequent. Read current data on demand instead
				// of keeping a second account cache and refresh loop.
				ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
				defer cancel()
				m := p.Mgmt()
				creds, err := m.Credentials(ctx)
				if err != nil {
					c.AbortWithStatus(http.StatusServiceUnavailable)
					return
				}
				models, err := m.Models(ctx)
				if err != nil {
					c.AbortWithStatus(http.StatusServiceUnavailable)
					return
				}
				sort.Strings(models)
				c.JSON(http.StatusOK, gin.H{
					"app": "webbrain-companion", "instance_id": settings.InstanceID(s.PanelToken),
					"version": version, "base_url": p.BaseURL(), "openai_base_url": p.BaseURL() + "/v1",
					"network": false, "key_required": false, "accounts": len(creds),
					"models": models, "local_models": []string{}, "decision": gin.H{"ready": false},
				})
			})
		}
	}
	if err := p.Start(opts); err != nil {
		return nil, err
	}
	if serve {
		if err := instance.WriteRuntime(p.Port(), opts.LocalPassword); err != nil {
			p.Stop()
			return nil, err
		}
	}
	return p, nil
}
