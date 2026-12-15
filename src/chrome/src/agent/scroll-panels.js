import { composeScrollPanels } from './scroll-panel-image.js';

const MAX_TILES = 500;
const MAX_GROWTHS = 5;

// Runs in the extension's isolated world. Keep references there so a re-render
// or navigation cannot silently switch the capture to a different element.
async function panelStep(action, token, origin, bounds, index, offset) {
  if (performance.timeOrigin !== origin) return null;
  const key = '__webbrainScreenshotPanels';
  const rectOf = el => {
    const rect = el.getBoundingClientRect();
    // The border box is in transformed visual coordinates, while
    // clientWidth/clientHeight and the scroll offsets are untransformed
    // layout sizes. A scaled or rotated panel (on itself or an ancestor)
    // would mix the two spaces and stitch tiles at wrong offsets, so
    // return null and leave that panel to the ordinary capture. Allow a
    // fractional pixel of rounding between the two sizes.
    if (Math.abs(rect.width - el.offsetWidth) > 1 || Math.abs(rect.height - el.offsetHeight) > 1) return null;
    return {
      x: Math.round(rect.left + scrollX + el.clientLeft),
      y: Math.round(rect.top + scrollY + el.clientTop),
      width: el.clientWidth, height: el.clientHeight,
    };
  };
  if (action === 'start') {
    if (globalThis[key]) return { busy: true };
    const candidates = [];
    // With a visible root overflow the browser propagates body overflow to
    // the viewport. The document capture already covers that scroll range.
    const bodyScrollsWindow = getComputedStyle(document.documentElement).overflowY === 'visible';
    for (const el of document.querySelectorAll('body, body *')) {
      if (el === document.scrollingElement || (el === document.body && bodyScrollsWindow)
          || el.clientHeight < 80 || el.clientWidth < 120
          || el.scrollHeight <= el.clientHeight + 1 || el.isContentEditable
          || el.matches('textarea, select, input, iframe, [inert]')) continue;
      const style = getComputedStyle(el);
      if (!['scroll', 'auto', 'overlay'].includes(style.overflowY)
          || style.visibility !== 'visible' || el.checkVisibility?.({ checkOpacity: true }) === false) continue;
      const rect = rectOf(el);
      if (!rect) continue;
      const { x, y, width, height } = rect;
      if (x < bounds.x || y < bounds.y || x + width > bounds.x + bounds.width
          || y + height > bounds.y + bounds.height) continue;
      // Ignore panels underneath dialogs, including inactive SPA screens.
      const cx = x + width / 2 - scrollX, cy = y + height / 2 - scrollY;
      if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight
          && !el.contains(document.elementFromPoint(cx, cy))) continue;
      // A sticky child (such as a header pinned to the top of the pane) is
      // repainted at the same edge of every tile. Stitching tiles by scroll
      // offset would repeat it and cover the content underneath it at each
      // seam, so leave such panels to the ordinary capture.
      if (Array.from(el.querySelectorAll('*')).some(node => node.offsetHeight > 0
          && getComputedStyle(node).position === 'sticky')) continue;
      const reverse = style.flexDirection === 'column-reverse';
      const atBottom = !reverse && Math.abs(el.scrollTop + height - el.scrollHeight) <= 1;
      candidates.push({ el, rect, top: el.scrollTop, atBottom, reverse });
    }
    // Independent panes can share a row, but overlapping viewports would
    // overwrite each other's pixels. Prefer the larger visible surface.
    candidates.sort((a, b) => b.rect.width * b.rect.height - a.rect.width * a.rect.height);
    const panels = [];
    for (const item of candidates) {
      const a = item.rect;
      if (panels.some(({ rect: b }) => a.x < b.x + b.width && b.x < a.x + a.width
          && a.y < b.y + b.height && b.y < a.y + a.height)) continue;
      panels.push(item);
    }
    if (panels.length) {
      const left = scrollX, top = scrollY;
      const restore = () => {
        clearTimeout(state.timer);
        removeEventListener('pagehide', restore);
        delete globalThis[key];
        for (const panel of panels) {
          if (panel.el.isConnected) panel.el.scrollTo({
            top: panel.atBottom ? panel.el.scrollHeight : panel.top, behavior: 'instant',
          });
        }
        window.scrollTo({ left, top, behavior: 'instant' });
      };
      // Also recover if the extension is reloaded mid-capture.
      const state = { panels, token, restore, timer: setTimeout(restore, 30000) };
      globalThis[key] = state;
      addEventListener('pagehide', restore, { once: true });
    }
    return { panels: panels.map(item => item.rect), dpr: devicePixelRatio };
  }

  const state = globalThis[key];
  if (state?.token !== token) return null;
  if (action === 'restore') {
    state.restore();
    return true;
  }
  const { el, rect, reverse } = state.panels[index];
  if (!el.isConnected) return null;
  clearTimeout(state.timer);
  state.timer = setTimeout(state.restore, 30000);
  if (action === 'scroll') {
    if (offset === 0 && (rect.y < scrollY || rect.y + rect.height > scrollY + innerHeight)) {
      window.scrollTo({ top: rect.y, behavior: 'instant' });
    }
    const top = offset - (reverse ? el.scrollHeight - el.clientHeight : 0);
    el.scrollTo({ top, behavior: 'instant' });
    // Give virtualized rows and intersection-driven images time to paint.
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    await wait(offset === 0 ? 200 : 100);
    const visibleImages = Array.from(el.querySelectorAll('img')).filter(img => {
      if (img.complete) return false;
      const box = img.getBoundingClientRect();
      return box.bottom + scrollY > rect.y && box.top + scrollY < rect.y + rect.height;
    });
    if (visibleImages.length) {
      await Promise.race([Promise.allSettled(visibleImages.map(img => img.decode())), wait(1000)]);
    }
  }
  if (!el.isConnected || globalThis[key] !== state) return null;
  const now = rectOf(el);
  if (!now || Object.keys(rect).some(k => rect[k] !== now[k])) return null;
  const end = el.scrollHeight - el.clientHeight;
  // scrollTop is fractional at non-integral display scales, while the two
  // heights are independently rounded. Don't request the final pixel twice.
  const actual = el.scrollTop + (reverse ? end : 0);
  return { offset: Math.abs(actual - end) <= 1 ? end : Math.abs(actual) <= 1 ? 0 : actual, end };
}

// A document screenshot only contains one viewport of each overflow pane.
// Bind before the ordinary capture, then use its actual bounds (including any
// lazy content) and keep the normal path unchanged on pages without panes.
export async function prepareScrollPanels(scripting, tabId) {
  if (!scripting?.executeScript) return null;
  const target = { tabId, frameIds: [0] };
  let binding;
  try {
    [binding] = await scripting.executeScript({ target, func: () => performance.timeOrigin });
  } catch { return null; } // Restricted documents can still use native capture.
  if (!Number.isFinite(binding?.result)) return null;
  const token = crypto.randomUUID();
  const step = async (action, bounds = null, index = 0, offset = 0) => {
    const [entry] = await scripting.executeScript({
      target, func: panelStep, args: [action, token, binding.result, bounds, index, offset],
    });
    if (!entry?.result) throw new Error('The page changed during screenshot capture. Capture again.');
    return entry.result;
  };
  return async (base, { captureRect, scan, maxRegions }) => {
    if (!base.captureBounds || !base.dataUrl) return base;
    const { panels, dpr, busy } = await step('start', base.captureBounds);
    if (busy) throw new Error('A full-page screenshot is already in progress for this tab');
    if (!panels.length) return base;
    let remaining = MAX_TILES;
    let partial = false;
    try {
      for (const [index, rect] of panels.entries()) {
        const tiles = [];
        let next = 0, lastEnd = null, restarts = 0, retries = 0;
        // Content that grows or shrinks after a tile is retained (for
        // example older history prepended by a late request) shifts the
        // content every retained tile represents. Discard them and
        // restart from the top, a bounded number of times; afterwards
        // keep the valid prefix and warn rather than stitch tiles that
        // no longer line up. Discarded tiles keep their share of the
        // tile budget, so restarts cannot extend the capture without end.
        const restart = end => {
          tiles.length = 0;
          next = 0;
          lastEnd = end;
          retries = 0;
        };
        while (remaining > 0) {
          const { offset, end } = await step('scroll', null, index, next);
          // Loading older messages can move the browser's scroll anchor
          // away from zero. Return to the new start before retaining pixels.
          if (!tiles.length && offset > 0 && retries++ < MAX_GROWTHS) { lastEnd = end; continue; }
          if (tiles.length && lastEnd !== null && end !== lastEnd) {
            if (restarts++ < MAX_GROWTHS) { restart(end); continue; }
            partial = true;
            break;
          }
          const previous = tiles.at(-1)?.offset;
          if (tiles.length ? offset <= previous || offset > previous + rect.height : offset !== 0) {
            partial = true;
            break;
          }
          lastEnd = end;
          const before = base.snapshot && await scan();
          const dataUrl = await captureRect(rect, dpr);
          const after = before && await scan();
          const check = await step('check', null, index);
          if (check.offset !== offset || check.end !== end) {
            if (tiles.length && restarts++ < MAX_GROWTHS) { restart(check.end); continue; }
            if (tiles.length) { partial = true; break; }
            if (retries++ < MAX_GROWTHS) continue;
            throw new Error('A scroll area changed during screenshot capture. Capture again.');
          }
          const snapshot = before && JSON.stringify(before) === JSON.stringify(after) ? before : null;
          tiles.push({ dataUrl, offset, snapshot });
          remaining--;
          if (offset >= check.end) break;
          if (!remaining) partial = true;
          // Leave an overlap for fractional scroll rounding. The compositor
          // places each tile at its actual (possibly clamped) offset.
          next = offset + rect.height - 2;
        }
        if (tiles.length) rect.tiles = tiles;
        if (!remaining) {
          if (index + 1 < panels.length) partial = true;
          break;
        }
      }
    } finally {
      await step('restore').catch(() => {});
    }
    const captured = panels.filter(panel => panel.tiles);
    const result = captured.length ? await composeScrollPanels({ ...base, dpr }, captured, maxRegions) : base;
    if (partial) result.warning = 'A scrolling area changed or reached the capture limit. Some content may be missing.';
    return result;
  };
}
