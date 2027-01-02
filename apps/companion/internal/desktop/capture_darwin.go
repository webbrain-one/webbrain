package desktop

import (
	"bytes"
	"context"
	"image"
	"image/jpeg"
	"math"
	"time"
	"unsafe"

	"github.com/ebitengine/purego/objc"
)

// ScreenCaptureKit owns the original callback arguments. Retain on the
// callback thread only when delivering a value to the waiting goroutine.
func captureResult(ctx context.Context, start func(objc.Block)) (id, error) {
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	ch := make(chan id)
	block := objc.NewBlock(func(_ objc.Block, result, problem id) {
		if problem != 0 {
			result = 0
		}
		if result != 0 {
			retain(result)
		}
		select {
		case ch <- result:
		case <-ctx.Done():
			if result != 0 {
				release(result)
			}
		}
	})
	defer block.Release()
	start(block)
	select {
	case <-ctx.Done():
		return 0, ctx.Err()
	case value := <-ch:
		if value == 0 {
			return 0, errChanged
		}
		return value, nil
	}
}

// Match one exact on-screen window, never the entire display. An ambiguous
// AX-to-ScreenCaptureKit mapping fails closed rather than choosing by title.
func (m *mac) capture(ctx context.Context) (frame, error) {
	if err := m.check(); err != nil {
		return frame{}, err
	}
	r, err := windowBounds(m.window)
	if err != nil {
		return frame{}, err
	}
	content, err := captureResult(ctx, func(b objc.Block) {
		cls("SCShareableContent").Send(sel("getShareableContentExcludingDesktopWindows:onScreenWindowsOnly:completionHandler:"), true, true, b)
	})
	if err != nil {
		return frame{}, err
	}
	defer release(content)
	windows := content.Send(sel("windows"))
	var window id
	for i, n := uint64(0), objc.Send[uint64](windows, sel("count")); i < n; i++ {
		w := windows.Send(sel("objectAtIndex:"), i)
		if objc.Send[int32](w.Send(sel("owningApplication")), sel("processID")) != m.pid ||
			objc.Send[int64](w, sel("windowLayer")) != 0 || objc.Send[rect](w, sel("frame")) != r {
			continue
		}
		if window != 0 {
			return frame{}, errChanged
		}
		window = w
	}
	if window == 0 {
		return frame{}, errChanged
	}
	num := objc.Send[uint32](window, sel("windowID"))
	if num == 0 || (m.windowID != 0 && (num != m.windowID || r != m.bounds)) {
		return frame{}, errChanged
	}
	m.windowID, m.bounds = num, r
	scale := min(1, 1400/math.Max(r.Size.X, r.Size.Y))
	size := image.Pt(int(math.Round(r.Size.X*scale)), int(math.Round(r.Size.Y*scale)))
	filter := cls("SCContentFilter").Send(sel("alloc")).Send(sel("initWithDesktopIndependentWindow:"), window)
	if filter == 0 {
		return frame{}, errChanged
	}
	defer filter.Send(sel("release"))
	config := cls("SCStreamConfiguration").Send(sel("new"))
	defer config.Send(sel("release"))
	config.Send(sel("setShowsCursor:"), false)
	config.Send(sel("setIgnoreShadowsSingleWindow:"), true)
	config.Send(sel("setShouldBeOpaque:"), true)
	if objc.Send[bool](config, sel("respondsToSelector:"), sel("setIncludeChildWindows:")) {
		config.Send(sel("setIncludeChildWindows:"), false)
	}
	config.Send(sel("setWidth:"), uint64(size.X))
	config.Send(sel("setHeight:"), uint64(size.Y))
	if err := ctx.Err(); err != nil {
		return frame{}, err
	}
	img, err := captureResult(ctx, func(b objc.Block) {
		cls("SCScreenshotManager").Send(sel("captureImageWithFilter:configuration:completionHandler:"), filter, config, b)
	})
	if err != nil {
		return frame{}, err
	}
	defer release(img)
	if err := m.check(); err != nil {
		return frame{}, err
	}
	data := cls("NSMutableData").Send(sel("new"))
	defer data.Send(sel("release"))
	out := destination(data, ns("public.jpeg"), 1, 0)
	if out == 0 {
		return frame{}, errChanged
	}
	defer release(out)
	addImage(out, img, 0)
	if !finalize(out) {
		return frame{}, errChanged
	}
	n := objc.Send[int](data, sel("length"))
	if n <= 0 || n > 4<<20 {
		return frame{}, errChanged
	}
	buf := bytes.Clone(unsafe.Slice(objc.Send[*byte](data, sel("bytes")), n))
	cfg, err := jpeg.DecodeConfig(bytes.NewReader(buf))
	if err != nil || cfg.Width != size.X || cfg.Height != size.Y {
		return frame{}, errChanged
	}
	return frame{image: buf, size: size, bundle: m.bundle}, nil
}
