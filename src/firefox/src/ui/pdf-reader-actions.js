// The panel can ask only this viewer for text already loaded by PDF.js. Scans
// never fetch a URL, run OCR or send PDF text to a model.
const MAX_PAGES = 100;
const MAX_TEXT = 2_000_000;
const MAX_QUOTE = 2_000;
const normalize = text => text.replace(/\s+/g, ' ').trim();

// Only PDF.js link annotations supply destinations. Do not interpret actions,
// scripts, internal page jumps or bare text as URLs.
async function documentLinks(pdf, pageText) {
  const links = [];
  const seen = new Set();
  let remaining = 5000;
  for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGES); n++) {
    const page = await pdf.getPage(n);
    const annotations = await page.getAnnotations({ intent: 'display' });
    let text;
    for (const item of annotations) {
      if (--remaining < 0 || links.length >= 150) return { ok: true, links, truncated: true };
      if (item.subtype !== 'Link' || !item.url || item.url.length > 1800) continue;
      let url;
      try { url = new URL(item.url); } catch { continue; }
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) continue;
      url.hash = '';
      if (seen.has(url.href)) continue;
      seen.add(url.href);
      text ??= await pageText(n);
      const at = text.indexOf(url.href);
      const context = at < 0 ? '' : text.slice(Math.max(0, at - 200), at + 300);
      const title = normalize(item.contentsObj?.str || url.hostname + url.pathname).slice(0, 150);
      links.push({ title: `Page ${n} · ${title}`, url: url.href, context });
    }
  }
  return { ok: true, links, truncated: pdf.numPages > MAX_PAGES };
}

async function scanDocument(count, pageText, request) {
  const guide = request.op === 'guide';
  const steps = [];
  const candidates = [];
  if (!guide) {
    if (!Array.isArray(request.passages) || request.passages.length > 32) return { ok: false };
    if (count > MAX_PAGES) return { ok: false, matches: [], truncated: true };
    for (const quote of new Set(request.passages)) {
      if (typeof quote !== 'string' || quote.length > MAX_QUOTE) continue;
      const text = normalize(quote);
      if (text) candidates.push({ quote, text });
    }
    if (!candidates.length) return { ok: true, matches: [] };
  }

  let remaining = MAX_TEXT;
  for (let index = 0; index < Math.min(count, MAX_PAGES); index++) {
    const text = await pageText(index + 1);
    remaining -= text.length;
    if (remaining < 0) {
      if (!guide) return { ok: false, matches: [], truncated: true };
      break;
    }
    if (guide) {
      steps.push({ title: `Page ${index + 1}`, index, text: text.slice(0, 500) });
      continue;
    }
    for (const item of candidates) {
      if (item.duplicate) continue;
      const start = text.indexOf(item.text);
      if (start === -1) continue;
      item.duplicate = item.index != null || text.indexOf(item.text, start + 1) !== -1;
      item.index = index;
    }
  }
  if (guide) return { ok: true, steps, truncated: steps.length < count };
  const matches = candidates.filter(item => item.index != null && !item.duplicate)
    .map(({ quote, index }) => ({ quote, index }));
  return { ok: true, matches };
}

// Match the viewer's pageText() normalization, including spaces between PDF.js
// items. Keep offsets into the original nodes for partial-span and multiline hits.
function findRange(layer, quote) {
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
  let text = '';
  const words = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.data.trim()) continue;
    if (!quote) {
      const line = document.createRange();
      line.selectNodeContents(node);
      return line;
    }
    for (const match of node.data.matchAll(/\S+/g)) {
      if (text) text += ' ';
      words.push({ node, offset: match.index, start: text.length });
      text += match[0];
      if (text.length > MAX_TEXT || words.length > 100_000) return null;
    }
  }
  const start = text.indexOf(quote);
  if (start < 0 || text.indexOf(quote, start + 1) >= 0) return null;
  const end = start + quote.length;
  const first = words.findLast(word => word.start <= start);
  const last = words.findLast(word => word.start < end);
  const range = document.createRange();
  range.setStart(first.node, first.offset + start - first.start);
  range.setEnd(last.node, last.offset + end - last.start);
  return range;
}

function highlight(page, range) {
  const origin = page.getBoundingClientRect();
  const marks = document.createElement('div');
  marks.className = 'pdf-reader-highlight';
  marks.setAttribute('aria-hidden', 'true');
  for (const rect of range.getClientRects()) {
    if (!rect.width || !rect.height) continue;
    const mark = document.createElement('span');
    Object.assign(mark.style, {
      position: 'absolute', pointerEvents: 'none', borderRadius: '2px',
      background: 'rgba(255, 204, 0, .45)', mixBlendMode: 'multiply',
      left: `${rect.left - origin.left}px`, top: `${rect.top - origin.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`,
    });
    marks.append(mark);
    if (marks.childElementCount >= 256) break;
  }
  if (!marks.firstChild) return null;
  page.append(marks);
  marks.firstChild.scrollIntoView({ block: 'center', inline: 'nearest' });
  return marks;
}

export function registerPdfReader({ api, streamInfo, pdf, pageText, renderedPage, scrollToPage }) {
  const panelUrl = api.runtime.getURL('src/ui/sidepanel.html');
  const count = pdf.numPages;
  let active;
  function clear() {
    active?.marks?.remove();
    clearTimeout(active?.expiry);
    active = null;
  }
  async function respond(request) {
    const { op, token, index } = request;
    if (typeof token !== 'string' || !token || token.length > 256) return { ok: false };
    if (op === 'guide' || op === 'match') return scanDocument(count, pageText, request);
    if (op === 'links') return documentLinks(pdf, pageText);
    if (op === 'clear') {
      if (active?.token === token) clear();
      return { ok: true };
    }
    if (op !== 'show' || !Number.isInteger(index) || index < 0 || index >= count) return { ok: false };
    const raw = request.quote ?? '';
    if (typeof raw !== 'string' || raw.length > MAX_QUOTE) return { ok: false };
    const quote = normalize(raw);
    clear();
    const pending = { token, expiry: setTimeout(clear, 300_000) };
    active = pending;
    const page = await renderedPage(index + 1);
    if (!page || active !== pending) return { ok: false };
    const layer = page.querySelector('.pdf-text-layer');
    const range = layer && findRange(layer, quote);
    if (quote && !range) return { ok: false };
    scrollToPage(index + 1);
    if (range) pending.marks = highlight(page, range);
    return { ok: !quote || !!pending.marks };
  }

  // runtime.sendMessage reaches all extension pages. Only the intended viewer
  // may claim the response, and only the packaged panel may read the PDF.
  api.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request?.type !== 'WB_PDF_READER' || sender?.id !== api.runtime.id
        || sender.url?.split(/[?#]/)[0] !== panelUrl || request.tabId !== streamInfo.tabId
        || !request.url || (request.url !== streamInfo.originalUrl && request.url !== location.href)) return;
    respond(request).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  });
}
