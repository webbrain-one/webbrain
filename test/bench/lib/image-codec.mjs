// Headless Chromium canvas helper for exact image scaling, RGBA decoding,
// patch/zoom cropping, and DOM candidate extraction (click marks + hitboxes).
// Uses Chromium's own 2D canvas so WebP/JPEG/PNG encoding and image dimensions
// match real browser vision captures without adding external npm packages.

import { chromium } from 'playwright';

const DOM_CANDIDATE_EXTRACTOR = () => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sel = 'a[href],button,input,select,textarea,[role="button"],[role="link"],[role="menuitem"],[role="tab"],[role="option"],[role="checkbox"],[role="radio"],[role="switch"]';
  const out = [];
  const els = [...document.querySelectorAll(sel)];
  const roleOf = el => {
    const explicit = (el.getAttribute('role') || '').trim().toLowerCase();
    if (explicit) return explicit;
    const tag = el.tagName.toLowerCase();
    if (tag === 'a') return 'link';
    if (tag === 'button') return 'button';
    if (tag === 'select') return 'combobox';
    if (tag === 'textarea') return 'textbox';
    if (tag === 'input') {
      const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (['button', 'submit', 'reset'].includes(t)) return 'button';
      if (t === 'checkbox') return 'checkbox';
      if (t === 'radio') return 'radio';
      return 'textbox';
    }
    return '';
  };
  const labelOf = el => {
    const aria = el.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
    if (el.labels && el.labels.length) {
      const text = [...el.labels].map(l => l.innerText || l.textContent || '').join(' ').trim();
      if (text) return text;
    }
    const text = (el.innerText || el.textContent || el.value || el.getAttribute('placeholder') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    return text.slice(0, 60);
  };
  for (const el of els) {
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0 || st.pointerEvents === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    const x0 = Math.max(0, r.left), y0 = Math.max(0, r.top);
    const x1 = Math.min(vw, r.right), y1 = Math.min(vh, r.bottom);
    if (x1 - x0 < 6 || y1 - y0 < 6) continue;
    const cx = Math.round((x0 + x1) / 2);
    const cy = Math.round((y0 + y1) / 2);
    const hit = document.elementFromPoint(cx, cy);
    if (!hit || (hit !== el && !el.contains(hit) && !hit.contains(el))) continue;
    const role = roleOf(el);
    const label = labelOf(el);
    const isPwd = el.tagName.toLowerCase() === 'input' && (el.getAttribute('type') || '').toLowerCase() === 'password';
    const sensitive = isPwd || /password|secret|otp|cvv|card/i.test(`${label} ${el.id} ${el.name}`);
    const inNav = !!el.closest('nav, header, footer');
    out.push({
      id: el.id || '',
      testId: el.getAttribute('data-testid') || '',
      tag: el.tagName.toLowerCase(),
      kind: role === 'link' ? 'link' : role === 'textbox' ? 'input' : 'button',
      role,
      label,
      markName: label,
      rect: { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) },
      cx,
      cy,
      sensitive,
      inNavigation: inNav,
      toolbarAction: !!label && !sensitive && inNav && role !== 'link',
    });
  }
  return out;
};

export class ImageCodecBridge {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async ensureOpen() {
    if (this.page) return;
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage({ viewport: { width: 1280, height: 720 } });
    await this.page.setContent('<!doctype html><meta charset="utf-8"><title>codec</title>');
  }

  async close() {
    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
      this.page = null;
    }
  }

  async rasterizeAndEncode(sourceDataUrl, { width, height, format = 'webp', quality = 0.8 } = {}) {
    await this.ensureOpen();
    const mime = format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';
    const res = await this.page.evaluate(async ({ src, w, h, mimeType, q }) => {
      const resp = await fetch(src);
      const blob = await resp.blob();
      const bmp = await createImageBitmap(blob);
      const targetW = Math.max(1, Math.round(w || bmp.width));
      const targetH = Math.max(1, Math.round(h || bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height, 0, 0, targetW, targetH);
      bmp.close();
      const raw = new Uint8Array(ctx.getImageData(0, 0, targetW, targetH).data.buffer);
      let bin = '';
      for (let i = 0; i < raw.length; i += 0x8000) {
        bin += String.fromCharCode.apply(null, raw.subarray(i, i + 0x8000));
      }
      const pixelsB64 = btoa(bin);
      const dataUrl = mimeType === 'image/png' ? canvas.toDataURL(mimeType) : canvas.toDataURL(mimeType, q);
      return { width: targetW, height: targetH, dataUrl, pixelsB64 };
    }, { src: sourceDataUrl, w: width, h: height, mimeType: mime, q: quality });
    return {
      width: res.width,
      height: res.height,
      dataUrl: res.dataUrl,
      pixels: new Uint8ClampedArray(Buffer.from(res.pixelsB64, 'base64')),
    };
  }

  async cropAndEncode(sourceDataUrl, { sx, sy, sw, sh, outW, outH, format = 'webp', quality = 0.8 } = {}) {
    await this.ensureOpen();
    const mime = format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';
    const res = await this.page.evaluate(async ({ src, sx, sy, sw, sh, outW, outH, mimeType, q }) => {
      const resp = await fetch(src);
      const blob = await resp.blob();
      const bmp = await createImageBitmap(blob);
      const cw = Math.max(1, Math.round(outW || sw));
      const ch = Math.max(1, Math.round(outH || sh));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, cw, ch);
      bmp.close();
      const dataUrl = mimeType === 'image/png' ? canvas.toDataURL(mimeType) : canvas.toDataURL(mimeType, q);
      return { width: cw, height: ch, dataUrl };
    }, { src: sourceDataUrl, sx, sy, sw, sh, outW, outH, mimeType: mime, q: quality });
    return res;
  }

  async renderHtmlPage(html, { cssWidth = 1280, cssHeight = 720, dpr = 1, waitMs = 50 } = {}) {
    await this.ensureOpen();
    const context = await this.browser.newContext({
      viewport: { width: cssWidth, height: cssHeight },
      deviceScaleFactor: dpr,
    });
    const page = await context.newPage();
    try {
      await page.setContent(html, { waitUntil: 'load' });
      if (waitMs > 0) await page.waitForTimeout(waitMs);
      const candidates = await page.evaluate(DOM_CANDIDATE_EXTRACTOR);
      const pngBuffer = await page.screenshot({ type: 'png', animations: 'disabled' });
      const rawDataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;
      return { candidates, pngBuffer, rawDataUrl, cssWidth, cssHeight, dpr };
    } finally {
      await context.close();
    }
  }
}

export async function extractDomCandidates(page) {
  return page.evaluate(DOM_CANDIDATE_EXTRACTOR);
}
