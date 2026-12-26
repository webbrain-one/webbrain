// Package windictation inserts a single local voice transcript into a focused
// Windows text editor. No editor content is read or copied to the clipboard.
package windictation

import (
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

const (
	wsChild     = 0x40000000
	wsDisabled  = 0x08000000
	esMultiline = 0x0004
	esPassword  = 0x0020
	esReadOnly  = 0x0800
	esNumber    = 0x2000
)

// Standard edit controls expose a caret and undo even on a single line.
// Check the enclosing window and the active password mask separately.
func editable(class string, style uint32) bool {
	switch strings.ToLower(class) {
	case "edit", "richedit20w", "richedit50w", "richeditd2d", "richeditd2dpt":
		return style&wsChild != 0 &&
			style&(wsDisabled|esPassword|esReadOnly|esNumber) == 0
	}
	return false
}

var sensitive = regexp.MustCompile(`(?i)(?:pass(?:word|code|phrase)|private[ _-]?key|recovery phrase|api[ _-]?key|\botp\b|one[- ]time code|authenticator|seed phrase|parola|şifre|doğrulama kodu|sk-[\w-]{16,}|gh[pousr]_[\w-]{16,}|\b(?:[0-9][ -]?){12,18}[0-9]\b)`)
var unsafeWindow = regexp.MustCompile(`(?i)(?:chrome_widgetwin|mozilla(?:window|dialog)class|internet explorer_server|webview|consolewindowclass|cascadia_hosting_window_class|shell_traywnd|cabinetwclass|^combobox(?:ex32)?$|^run$|launcher|^#32770$|credential|pin entry|sign[ -]?in|log[ -]?in|powershell|terminal|command prompt|developer tools|devtools|debug console|keepass|bitwarden|1password|lastpass|dashlane)`)

func ordinaryWindow(app, title string) bool {
	if app == "" || strings.TrimSpace(title) == "" || sensitive.MatchString(title) ||
		unsafeWindow.MatchString(title) || unsafeWindow.MatchString(app) {
		return false
	}
	switch strings.ToLower(app) {
	case "chrome.exe", "chromium.exe", "msedge.exe", "firefox.exe", "iexplore.exe",
		"brave.exe", "opera.exe", "vivaldi.exe", "arc.exe", "zen.exe", "murshid.exe",
		"searchhost.exe", "searchapp.exe", "powertoys.powerlauncher.exe", "cmd.exe", "conhost.exe", "pwsh.exe", "bash.exe", "wsl.exe", "mintty.exe",
		"putty.exe", "explorer.exe", "runas.exe", "taskmgr.exe", "logonui.exe", "consent.exe":
		return false
	}
	return true
}

// Literal validates a printable, non-sensitive line for Windows dictation.
func Literal(text string) bool {
	if len(text) > 2000 || !utf8.ValidString(text) || utf8.RuneCountInString(text) > 500 ||
		strings.TrimSpace(text) == "" || sensitive.MatchString(text) {
		return false
	}
	for _, r := range text {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}
