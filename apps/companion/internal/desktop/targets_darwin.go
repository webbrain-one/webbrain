package desktop

import (
	"context"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/ebitengine/purego/objc"
)

// These checks apply equally to a frontmost app and a picker choice. Bundle
// names aren't a trust signal. Keep review of every image and action, even
// when no known protected app, window or control is detected.
var (
	bundleID     = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_-]*(\.[a-zA-Z0-9_-]+)*$`)
	protectedApp = regexp.MustCompile(`(?i)terminal|iterm|ghostty|wezterm|alacritty|termius|powershell|\.(kitty|warp|hyper|tabby)\b|` +
		`scripteditor|applescript|automator|shortcuts|keyboardmaestro|hammerspoon|xcode|vscode|visualstudio|jetbrains|` +
		`\.(cursor|zed|codex|windsurf|antigravity|idle)\b|com\.todesktop\.230313mzl4w4u92|` +
		`password|agilebits|keychain|lastpass|bitwarden|keepass|dashlane|keepersecurity|enpass|nordpass|protonpass|authenticat|authy|strongbox|` +
		`systempreferences|systemsettings|securityagent|securityui|loginwindow|authorization|screensharing|remotedesktop|diskutility|migrationassistant|bootcamp|` +
		`installer|installassistant|softwareupdate|appstore|activitymonitor|\.console$|\.dock$|systemuiserver|controlcenter|notificationcenter|webbrain\.?companion`)
	developerWindow = regexp.MustCompile(`(?i)^(devtools|web inspector|developer tools|browser console)\b`)
)

func permitted(bundle string) bool {
	return len(bundle) <= 255 && bundleID.MatchString(bundle) && !protectedApp.MatchString(bundle)
}

func applicationRoots() []string {
	roots := []string{"/System/Applications", "/Applications"}
	if home, err := os.UserHomeDir(); err == nil && filepath.IsAbs(home) {
		roots = append(roots, filepath.Join(home, "Applications"))
	}
	return roots
}

const (
	finderPath    = "/System/Library/CoreServices/Finder.app"
	safariPath    = "/Applications/Safari.app"
	safariCryptex = "/System/Cryptexes/App/System/Applications/Safari.app"
	safariPreboot = "/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app"
)

// Safari can live on a read-only system cryptex. Never follow arbitrary
// application links out of the installation roots or into nested helpers.
func applicationPath(path string) bool {
	if !plain(path, 512) || filepath.Clean(path) != path || filepath.Ext(path) != ".app" {
		return false
	}
	switch path {
	case finderPath, safariCryptex, safariPreboot:
		return true
	}
	for _, root := range applicationRoots() {
		if rel, ok := strings.CutPrefix(path, root+"/"); ok {
			return !strings.Contains("/"+rel, "/.") && !strings.Contains(strings.ToLower(rel), ".app/")
		}
	}
	return false
}

type application struct {
	path, bundle           string
	dir, plist, executable os.FileInfo
}

// Reread the on-disk plist (including binary plists) instead of using cached
// NSBundle metadata. No bundle code is loaded during discovery.
func readApplication(path string) (application, bool) {
	dir, err := os.Lstat(path)
	if err != nil || !dir.IsDir() {
		return application{}, false
	}
	regularFile := func(rel string) os.FileInfo {
		p := filepath.Join(path, "Contents", rel)
		if resolved, err := filepath.EvalSymlinks(p); err != nil || resolved != p {
			return nil
		}
		info, err := os.Stat(p)
		if err != nil || !info.Mode().IsRegular() {
			return nil
		}
		return info
	}
	plist := regularFile("Info.plist")
	if plist == nil || plist.Size() > 4<<20 {
		return application{}, false
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	url := cls("NSURL").Send(sel("fileURLWithPath:"), ns(filepath.Join(path, "Contents", "Info.plist")))
	info := cls("NSDictionary").Send(sel("dictionaryWithContentsOfURL:error:"), url, id(0))
	get := func(key string) id { return info.Send(sel("objectForKey:"), ns(key)) }
	field := func(key string) string {
		v := get(key)
		if v == 0 || typeID(v) != stringID() {
			return ""
		}
		text := str(v)
		if len(text) != objc.Send[int](v, sel("lengthOfBytesUsingEncoding:"), uint64(4)) { // NSUTF8StringEncoding
			return ""
		}
		return text
	}
	bundle, exe := field("CFBundleIdentifier"), field("CFBundleExecutable")
	// Finder uses the legacy FNDR package type. Only the system copy qualifies.
	packageType := field("CFBundlePackageType")
	systemFinder := path == finderPath && bundle == "com.apple.finder" && exe == "Finder"
	if packageType != "APPL" && !(packageType == "FNDR" && systemFinder) {
		return application{}, false
	}
	if !permitted(bundle) || !plain(exe, 255) || filepath.Base(exe) != exe || strings.HasPrefix(exe, ".") {
		return application{}, false
	}
	for _, key := range []string{"LSUIElement", "LSBackgroundOnly"} {
		if flag := get(key); flag != 0 && (!objc.Send[bool](flag, sel("respondsToSelector:"), sel("boolValue")) || objc.Send[bool](flag, sel("boolValue"))) {
			return application{}, false
		}
	}
	for _, name := range []string{exe, strings.TrimSuffix(dir.Name(), ".app")} {
		if protectedApp.MatchString("."+strings.ReplaceAll(name, " ", "")) || strings.EqualFold(name, "applet") {
			return application{}, false
		}
	}
	executable := regularFile(filepath.Join("MacOS", exe))
	if executable == nil || executable.Mode()&0111 == 0 {
		return application{}, false
	}
	return application{path, bundle, dir, plist, executable}, true
}

func installedApplication(path string) (application, bool) {
	if !applicationPath(path) {
		return application{}, false
	}
	if path == safariPath || path == safariCryptex {
		resolved, err := filepath.EvalSymlinks(path)
		if err != nil || (resolved != path && resolved != safariCryptex && resolved != safariPreboot) {
			return application{}, false
		}
		path = resolved
	}
	return readApplication(path)
}

func (a application) same(b application) bool {
	unchanged := func(x, y os.FileInfo) bool {
		return x != nil && y != nil && os.SameFile(x, y) && x.Size() == y.Size() && x.ModTime() == y.ModTime()
	}
	return a.path == b.path && a.bundle == b.bundle && os.SameFile(a.dir, b.dir) &&
		unchanged(a.plist, b.plist) && unchanged(a.executable, b.executable)
}

func runningInfo(app id) (application, int32) {
	pid := objc.Send[int32](app, sel("processIdentifier"))
	if pid <= 0 || int(pid) == os.Getpid() || objc.Send[bool](app, sel("isTerminated")) ||
		objc.Send[int](app, sel("activationPolicy")) != 0 { // NSApplicationActivationPolicyRegular
		return application{}, 0
	}
	url := app.Send(sel("bundleURL"))
	if !objc.Send[bool](url, sel("isFileURL")) {
		return application{}, 0
	}
	a, ok := installedApplication(str(url.Send(sel("path"))))
	if !ok || a.bundle != str(app.Send(sel("bundleIdentifier"))) {
		return application{}, 0
	}
	exe := app.Send(sel("executableURL"))
	if !objc.Send[bool](exe, sel("isFileURL")) {
		return application{}, 0
	}
	actual, err := filepath.EvalSymlinks(str(exe.Send(sel("path"))))
	if err != nil || actual != filepath.Join(a.path, "Contents", "MacOS", a.executable.Name()) {
		return application{}, 0
	}
	return a, pid
}

func windowTitle(w id, pid int32) (string, bool) {
	var owner int32
	if w == 0 || typeID(w) != elementID() || elementPID(w, &owner) != 0 || owner != pid ||
		attr(w, "AXRole") != "AXWindow" || attr(w, "AXSubrole") != "AXStandardWindow" {
		return "", false
	}
	title := attr(w, "AXTitle")
	return title, !sensitive.MatchString(title) && !developerWindow.MatchString(title)
}

// Each returned entry owns its NSRunningApplication and AX window until
// close. Only the native picker uses this catalog, including window titles.
type macTarget struct {
	app                application
	process, window    id
	pid                int32
	name, title, label string
}

func (t macTarget) close() {
	if t.window != 0 {
		release(t.window)
	}
	if t.process != 0 {
		t.process.Send(sel("release"))
	}
}

func (t macTarget) matchesApp(suggestion string) bool {
	return suggestion != "" && (strings.EqualFold(suggestion, t.name) || strings.EqualFold(suggestion, strings.TrimSuffix(filepath.Base(t.app.path), ".app")))
}

func labelTargets(targets []macTarget) {
	slices.SortStableFunc(targets, func(a, b macTarget) int {
		if (a.process == 0) != (b.process == 0) {
			if a.process == 0 {
				return 1
			}
			return -1
		}
		return strings.Compare(strings.ToLower(a.name), strings.ToLower(b.name))
	})
	for i := range targets {
		t := &targets[i]
		detail := tr("Open", "Aç") + " " + t.app.path
		if t.window != 0 {
			title := t.title
			if !plain(title, 4096) {
				title = tr("Untitled window", "Adsız pencere")
			}
			if r := []rune(title); len(r) > 64 {
				title = string(r[:63]) + "…"
			}
			detail = fmt.Sprintf("%q", title)
		} else if t.process != 0 {
			detail = tr("Reopen", "Yeniden aç")
		}
		// NSPopUpButton can coalesce equal titles. Keep the stable unique
		// portion first, even if a long document name is truncated in the UI.
		t.label = fmt.Sprintf("%d · %s — %s", i+1, t.name, detail)
	}
}

func (t macTarget) describesLaunch() bool { return t.window == 0 }

func processWindows(pid int32) id {
	ax := createApp(pid)
	if ax == 0 {
		return 0
	}
	defer release(ax)
	if setTimeout(ax, 0.15) != 0 {
		return 0
	}
	var windows id
	if copyAttribute(ax, ns("AXWindows"), &windows) != 0 || windows == 0 {
		return 0
	}
	if typeID(windows) != arrayID() {
		release(windows)
		return 0
	}
	return windows
}

// A bounded catalog scan can skip windows. Recheck the full AX list
// before treating the sole visible candidate as an unambiguous switch.
func (t macTarget) onlyWindow() bool {
	windows := processWindows(t.pid)
	if windows == 0 {
		return false
	}
	defer release(windows)
	if objc.Send[int](windows, sel("count")) != 1 {
		return false
	}
	w := windows.Send(sel("objectAtIndex:"), 0)
	return w != 0 && equal(w, t.window)
}

func runningTargets(ctx context.Context, process id, app application, pid int32) []macTarget {
	name := str(process.Send(sel("localizedName")))
	if !plain(name, 80) {
		name = strings.TrimSuffix(filepath.Base(app.path), ".app")
	}
	windows := processWindows(pid)
	if windows == 0 {
		return nil
	}
	defer release(windows)
	count := objc.Send[int](windows, sel("count"))
	if count == 0 {
		// Activating a windowless app does not ask it to open a window.
		return []macTarget{{app: app, pid: pid, process: process.Send(sel("retain")), name: name}}
	}
	var list []macTarget
	for i := 0; i < count && ctx.Err() == nil; i++ {
		w := windows.Send(sel("objectAtIndex:"), i)
		if w == 0 || typeID(w) != elementID() || setTimeout(w, 0.15) != 0 {
			continue
		}
		if title, ok := windowTitle(w, pid); ok {
			list = append(list, macTarget{app: app, pid: pid, process: process.Send(sel("retain")), name: name, window: retain(w), title: title})
		}
	}
	return list
}

func targetAccess(ctx context.Context) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if !trusted() || !canCapture() || secureInput() {
		return errUnsafe
	}
	return nil
}

// This part of the catalog uses only filesystem metadata. No Accessibility
// session or screen recording permission is necessary to open an app.
func installedApplications(ctx context.Context) []application {
	if ctx.Err() != nil {
		return nil
	}
	var list []application
	if finder, ok := installedApplication(finderPath); ok {
		list = append(list, finder)
	}
	for _, root := range applicationRoots() {
		_ = filepath.WalkDir(root, func(path string, entry fs.DirEntry, err error) error {
			if ctx.Err() != nil {
				return fs.SkipAll
			}
			if err != nil || (!entry.IsDir() && path != safariPath) {
				return nil
			}
			if strings.HasPrefix(entry.Name(), ".") {
				return fs.SkipDir
			}
			if !strings.EqualFold(filepath.Ext(path), ".app") {
				return nil
			}
			if app, ok := installedApplication(path); ok {
				list = append(list, app)
			}
			if entry.IsDir() {
				return fs.SkipDir
			}
			return nil
		})
	}
	return list
}

// Give each process its own AX budget. A slow earlier process must not
// prevent a responsive window later in the list from being selectable.
func scanRunning(ctx context.Context, count int, scan func(context.Context, int) []macTarget) []macTarget {
	var list []macTarget
	for i := 0; i < count && ctx.Err() == nil; i++ {
		processCtx, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
		list = append(list, scan(processCtx, i)...)
		cancel()
	}
	return list
}

func (m *mac) targets(ctx context.Context) ([]macTarget, error) {
	if err := targetAccess(ctx); err != nil {
		return nil, err
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	open := map[string]bool{}
	apps := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("runningApplications"))
	list := scanRunning(ctx, objc.Send[int](apps, sel("count")), func(scan context.Context, i int) []macTarget {
		process := apps.Send(sel("objectAtIndex:"), i)
		open[str(process.Send(sel("bundleIdentifier")))] = true
		if app, pid := runningInfo(process); pid > 0 {
			return runningTargets(scan, process, app, pid)
		}
		return nil
	})

	for _, app := range installedApplications(ctx) {
		if !open[app.bundle] {
			list = append(list, macTarget{app: app, name: strings.TrimSuffix(filepath.Base(app.path), ".app")})
		}
	}
	if err := ctx.Err(); err != nil {
		for _, t := range list {
			t.close()
		}
		return nil, err
	}
	labelTargets(list)
	return list, nil
}

// Revalidate the app package and process instance after the picker closes.
// PID reuse and a change from open to closed (or vice versa) both invalidate
// approval. No launch lookup by display name, title or model-supplied ID.
func (t macTarget) current() bool {
	if t.process == 0 {
		if !permitted(t.app.bundle) || t.window != 0 || t.pid != 0 {
			return false
		}
		live := cls("NSRunningApplication").Send(sel("runningApplicationsWithBundleIdentifier:"), ns(t.app.bundle))
		return objc.Send[int](live, sel("count")) == 0
	}
	process := cls("NSRunningApplication").Send(sel("runningApplicationWithProcessIdentifier:"), t.pid)
	app, pid := runningInfo(process)
	if pid == 0 || t.pid != pid || !objc.Send[bool](t.process, sel("isEqual:"), process) || !t.app.same(app) {
		return false
	}
	windows := processWindows(pid)
	if windows == 0 {
		return false
	}
	defer release(windows)
	n := objc.Send[int](windows, sel("count"))
	if t.window == 0 {
		return n == 0
	}
	for i := 0; i < n; i++ {
		if w := windows.Send(sel("objectAtIndex:"), i); w != 0 && equal(w, t.window) {
			title, ok := windowTitle(t.window, pid)
			return ok && title == t.title
		}
	}
	return false
}

func raiseWindow(ctx context.Context, window id) error {
	var minimized id
	if copyAttribute(window, ns("AXMinimized"), &minimized) == 0 && minimized != 0 {
		defer release(minimized)
		if equal(minimized, cls("NSNumber").Send(sel("numberWithBool:"), true)) {
			if err := targetAccess(ctx); err != nil {
				return err
			}
			if setAttribute(window, ns("AXMinimized"), cls("NSNumber").Send(sel("numberWithBool:"), false)) != 0 {
				return errChanged
			}
		}
	}
	if err := targetAccess(ctx); err != nil {
		return err
	}
	if perform(window, ns("AXRaise")) != 0 {
		return errChanged
	}
	return nil
}

// openApplication takes an approved local selection. It also supports
// launch-only requests without Accessibility or screen access. The caller
// owns the returned NSRunningApplication.
func openApplication(ctx context.Context, app application) (id, error) {
	if err := ctx.Err(); err != nil {
		return 0, err
	}
	if fresh, ok := installedApplication(app.path); !ok || !app.same(fresh) {
		return 0, errChanged
	}
	if secureInput() {
		return 0, errUnsafe
	}
	if err := ctx.Err(); err != nil {
		return 0, err
	}
	url := cls("NSURL").Send(sel("fileURLWithPath:isDirectory:"), ns(app.path), true)
	config := cls("NSWorkspaceOpenConfiguration").Send(sel("configuration"))
	config.Send(sel("setAddsToRecentItems:"), false)
	config.Send(sel("setPromptsUserIfNeeded:"), false)
	opened, err := captureResult(ctx, func(block objc.Block) {
		cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("openApplicationAtURL:configuration:completionHandler:"), url, config, block)
	})
	if err != nil {
		return 0, err
	}
	if actual, pid := runningInfo(opened); pid == 0 || !app.same(actual) {
		release(opened)
		return 0, errChanged
	}
	return opened, nil
}

func (m *mac) activate(ctx context.Context, t macTarget) error {
	if err := targetAccess(ctx); err != nil {
		return err
	}
	if !t.current() {
		return errChanged
	}
	if err := targetAccess(ctx); err != nil {
		return err
	}
	process := t.process
	if t.describesLaunch() {
		opened, err := openApplication(ctx, t.app)
		if err != nil {
			return err
		}
		defer release(opened)
		if process != 0 && !objc.Send[bool](process, sel("isEqual:"), opened) {
			return errChanged
		}
		process = opened
	} else {
		if !objc.Send[bool](process, sel("isActive")) && !objc.Send[bool](process, sel("activateWithOptions:"), uint64(0)) {
			return errChanged
		}
		if err := raiseWindow(ctx, t.window); err != nil {
			return err
		}
	}

	// AppKit activation and creation of the initial AX window are asynchronous.
	// Wait only for the approved instance/window. Never repeat a dispatch.
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	ticker := time.NewTicker(80 * time.Millisecond)
	defer ticker.Stop()
	for {
		if objc.Send[bool](process, sel("isTerminated")) {
			return errChanged
		}
		if frontApp := cls("NSWorkspace").Send(sel("sharedWorkspace")).Send(sel("frontmostApplication")); objc.Send[bool](process, sel("isEqual:"), frontApp) {
			app, pid := runningInfo(frontApp)
			if pid == 0 || (t.pid != 0 && pid != t.pid) || !t.app.same(app) {
				return errChanged
			}
			next := mac{pool: m.pool, pid: pid, bundle: app.bundle}
			err := next.check()
			if err == nil && (t.window == 0 || equal(t.window, next.window)) && ctx.Err() == nil {
				m.unbind()
				*m = next
				return nil
			}
			next.unbind()
			if err == errUnsafe {
				return err
			}
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-ticker.C:
		}
	}
}
