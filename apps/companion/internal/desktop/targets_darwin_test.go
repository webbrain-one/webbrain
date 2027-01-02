package desktop

import (
	"context"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestPermittedApplications(t *testing.T) {
	for _, bundle := range []string{"com.apple.finder", "com.apple.TextEdit", "com.apple.Safari",
		"com.google.Chrome", "org.mozilla.firefox", "com.brave.Browser", "com.microsoft.Word",
		"com.tinyspeck.slackmacgap", "com.figma.Desktop", "org.example.New-Editor"} {
		if !permitted(bundle) {
			t.Errorf("expected ordinary app %q", bundle)
		}
	}
	for _, bundle := range []string{"", "../Applications/Calculator.app", "https://example.org", "com.bad\nLabel",
		"one.webbrain.companion", "com.apple.TERMINAL", "com.googlecode.iterm2", "com.mitchellh.ghostty",
		"dev.warp.Warp-Stable", "com.apple.ScriptEditor2", "com.apple.shortcuts", "com.apple.Automator",
		"com.microsoft.VSCode", "com.apple.dt.Xcode", "com.apple.Passwords", "com.apple.keychainaccess",
		"com.agilebits.onepassword7", "com.bitwarden.desktop", "org.keepassxc.keepassxc", "com.apple.SecurityAgent",
		"com.apple.systempreferences", "com.apple.loginwindow", "com.apple.installer", "com.apple.controlcenter",
		"com.apple.DiskUtility", "com.apple.AppStore"} {
		if permitted(bundle) {
			t.Errorf("accepted protected or invalid app %q", bundle)
		}
	}
}

func TestApplicationPaths(t *testing.T) {
	t.Setenv("HOME", "/Users/example")
	for _, path := range []string{"/Applications/Google Chrome.app", "/Applications/Office Suite/Editor.app",
		"/Users/example/Applications/Music Player.app", "/System/Applications/Utilities/Utility.app", finderPath,
		"/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app"} {
		if !applicationPath(path) {
			t.Errorf("missing app %q", path)
		}
	}
	for _, path := range []string{"/tmp/Editor.app", "Editor.app", "file:///Applications/Editor.app",
		"/Users/example/Downloads/Editor.app", "/Users/other/Applications/Editor.app", "/ApplicationsOther/Editor.app",
		"/Applications/../tmp/Editor.app", "/Applications/App.app/Contents/Helper.app", "/Applications/.hidden/Editor.app",
		"/Applications/Tool.command", "/Applications/Other.app\nFake.app", "/System/Library/CoreServices/Other.app"} {
		if applicationPath(path) {
			t.Errorf("accepted invalid app path %q", path)
		}
	}
}

// Read only on-disk metadata for the system Finder and a synthetic bundle.
// No NSWorkspace, live apps, windows or TCC permissions are involved.
func TestReadApplication(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if err := setup(); err != nil {
		if cls("SCScreenshotManager") == 0 {
			t.Skip("macOS 14+ required")
		}
		t.Fatal(err)
	}
	if finder, ok := installedApplication(finderPath); !ok || finder.bundle != "com.apple.finder" {
		t.Error("system Finder missing from eligible applications")
	}
	root, err := filepath.EvalSymlinks(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(root, "Editor.app")
	contents := filepath.Join(path, "Contents")
	if err := os.MkdirAll(filepath.Join(contents, "MacOS"), 0700); err != nil {
		t.Fatal(err)
	}
	write := func(name, data string) {
		t.Helper()
		if err := os.WriteFile(name, []byte(data), 0700); err != nil {
			t.Fatal(err)
		}
	}
	exe := filepath.Join(contents, "MacOS", "Editor")
	plistPath := filepath.Join(contents, "Info.plist")
	const plist = `<?xml version="1.0"?><plist version="1.0"><dict>
	<key>CFBundleIdentifier</key><string>org.example.Editor</string>
	<key>CFBundlePackageType</key><string>APPL</string>
	<key>CFBundleExecutable</key><string>Editor</string>
	</dict></plist>`
	write(plistPath, plist)
	if _, ok := readApplication(path); ok {
		t.Fatal("accepted app without executable")
	}
	write(exe, "synthetic")
	a, ok := readApplication(path)
	if !ok || a.bundle != "org.example.Editor" {
		t.Fatal("regular app missing")
	}
	if again, ok := readApplication(path); !ok || !a.same(again) {
		t.Fatal("stable package changed")
	}
	if err := os.Rename(exe, exe+".old"); err != nil {
		t.Fatal(err)
	}
	write(exe, "synthetic")
	if changed, ok := readApplication(path); !ok || a.same(changed) {
		t.Fatal("replaced binary retained approval")
	}
	write(filepath.Join(contents, "MacOS", "Finder"), "synthetic")
	for _, invalid := range []string{
		strings.Replace(plist, "APPL", "BNDL", 1),
		strings.NewReplacer("APPL", "FNDR", "org.example.Editor", "com.apple.finder", "Editor", "Finder").Replace(plist),
		strings.Replace(plist, "org.example.Editor", "com.apple.Terminal", 1),
		strings.Replace(plist, ">Editor<", ">../Editor<", 1),
		strings.Replace(plist, "</dict>", "<key>LSUIElement</key><true/></dict>", 1),
		strings.Replace(plist, "</dict>", "<key>LSBackgroundOnly</key><integer>1</integer></dict>", 1),
		strings.Replace(plist, "<string>APPL</string>", "<array/>", 1),
	} {
		write(plistPath, invalid)
		if _, ok := readApplication(path); ok {
			t.Errorf("unsafe plist accepted: %s", invalid)
		}
	}
	write(plistPath, plist)
	if err := os.Remove(exe); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(exe+".old", exe); err != nil {
		t.Fatal(err)
	}
	if _, ok := readApplication(path); ok {
		t.Fatal("accepted linked executable")
	}
}

func TestLocalTargetLabelsAndMatching(t *testing.T) {
	notes := application{path: "/System/Applications/Notes.app", bundle: "com.apple.Notes"}
	win := macTarget{app: notes, name: "Notlar", process: 1, window: 2, title: "Report"}
	if !win.matchesApp("notes") || !win.matchesApp("NOTLAR") {
		t.Fatal("missing exact display name match")
	}
	for _, wrong := range []string{"", "Not", "Notes.app", notes.path, notes.bundle, win.title} {
		if win.matchesApp(wrong) {
			t.Errorf("selected by %q", wrong)
		}
	}
	list := []macTarget{{app: notes, name: "Notes"}, win, win, win}
	list[3].title = "\n\u202eFake approval"
	labelTargets(list)
	seen := map[string]bool{}
	for _, entry := range list {
		if !plain(entry.label, 180) || seen[entry.label] || strings.Contains(entry.label, "Fake") {
			t.Errorf("ambiguous or unsafe label %q", entry.label)
		}
		seen[entry.label] = true
	}
	if list[0].describesLaunch() || !strings.Contains(list[0].label, "Report") || !list[3].describesLaunch() || !strings.Contains(list[3].label, notes.path) {
		t.Fatal("missing window or launch identity")
	}
}

func TestCancelledSwitchPreservesBinding(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	m := mac{pid: 313, bundle: "org.example.Editor", windowID: 88, bounds: rect{Size: point{X: 200, Y: 300}}}
	before := m
	if installedApplications(ctx) != nil {
		t.Fatal("enumerated installed apps after cancellation")
	}
	if opened, err := openApplication(ctx, application{}); err != context.Canceled || opened != 0 {
		t.Fatal("launched after cancellation")
	}
	if list, err := m.targets(ctx); err != context.Canceled || list != nil {
		t.Fatal("discovery after cancellation")
	}
	if err := m.activate(ctx, macTarget{}); err != context.Canceled || before != m {
		t.Fatal("cancelled switch modified binding")
	}
	m.unbind()
	if m != (mac{}) {
		t.Fatal("stale target geometry remained")
	}
}

func TestSlowProcessDoesNotHideLaterWindows(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	seen := 0
	list := scanRunning(ctx, 3, func(scan context.Context, i int) []macTarget {
		seen++
		if i == 0 {
			if _, ok := scan.Deadline(); !ok {
				t.Fatal("unbounded process scan")
			}
			<-scan.Done()
			return nil
		}
		if scan.Err() != nil {
			t.Fatal("second process inherited an expired budget")
		}
		cancel()
		return []macTarget{{name: "responsive"}}
	})
	if seen != 2 || len(list) != 1 || list[0].name != "responsive" {
		t.Fatalf("unexpected discovery %d, %+v", seen, list)
	}
}
