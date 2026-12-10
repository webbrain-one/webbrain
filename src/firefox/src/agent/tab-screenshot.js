import { decodeImage } from './vision-encoder.js';

// A per-tab script also verifies Safari has granted access to the requested site.
// timeOrigin distinguishes documents even when the same URL reloads.
const viewportScript = `({
  url: location.href, documentTime: performance.timeOrigin,
  width: innerWidth, height: innerHeight, x: scrollX, y: scrollY,
  zoom: visualViewport?.scale || 1
})`;

async function readViewport(tabs, tabId) {
  const [view] = await tabs.executeScript(tabId, { code: viewportScript, frameId: 0 });
  if (!view?.url || !(view.width > 0 && view.height > 0) || !Number.isFinite(view.documentTime)) {
    throw new Error('Safari could not verify site access for the screenshot.');
  }
  return view;
}

// Safari captures the native-size window viewport. Firefox's rect, in contrast,
// is page-relative in CSS pixels, and scale sets output pixels per CSS pixel.
async function renderViewport(dataUrl, view, { rect, scale = 1, format = 'png', quality }) {
  if (view.zoom !== 1) throw new Error('Reset pinch zoom before capturing screenshot coordinates.');
  const x = rect ? rect.x - view.x : 0;
  const y = rect ? rect.y - view.y : 0;
  const width = rect?.width ?? view.width;
  const height = rect?.height ?? view.height;
  if (x < -0.5 || y < -0.5 || width <= 0 || height <= 0 ||
      x + width > view.width + 0.5 || y + height > view.height + 0.5) {
    throw new Error('The requested region moved outside the visible tab.');
  }
  const image = await decodeImage(dataUrl);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const pxX = image.width / view.width;
    const pxY = image.height / view.height;
    canvas.getContext('2d').drawImage(image, x * pxX, y * pxY, width * pxX, height * pxY,
      0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL('image/' + format, quality == null ? undefined : quality / 100);
    if (result === 'data:,') throw new Error('Safari could not encode this screenshot size.');
    return result;
  } finally {
    image.close?.();
  }
}

export async function captureTabImage(tabs, tabId, options) {
  if (typeof tabs.captureTab === 'function') return tabs.captureTab(tabId, options);
  // A before/after query alone misses an away-and-back tab switch while the
  // browser renders the window. Never pass on pixels after such a switch.
  const switchedWindows = new Set();
  const onActivated = info => {
    if (info.tabId !== tabId) switchedWindows.add(info.windowId);
  };
  tabs.onActivated.addListener(onActivated);
  try {
    const tab = await tabs.get(tabId);
    if (!tab?.active || tab.windowId == null) throw new Error('Keep the run tab selected to capture it in Safari.');
    const before = await readViewport(tabs, tabId);
    const { format, quality } = options;
    const pixels = await tabs.captureVisibleTab(tab.windowId, { format, ...(quality == null ? {} : { quality }) });
    const after = await readViewport(tabs, tabId);
    const current = await tabs.get(tabId);
    if (switchedWindows.has(tab.windowId) || !current?.active || current.windowId !== tab.windowId ||
        Object.keys(before).some(key => before[key] !== after[key])) {
      throw new Error('The active tab or its page changed during screenshot capture.');
    }
    if (!options.rect && options.scale == null) return pixels;
    return renderViewport(pixels, before, options);
  } finally {
    tabs.onActivated.removeListener(onActivated);
  }
}
