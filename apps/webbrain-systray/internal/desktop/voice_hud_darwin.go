package desktop

import (
	"context"
	"errors"
	"time"
)

// VoiceHUD spans one push-to-talk gesture. Never let a result or timer from
// a cancelled gesture replace or close a newer gesture's panel.
type VoiceHUD struct {
	settings func()
	stop     context.CancelFunc
}

var gesture *VoiceHUD // AppKit main thread only

func Listen(level func() float64, stop context.CancelFunc, settings func()) *VoiceHUD {
	h := &VoiceHUD{settings: settings}
	mainThread(func() {
		if setupPanels() != nil {
			return
		}
		gesture = h
		show(card{title: tr("Listening…", "Dinliyorum…"), listening: true, meter: level}, stop)
	})
	return h
}

func (h *VoiceHUD) Transcribing(stop context.CancelFunc) {
	mainThread(func() {
		if gesture == h {
			h.stop = stop
			show(card{title: tr("Transcribing…", "Yazıya dökülüyor…"), progress: true}, stop)
		}
	})
}

// A paired browser can accept a draft for review without executing it.
func (h *VoiceHUD) SentToBrowser() {
	h.finish(tr("Sent to browser", "Tarayıcıya gönderildi"), nil)
}

func (h *VoiceHUD) Finish(err error) {
	h.finish(tr("Done", "Tamamlandı"), err)
}

func (h *VoiceHUD) finish(title string, err error) {
	mainThread(func() {
		if gesture != h {
			return
		}
		gesture = nil
		if errors.Is(err, context.Canceled) {
			if visible != nil {
				visible.close()
			}
			return
		}
		c := card{title: title, done: err == nil, dismiss: true}
		delay := 1300 * time.Millisecond
		if err != nil {
			delay = 5 * time.Second
			c.title = err.Error()
			switch {
			case errors.Is(err, errVoiceModel):
				c.title = tr("Choose a language model", "Dil modeli seç")
				c.button = tr("Settings", "Ayarlar")
			case errors.Is(err, errVisionModel):
				c.title = tr("Choose a vision model", "Görüntü modeli seç")
				c.button = tr("Settings", "Ayarlar")
			case errors.Is(err, errUnsafe):
				c.title = tr("Protected or unsupported target", "Hedef korumalı veya desteklenmiyor")
			case errors.Is(err, errChanged):
				c.title = tr("Window changed. Stopped.", "Pencere değişti. İşlem durdu.")
			case err.Error() == "no paired browser listening":
				c.title = tr("Connect a browser", "Bir tarayıcı bağla")
				c.button = tr("Settings", "Ayarlar")
			case err.Error() == "no speech detected":
				c.title = tr("No speech detected", "Konuşma algılanmadı")
			}
		}
		p := show(c, nil)
		go func() {
			timer := time.NewTimer(delay)
			defer timer.Stop()
			select {
			case <-timer.C:
			case idx := <-p.selection:
				if idx == 0 && c.button != "" && h.settings != nil {
					go h.settings()
				}
			}
			p.close()
		}()
	})
}
