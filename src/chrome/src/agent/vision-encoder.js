// Canvas helpers for vision mode: decode a capture, scale it to the exact
// model-facing size, read its pixels for diffing, and encode full frames or
// changed regions. No extension APIs, so the same file runs in Chrome's MV3
// service worker (OffscreenCanvas), Firefox's background page (canvas), and
// a plain page in the browser test suite. Shared verbatim by both builds.

import { VISION_MAX_BASE64_CHARS, VISION_MIN_QUALITY } from './vision-budget.js';

export function createCanvas(width, height) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h);
  if (typeof document !== 'undefined' && document?.createElement) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  throw new Error('No canvas implementation is available for vision screenshots.');
}

function context2d(canvas, { willReadFrequently = true } = {}) {
  const ctx = canvas.getContext('2d', { willReadFrequently });
  if (!ctx) throw new Error('The browser could not create a 2D canvas context.');
  return ctx;
}

async function sourceToBlob(source) {
  if (typeof Blob !== 'undefined' && source instanceof Blob) return source;
  const text = String(source || '');
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(text);
  if (!match) throw new Error('Unsupported screenshot source.');
  const mime = match[1] || 'image/png';
  if (!match[2]) return new Blob([decodeURIComponent(match[3])], { type: mime });
  const binary = atob(match[3]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function decodeImage(source) {
  const blob = await sourceToBlob(source);
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
  // Very old Firefox background pages: fall back to an <img>.
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function sourceSize(image) {
  return {
    width: Math.round(image?.width || image?.naturalWidth || 0),
    height: Math.round(image?.height || image?.naturalHeight || 0),
  };
}

/**
 * Decode `source` and draw it at exactly `width`x`height`. Returns the
 * canvas, its RGBA pixels and the decoded size. A capture whose real size
 * differs from the planned one (emulated DPR, browser zoom, a compositor
 * that ignored the requested scale) is corrected here, so the model always
 * receives the planned image and the coordinate map stays exact.
 */
export async function rasterizeFrame(source, width, height) {
  const image = typeof source === 'string' || (typeof Blob !== 'undefined' && source instanceof Blob)
    ? await decodeImage(source)
    : source;
  const decoded = sourceSize(image);
  try {
    const w = Math.max(1, Math.round(width || decoded.width));
    const h = Math.max(1, Math.round(height || decoded.height));
    const canvas = createCanvas(w, h);
    const ctx = context2d(canvas);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, decoded.width || w, decoded.height || h, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    return { canvas, ctx, pixels, width: w, height: h, sourceWidth: decoded.width, sourceHeight: decoded.height };
  } finally {
    try { image?.close?.(); } catch {}
  }
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function canvasToBlob(canvas, type, quality) {
  if (typeof canvas.convertToBlob === 'function') return canvas.convertToBlob({ type, quality });
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Canvas encoding failed.'))), type, quality);
  });
}

/**
 * Cut `rect` (source pixels, fractions allowed) out of an encoded image and
 * scale it to `width`x`height`, as a data URL. Chrome's vision capture takes
 * the tab's surface as it is on screen and crops it here (agent
 * _visionPlatformCapture): a CDP clip instead resizes the tab's view while
 * the capture renders, which a visible tab shows as a flash.
 */
export async function cropImage(source, rect, width, height, { mimeType = 'image/jpeg', quality = 0.92 } = {}) {
  const image = await decodeImage(source);
  try {
    const decoded = sourceSize(image);
    const x = Math.min(Math.max(0, Number(rect?.x) || 0), Math.max(0, decoded.width - 1));
    const y = Math.min(Math.max(0, Number(rect?.y) || 0), Math.max(0, decoded.height - 1));
    const w = Math.max(1, Math.min(decoded.width - x, Number(rect?.width) || decoded.width));
    const h = Math.max(1, Math.min(decoded.height - y, Number(rect?.height) || decoded.height));
    const canvas = createCanvas(width || w, height || h);
    // Drawn once and encoded, never read back: no CPU-backed canvas needed.
    const ctx = context2d(canvas, { willReadFrequently: false });
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, x, y, w, h, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, mimeType, quality);
    return `data:${blob.type || mimeType};base64,${arrayBufferToBase64(await blob.arrayBuffer())}`;
  } finally {
    try { image?.close?.(); } catch {}
  }
}

let webpSupport = null;
/** Whether this browser's canvas can encode WebP (Safari cannot). */
export async function supportsWebpEncoding() {
  if (webpSupport != null) return webpSupport;
  try {
    // convertToBlob refuses a canvas that never had a rendering context.
    const canvas = createCanvas(2, 2);
    context2d(canvas).fillRect(0, 0, 1, 1);
    const blob = await canvasToBlob(canvas, 'image/webp', 0.8);
    webpSupport = blob?.type === 'image/webp';
  } catch {
    webpSupport = false;
  }
  return webpSupport;
}

/**
 * Encode a region of `canvas` (default: all of it), optionally resampled to
 * `outWidth`x`outHeight`. Quality steps down until the base64 payload fits.
 */
export async function encodeCanvasRegion(canvas, region = null, {
  mimeType = 'image/jpeg',
  quality = 0.75,
  outWidth = null,
  outHeight = null,
  maxBase64Chars = VISION_MAX_BASE64_CHARS,
  minQuality = VISION_MIN_QUALITY,
} = {}) {
  const full = { x: 0, y: 0, width: canvas.width, height: canvas.height };
  const r = region ? {
    x: Math.max(0, Math.floor(region.x)),
    y: Math.max(0, Math.floor(region.y)),
    width: Math.max(1, Math.min(canvas.width - Math.max(0, Math.floor(region.x)), Math.round(region.width))),
    height: Math.max(1, Math.min(canvas.height - Math.max(0, Math.floor(region.y)), Math.round(region.height))),
  } : full;
  const w = Math.max(1, Math.round(outWidth || r.width));
  const h = Math.max(1, Math.round(outHeight || r.height));
  let target = canvas;
  if (r.x !== 0 || r.y !== 0 || r.width !== canvas.width || r.height !== canvas.height || w !== canvas.width || h !== canvas.height) {
    target = createCanvas(w, h);
    const ctx = context2d(target);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, r.x, r.y, r.width, r.height, 0, 0, w, h);
  }
  let type = mimeType;
  let q = Math.min(0.95, Math.max(minQuality, Number(quality) || 0.75));
  for (let attempt = 0; attempt < 12; attempt++) {
    const blob = await canvasToBlob(target, type, q);
    // A browser that cannot encode the requested type silently returns PNG.
    if (blob.type !== type && type !== 'image/jpeg') {
      type = 'image/jpeg';
      continue;
    }
    const base64 = arrayBufferToBase64(await blob.arrayBuffer());
    if (base64.length <= maxBase64Chars || q <= minQuality) {
      return { dataUrl: `data:${blob.type || type};base64,${base64}`, mimeType: blob.type || type, bytes: blob.size, width: w, height: h, quality: q };
    }
    q = Math.max(minQuality, Math.round((q - 0.1) * 100) / 100);
  }
  throw new Error('Could not encode the screenshot within the size limit.');
}

/** Copy a region of a canvas's pixels (for zoom diffs and tests). */
export function readCanvasPixels(canvas) {
  return context2d(canvas).getImageData(0, 0, canvas.width, canvas.height).data;
}

const SOM_PALETTE = ['#dc2626', '#2563eb', '#059669', '#7c3aed'];

/**
 * Draw Set-of-Mark numbered bounding boxes onto a fresh offscreen canvas copy
 * (never mutating `source`), clamping output dimensions when requested.
 */
export async function renderSetOfMarkOverlay(source, candidates = [], {
  cssWidth = 0,
  cssHeight = 0,
  width = 0,
  height = 0,
  minDim = 0,
  maxDim = 0,
  mimeType = 'image/jpeg',
  quality = 0.85,
} = {}) {
  const isCanvas = !!source && typeof source.getContext === 'function';
  const image = isCanvas ? source : await decodeImage(source);
  try {
    const decoded = sourceSize(image);
    const baseW = Number(width) || decoded.width || Number(cssWidth) || 1;
    const baseH = Number(height) || decoded.height || Number(cssHeight) || 1;
    let outW = Math.max(1, Math.round(baseW));
    let outH = Math.max(1, Math.round(baseH));
    if (maxDim > 0 && (outW > maxDim || outH > maxDim)) {
      const scale = Math.min(maxDim / outW, maxDim / outH);
      outW = Math.max(1, Math.round(outW * scale));
      outH = Math.max(1, Math.round(outH * scale));
    }
    if (minDim > 0 && (outW < minDim || outH < minDim)) {
      const upScale = Math.max(minDim / outW, minDim / outH);
      const maxScale = maxDim > 0 ? Math.min(maxDim / outW, maxDim / outH) : upScale;
      const scale = Math.min(upScale, maxScale);
      outW = Math.max(1, Math.round(outW * scale));
      outH = Math.max(1, Math.round(outH * scale));
    }
    const canvas = createCanvas(outW, outH);
    const ctx = context2d(canvas, { willReadFrequently: false });
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, decoded.width || baseW, decoded.height || baseH, 0, 0, outW, outH);

    const sx = outW / (Number(cssWidth) > 0 ? Number(cssWidth) : outW);
    const sy = outH / (Number(cssHeight) > 0 ? Number(cssHeight) : outH);
    ctx.font = 'bold 13px sans-serif';
    ctx.textBaseline = 'middle';

    const list = Array.isArray(candidates) ? candidates : [];
    for (let i = 0; i < list.length; i++) {
      const cand = list[i];
      const r = cand?.rect;
      if (!cand?.id || !r || !(r.w > 0) || !(r.h > 0)) continue;
      const color = SOM_PALETTE[i % SOM_PALETTE.length];
      const rx = Math.max(1, Math.min(outW - 2, Math.round(r.x * sx)));
      const ry = Math.max(1, Math.min(outH - 2, Math.round(r.y * sy)));
      const rw = Math.max(4, Math.min(outW - rx, Math.round(r.w * sx)));
      const rh = Math.max(4, Math.min(outH - ry, Math.round(r.h * sy)));
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.strokeRect(rx, ry, rw, rh);

      const tag = String(cand.id);
      const pillW = Math.max(18, tag.length * 8 + 8);
      const pillH = 16;
      const px = Math.max(0, Math.min(outW - pillW, rx));
      const py = Math.max(0, Math.min(outH - pillH, ry - pillH >= 0 ? ry - pillH : ry));
      ctx.fillStyle = color;
      ctx.fillRect(px, py, pillW, pillH);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(tag, px + 4, py + pillH / 2);
    }

    const blob = await canvasToBlob(canvas, mimeType, quality);
    const actualType = blob.type || mimeType;
    return {
      dataUrl: `data:${actualType};base64,${arrayBufferToBase64(await blob.arrayBuffer())}`,
      mimeType: actualType,
      width: outW,
      height: outH,
    };
  } finally {
    if (!isCanvas) {
      try { image?.close?.(); } catch {}
    }
  }
}
