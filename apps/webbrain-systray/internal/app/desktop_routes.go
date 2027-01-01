package app

import (
	"errors"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"

	"github.com/esokullu/webbrain-systray/internal/gnometray"
	"github.com/esokullu/webbrain-systray/internal/hermes"
)

// Only registered on the authenticated Linux desktop panel, not the proxy.
func (a *App) linuxTrayRoutes(api *gin.RouterGroup) {
	var setup sync.Mutex
	api.GET("/tray/gnome", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"state": gnometray.Setup(c.Request.Context(), "")})
	})
	for _, action := range []string{"install", "enable"} {
		api.POST("/tray/gnome/"+action, func(c *gin.Context) {
			if !gnometray.Desktop() || c.Request.ContentLength != 0 {
				fail(c, http.StatusBadRequest, errors.New("expected an empty GNOME request"))
				return
			}
			if !setup.TryLock() {
				fail(c, http.StatusConflict, errors.New("tray setup in progress"))
				return
			}
			defer setup.Unlock()
			c.JSON(http.StatusOK, gin.H{"state": gnometray.Setup(c.Request.Context(), action)})
		})
	}
	api.POST("/hermes/create", func(c *gin.Context) {
		var req struct {
			Name string `json:"name"`
		}
		if c.ShouldBindJSON(&req) != nil || !hermes.ValidNewName(req.Name) {
			fail(c, http.StatusBadRequest, errors.New("invalid agent name"))
			return
		}
		a.mu.Lock()
		h := &a.hermes
		if !h.cli.Webapp || h.failed || h.creating || h.opening != "" {
			a.mu.Unlock()
			fail(c, http.StatusConflict, errors.New("Hermes unavailable or busy"))
			return
		}
		h.creating = true
		cli := h.cli
		a.mu.Unlock()
		err := cli.Create(a.ctx, req.Name)
		a.mu.Lock()
		h.creating = false
		a.mu.Unlock()
		a.refreshHermes()
		if err != nil {
			fail(c, http.StatusConflict, errors.New("could not create agent"))
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
}
