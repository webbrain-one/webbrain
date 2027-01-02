// Package i18n holds the tray menu strings (English and Turkish). The panel
// carries its own copy in JavaScript.
package i18n

import (
	"os"
	"strings"
	"sync"
)

var catalog = map[string]map[string]string{
	"en": {
		"tray_connected":      "Connected",
		"tray_local_models":   "Local models",
		"tray_decision_model": "Decision model",
		"tray_subscriptions":  "Subscriptions",
		"tray_settings":       "Settings",
		"tray_open_companion": "Open Companion",
		"tray_create_agent":   "Create agent…",
		"tray_refresh_agent":  "Refresh",
		"tray_bot_hint":       "Updates may take up to a minute.",
		"tray_bot_check":      "Checking profiles…",

		"hermes_agents":  "Hermes agents",
		"hermes_default": "Default",
		"hermes_online":  "Gateway running",
		"hermes_offline": "Gateway stopped",
		"hermes_opening": "Opening Webapp…",
		"hermes_open":    "Open Hermes Webapp",
		"hermes_update":  "Update Hermes to open Webapp…",
		"hermes_retry":   "Couldn’t list Hermes agents · Retry",
		"hermes_failed":  "Webapp did not open. Check Hermes and try again.",

		// Windows local dictation.
		"dictation_start":       "Enable dictation · Ctrl+Alt+Space",
		"dictation_stop":        "Stop dictation · Ctrl+Alt+Space",
		"dictation_setup":       "Set up offline dictation…",
		"dictation_settings":    "Dictation settings…",
		"dictation_issue":       "Dictation issue · View details…",
		"dictation_recording":   "WebBrain · Listening…   Esc to cancel",
		"dictation_processing":  "WebBrain · Transcribing…   Esc to cancel",
		"dictation_inserted":    "WebBrain · Text inserted",
		"dictation_busy":        "Ctrl+Alt+Space is already in use.",
		"dictation_quiet":       "No speech detected. Hold Ctrl+Alt+Space while speaking.",
		"dictation_failed":      "Could not transcribe. Check Offline dictation and try again.",
		"dictation_timeout":     "Dictation expired. Try again.",
		"dictation_microphone":  "Check your microphone and allow desktop apps to use it in Windows Settings.",
		"dictation_limit":       "Recording cancelled after 60 seconds.",
		"dictation_target":      "Place the cursor in an editable text area with no selection, then try again.",
		"dictation_changed":     "The window or cursor changed. Dictate again.",
		"dictation_text":        "Use up to 500 characters of non-sensitive text on one line.",
		"dictation_unconfirmed": "Could not verify the insertion. Check the text before trying again.",

		"running":            "Running",
		"stopped":            "Not running",
		"copy":               "Copy",
		"copy_hint":          "Click to copy",
		"add":                "Add subscription…",
		"paused":             "paused",
		"quota_loading":      "reading usage…",
		"voice_start":        "Enable voice commands · ⌃⇧Space",
		"live_stop":          "End Live Voice · Microphone on",
		"voice_stop":         "Stop voice commands · ⌃⇧Space",
		"voice_setup":        "Set up voice commands…",
		"voice_settings":     "Voice command settings…",
		"voice_issue":        "Voice command error · View details…",
		"quota_error":        "usage unavailable",
		"quota_none":         "usage not reported",
		"compass":            "WebBrain Compass",
		"voice_fallback":     "Unmatched command text → %s",
		"open_panel":         "Open panel…",
		"ide_installing":     "Developer IDE · Installing…",
		"ide_starting":       "Developer IDE · Starting…",
		"ide_stopping":       "Developer IDE · Stopping…",
		"ide_error":          "Developer IDE · Check settings…",
		"ide_stop":           "Stop Developer IDE",
		"quit":               "Quit WebBrain Companion",
		"dur_days":           "%dd",
		"dur_hours":          "%dh %02dm",
		"dur_minutes":        "%dm",
		"port_moved":         "Another app (often CLIProxyAPI or EasyCLIProxyAPI) uses port %d, so the companion runs on %d. Use the address shown here in WebBrain.",
		"port_failed":        "Port %d is unavailable. The companion is still running on port %d.",
		"key_failed":         "Could not rotate the API key. The previous key is still in use.",
		"network_failed":     "Network access stays off: another app uses port %d on the network. Pick another port in Settings and try again.",
		"update_now":         "Update to %s and restart",
		"update_downloading": "Downloading update %s…",
		"update_installing":  "Installing update %s…",
		// macOS menu bar while the panel window is open
		"menu_hide":       "Hide WebBrain Companion",
		"menu_edit":       "Edit",
		"menu_undo":       "Undo",
		"menu_redo":       "Redo",
		"menu_cut":        "Cut",
		"menu_paste":      "Paste",
		"menu_select_all": "Select All",
		"menu_window":     "Window",
		"menu_minimize":   "Minimize",
		"menu_close":      "Close",
	},
	"tr": {
		"tray_connected":      "Bağlı",
		"tray_local_models":   "Yerel modeller",
		"tray_decision_model": "Karar modeli",
		"tray_subscriptions":  "Abonelikler",
		"tray_settings":       "Ayarlar",
		"tray_open_companion": "Companion’ı aç",
		"tray_create_agent":   "Bot oluştur…",
		"tray_refresh_agent":  "Yenile",
		"tray_bot_hint":       "Güncelleme bir dakika sürebilir.",
		"tray_bot_check":      "Profiller kontrol ediliyor…",

		"hermes_agents":  "Hermes botları",
		"hermes_default": "Varsayılan",
		"hermes_online":  "Gateway açık",
		"hermes_offline": "Gateway kapalı",
		"hermes_opening": "Webapp açılıyor…",
		"hermes_open":    "Hermes Webapp’i aç",
		"hermes_update":  "Webapp için Hermes’i güncelle…",
		"hermes_retry":   "Hermes botları listelenemedi · Tekrar dene",
		"hermes_failed":  "Webapp açılmadı. Hermes’i kontrol edip tekrar deneyin.",

		// Windows local dictation.
		"dictation_start":       "Dikteyi aç · Ctrl+Alt+Boşluk",
		"dictation_stop":        "Dikteyi durdur · Ctrl+Alt+Boşluk",
		"dictation_setup":       "Çevrimdışı dikteyi kur…",
		"dictation_settings":    "Dikte ayarları…",
		"dictation_issue":       "Dikte sorunu · Ayrıntıları göster…",
		"dictation_recording":   "WebBrain · Dinliyorum…   İptal için Esc",
		"dictation_processing":  "WebBrain · Yazıya döküyorum…   İptal için Esc",
		"dictation_inserted":    "WebBrain · Metin eklendi",
		"dictation_busy":        "Ctrl+Alt+Boşluk başka bir uygulama tarafından kullanılıyor.",
		"dictation_quiet":       "Konuşma algılanmadı. Konuşurken Ctrl+Alt+Boşluk tuşlarını basılı tutun.",
		"dictation_failed":      "Yazıya dökülemedi. Çevrimdışı dikteyi kontrol edip yeniden deneyin.",
		"dictation_timeout":     "Dikte süresi doldu. Yeniden deneyin.",
		"dictation_microphone":  "Mikrofonu kontrol edin ve Windows ayarlarından masaüstü uygulamalarına izin verin.",
		"dictation_limit":       "Kayıt 60 saniye sonra iptal edildi.",
		"dictation_target":      "Metin seçmeden imleci düzenlenebilir bir alana yerleştirip yeniden deneyin.",
		"dictation_changed":     "Pencere veya imleç değişti. Yeniden dikte edin.",
		"dictation_text":        "Tek satırda en fazla 500 karakter yazın. Hassas bilgi kullanmayın.",
		"dictation_unconfirmed": "Metin eklenmiş olabilir. Yeniden denemeden önce kontrol edin.",

		"running":            "Çalışıyor",
		"stopped":            "Çalışmıyor",
		"copy":               "Kopyala",
		"copy_hint":          "Kopyalamak için tıkla",
		"add":                "Abonelik ekle…",
		"paused":             "duraklatıldı",
		"quota_loading":      "kullanım okunuyor…",
		"voice_start":        "Sesli komutları aç · ⌃⇧Boşluk",
		"live_stop":          "Canlı sesi bitir · Mikrofon açık",
		"voice_stop":         "Sesli komutları durdur · ⌃⇧Boşluk",
		"voice_setup":        "Sesli komutları kur…",
		"voice_settings":     "Sesli komut ayarları…",
		"voice_issue":        "Sesli komut hatası · Ayrıntıları göster…",
		"quota_error":        "kullanım okunamadı",
		"quota_none":         "kullanım bildirilmiyor",
		"compass":            "WebBrain Compass",
		"voice_fallback":     "Eşleşmeyen komutların metni → %s",
		"open_panel":         "Paneli aç…",
		"ide_installing":     "Developer IDE · Kuruluyor…",
		"ide_starting":       "Developer IDE · Başlatılıyor…",
		"ide_stopping":       "Developer IDE · Durduruluyor…",
		"ide_error":          "Developer IDE · Ayarları kontrol et…",
		"ide_stop":           "Developer IDE’yi durdur",
		"quit":               "WebBrain Companion'dan çık",
		"dur_days":           "%d gün",
		"dur_hours":          "%d sa %02d dk",
		"dur_minutes":        "%d dk",
		"port_moved":         "%d portunu başka bir uygulama (çoğu zaman CLIProxyAPI ya da EasyCLIProxyAPI) kullanıyor, bu yüzden Companion %d portunda çalışıyor. WebBrain'de burada gösterilen adresi kullan.",
		"port_failed":        "%d portu kullanılamıyor. Companion hâlâ %d portunda çalışıyor.",
		"key_failed":         "API anahtarı yenilenemedi. Önceki anahtar kullanılmaya devam ediyor.",
		"network_failed":     "Ağ erişimi kapalı kaldı: %d portunu ağda başka bir uygulama kullanıyor. Ayarlar'dan başka bir port seçip tekrar dene.",
		"update_now":         "%s sürümüne güncelle ve yeniden başlat",
		"update_downloading": "%s güncellemesi indiriliyor…",
		"update_installing":  "%s güncellemesi kuruluyor…",
		"menu_hide":          "WebBrain Companion'ı Gizle",
		"menu_edit":          "Düzen",
		"menu_undo":          "Geri Al",
		"menu_redo":          "Yinele",
		"menu_cut":           "Kes",
		"menu_paste":         "Yapıştır",
		"menu_select_all":    "Tümünü Seç",
		"menu_window":        "Pencere",
		"menu_minimize":      "Küçült",
		"menu_close":         "Kapat",
	},
}

var (
	mu   sync.RWMutex
	lang = "en"
)

// Set chooses the language ("" detects it from the environment).
func Set(l string) {
	if l == "" {
		l = detect()
	}
	if _, ok := catalog[l]; !ok {
		l = "en"
	}
	mu.Lock()
	lang = l
	mu.Unlock()
}

func Lang() string {
	mu.RLock()
	defer mu.RUnlock()
	return lang
}

// T returns the string for key in the current language.
func T(key string) string {
	mu.RLock()
	l := lang
	mu.RUnlock()
	if s, ok := catalog[l][key]; ok {
		return s
	}
	return catalog["en"][key]
}

func detect() string {
	for _, env := range []string{"LC_ALL", "LC_MESSAGES", "LANG", "LANGUAGE"} {
		if v := os.Getenv(env); v != "" {
			return normalize(v)
		}
	}
	return normalize(systemLocale())
}

func normalize(v string) string {
	v = strings.ToLower(v)
	if strings.HasPrefix(v, "tr") {
		return "tr"
	}
	return "en"
}
