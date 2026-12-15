import { createCanvas, decodeImage, encodeCanvasRegion } from './vision-encoder.js';

const positive = value => Number.isFinite(value) && value > 0;

// Insert at each panel's bottom so its own footer survives even when a
// neighboring column is taller. Side-by-side panels share the added space,
// while stacked panels begin below the preceding panel's expanded contents.
function planLayout(bounds, panels) {
  const cuts = [];
  const move = y => y + (cuts.findLast(cut => cut.bottom <= y)?.shift || 0);
  for (const panel of panels) {
    const { x, y, width, height, tiles } = panel;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !positive(width) || !positive(height)
        || x < bounds.x || y < bounds.y || x + width > bounds.x + bounds.width
        || y + height > bounds.y + bounds.height || tiles?.[0]?.offset !== 0) {
      throw new Error('Invalid scroll panel bounds or missing first tile.');
    }
    let extra = 0;
    for (const { offset } of tiles) {
      if (!Number.isFinite(offset) || offset < extra || offset > extra + height) {
        throw new Error('Incomplete scroll panel capture.');
      }
      extra = offset;
    }
    const bottom = y + height;
    const shift = move(y) - y + extra;
    const last = cuts.at(-1);
    if (shift <= (last?.shift || 0)) continue;
    if (last?.bottom === bottom) last.shift = shift;
    else cuts.push({ bottom, shift });
  }
  return { cuts, move };
}

function composeSnapshot(base, panels, move, { width, height }, maxRegions) {
  const regions = [];
  function collect(snapshot, map) {
    if (snapshot?.coordinateSpace !== 'page' || !positive(snapshot.viewport?.width)
        || !positive(snapshot.viewport?.height) || !Array.isArray(snapshot.regions)
        || snapshot.regions.length > maxRegions) return false;
    for (const region of snapshot.regions) {
      const { x, y, w, h } = region?.rect || {};
      if (!Number.isFinite(x) || !Number.isFinite(y) || !positive(w) || !positive(h)) return false;
      const rect = map(region.rect);
      if (rect) regions.push({ kind: region.kind, rect });
      if (regions.length > maxRegions) return false;
    }
    return true;
  }
  // Move both edges of each region. A region crossing or ending at an
  // insertion also covers the scanline repeated to extend the side margins.
  if (!collect(base.snapshot, r => ({ ...r, y: move(r.y), h: move(r.y + r.h) - move(r.y) }))) return null;
  for (const panel of panels) {
    const bottom = panel.y + panel.height;
    for (const tile of panel.tiles) {
      const shift = move(panel.y) - panel.y + tile.offset;
      const valid = collect(tile.snapshot, r => {
        const x = Math.max(panel.x, r.x);
        const y = Math.max(panel.y, r.y);
        const w = Math.min(panel.x + panel.width, r.x + r.w) - x;
        const h = Math.min(bottom, r.y + r.h) - y;
        if (w <= 0 || h <= 0) return null;
        const coversPadding = tile === panel.tiles.at(-1) && r.y + r.h >= bottom;
        return { x, y: y + shift, w, h: coversPadding ? move(bottom) - y - shift : h };
      });
      if (!valid) return null;
    }
  }
  return { coordinateSpace: 'page', viewport: { width, height }, regions };
}

/** Replace scrollable rectangles in a full-page capture with their complete
 * contents. All geometry, including the returned privacy map, stays in page
 * CSS pixels. Each tile is a crop of exactly one visible panel. */
export async function composeScrollPanels(base, panels, maxRegions = 400) {
  const bounds = base.captureBounds;
  const ordered = [...panels].sort((a, b) => (a.y + a.height) - (b.y + b.height));
  const { cuts, move } = planLayout(bounds, ordered);
  const height = move(bounds.y + bounds.height) - bounds.y;
  const captureBounds = { ...bounds, height };
  const image = await decodeImage(base.dataUrl);
  let canvas, ctx, pixelY, scale;
  try {
    // Very long conversations can exceed the canvas limit even when every
    // individual capture fits. Reduce both axes together to keep all rows.
    // Estimating DPR from a rounded bitmap height can amplify a fractional
    // pixel of error across a long conversation.
    const dpr = positive(base.dpr) && Math.abs(image.height - base.dpr * bounds.height) <= 1
      ? base.dpr : image.height / bounds.height;
    const nativeHeight = Math.round(dpr * height);
    scale = Math.min(1, 32760 / Math.max(image.width, nativeHeight),
      Math.sqrt(64_000_000 / (image.width * nativeHeight)));
    canvas = createCanvas(Math.floor(image.width * scale), Math.floor(nativeHeight * scale));
    ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not create the full-page screenshot canvas.');
    // Round shared edges, never a tile's height in isolation.
    pixelY = y => Math.round((y - bounds.y) * canvas.height / height);
    let source = 0, dest = 0, shift = 0;
    const drawTo = (end, bottom) => {
      if (end > source && bottom > dest) {
        ctx.drawImage(image, 0, source, image.width, end - source, 0, dest, canvas.width, bottom - dest);
      }
      source = end;
      dest = bottom;
    };
    for (const cut of cuts) {
      drawTo(Math.round((cut.bottom - bounds.y) * dpr), pixelY(cut.bottom + shift));
      shift = cut.shift;
      const bottom = pixelY(cut.bottom + shift);
      if (bottom > dest) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, 0, source - 1, image.width, 1, 0, dest, canvas.width, bottom - dest);
        ctx.imageSmoothingEnabled = true;
      }
      dest = bottom;
    }
    drawTo(image.height, canvas.height);
  } finally {
    image.close?.();
  }

  const pixelX = x => Math.round((x - bounds.x) * canvas.width / bounds.width);
  for (const panel of ordered) {
    const x = pixelX(panel.x);
    const width = pixelX(panel.x + panel.width) - x;
    // A clamped last scroll can overlap the previous tile. Paint in content
    // order at the actual offset so the overlap occupies exactly one slot.
    for (const tile of panel.tiles) {
      const top = move(panel.y) + tile.offset;
      let y = pixelY(top);
      const end = pixelY(top + panel.height);
      const bitmap = await decodeImage(tile.dataUrl);
      try {
        // A CSS clip can round to one more or fewer physical rows than
        // the space between two rounded edges. Preserve native text pixels
        // in the overlap and align the last tile against the footer.
        const last = tile === panel.tiles.at(-1);
        let h = end - y;
        if (scale === 1 && Math.abs(bitmap.height - h) === 1) {
          h = bitmap.height;
          if (last) y = end - h;
        }
        ctx.drawImage(bitmap, x, y, width, h);
        // A longer neighboring panel may have inserted space inside this
        // panel. Cover any remaining old pixels below its final tile.
        const bottom = pixelY(move(panel.y + panel.height));
        if (last && bottom > end) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(bitmap, 0, bitmap.height - 1, bitmap.width, 1, x, end, width, bottom - end);
          ctx.imageSmoothingEnabled = true;
        }
      } finally {
        bitmap.close?.();
      }
    }
  }
  const { dataUrl } = await encodeCanvasRegion(canvas, null, { mimeType: 'image/png', maxBase64Chars: Infinity });
  return { dataUrl, captureBounds, snapshot: composeSnapshot(base, ordered, move, captureBounds, maxRegions) };
}
