package windictation

import (
	"strings"
	"testing"
)

func TestEditorControls(t *testing.T) {
	const style = wsChild | esMultiline
	for _, class := range []string{"Edit", "RichEdit20W", "RICHEDIT50W", "RichEditD2DPT"} {
		if !editable(class, style) || !editable(class, wsChild) {
			t.Errorf("ordinary %s refused", class)
		}
		for _, bad := range []uint32{esMultiline, 0, wsChild | esPassword, wsChild | esReadOnly, wsChild | esNumber, style | wsDisabled, style | esPassword, style | esNumber, style | esReadOnly} {
			if editable(class, bad) {
				t.Errorf("%s allowed style %x", class, bad)
			}
		}
	}
	for _, class := range []string{"", "RICHEDIT20A", "Internet Explorer_Server", "Scintilla", "Chrome_RenderWidgetHostHWND", "ConsoleWindowClass", "FakeEdit"} {
		if editable(class, style) {
			t.Errorf("unsupported target %s", class)
		}
	}
}

func TestOnlyOrdinaryEditorWindows(t *testing.T) {
	for _, app := range []string{"notepad.exe", "wordpad.exe", "NewNotesApp.exe"} {
		if !ordinaryWindow(app, "Field trip – north gate") {
			t.Errorf("rejected %s", app)
		}
	}
	for _, app := range []string{"chrome.EXE", "firefox.exe", "pwsh.exe", "WindowsTerminal.exe", "cmd.exe", "keepassxc.exe", "msedgewebview2.exe"} {
		if ordinaryWindow(app, "Untitled") {
			t.Errorf("accepted %s", app)
		}
	}
	for _, title := range []string{"", "Run", "ComboBox", "ComboBoxEx32", "#32770", "Enter password", "API_KEY", "Sign in", "Debug Console", "Private Key", "Şifre"} {
		if ordinaryWindow("notes.exe", title) {
			t.Errorf("accepted %s", title)
		}
	}
}

func TestLiteralText(t *testing.T) {
	for _, text := range []string{"", "   ", "insert\nsecond line", "\t", "x\x00y", "\xff", "\u2028", "hi\u202e", "one-time code", "password", "1234 5678 9012 3456", "sk-0000000000000000", strings.Repeat("★", 501)} {
		if Literal(text) {
			t.Errorf("accepted unsafe input %q", text)
		}
	}
	for _, text := range []string{"Meet at the north gate.", "Kuzey kapısında buluşalım.", "Let’s meet at 8! 🌍", strings.Repeat("山", 500)} {
		if !Literal(text) {
			t.Errorf("rejected normal dictation %q", text)
		}
	}
}
