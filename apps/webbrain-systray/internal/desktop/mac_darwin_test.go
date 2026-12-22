package desktop

import (
	"context"
	"runtime"
	"testing"
	"time"

	"github.com/ebitengine/purego/objc"
)

// Only load frameworks and exercise memory management with a synthetic string.
// No NSApplication, TCC checks, screenshots, windows or user input in tests.
func TestDarwinBindings(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	if err := setup(); err != nil {
		if cls("SCScreenshotManager") == 0 {
			t.Skip("macOS 14+ required")
		}
		t.Fatal(err)
	}
	pool := cls("NSAutoreleasePool").Send(sel("new"))
	defer pool.Send(sel("drain"))
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	s := ns("synthetic test")
	got, err := captureResult(ctx, func(block objc.Block) {
		go block.Invoke(s, id(0))
	})
	if err != nil {
		t.Fatal(err)
	}
	defer release(got)
	if str(got) != "synthetic test" {
		t.Fatal("capture value changed")
	}
	sample := rect{Origin: point{X: -15, Y: 22}, Size: point{X: 1024, Y: 768}}
	value := cls("NSValue").Send(sel("valueWithRect:"), sample)
	if got := objc.Send[rect](value, sel("rectValue")); got != sample {
		t.Fatalf("frame ABI changed: %v", got)
	}
	config := cls("SCStreamConfiguration").Send(sel("new"))
	defer config.Send(sel("release"))
	for _, name := range []string{"setIgnoreShadowsSingleWindow:", "setShouldBeOpaque:", "setShowsCursor:"} {
		if !objc.Send[bool](config, sel("respondsToSelector:"), sel(name)) {
			t.Fatalf("unsupported configuration %s", name)
		}
	}
	for name, methods := range map[string][]string{
		"NSWorkspace":                  {"runningApplications", "frontmostApplication", "openApplicationAtURL:configuration:completionHandler:"},
		"NSWorkspaceOpenConfiguration": {"setAddsToRecentItems:", "setPromptsUserIfNeeded:"},
		"NSRunningApplication":         {"activationPolicy", "activateWithOptions:", "executableURL", "bundleURL"},
	} {
		for _, method := range methods {
			if !objc.Send[bool](cls(name), sel("instancesRespondToSelector:"), sel(method)) {
				t.Fatalf("missing %s.%s", name, method)
			}
		}
	}
}
