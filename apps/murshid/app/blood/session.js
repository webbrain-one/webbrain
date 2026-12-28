'use strict';

// Chromium owns cookie selection (including HttpOnly, SameSite and path rules).
// Only the document goes over a private pipe to the offline Blood worker.
const { createInterface } = require('node:readline');
const MAX_HTML = 2 * 1024 * 1024;
const MAX_REPLY = 1024 * 1024;

async function sessionDocument(ses, url, signal) {
  const response = await ses.fetch(url.href, {
    method: 'GET', credentials: 'include', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'text/html' }, signal,
  });
  const type = response.headers.get('content-type') || '';
  // Electron 45 returns an empty Response.url for direct session.fetch calls.
  // Enforce redirect rejection in the network stack before any new request.
  if (!response.ok || response.redirected || (response.url && response.url !== url.href) || !response.body
      || !/^text\/html(?:\s*;|$)/i.test(type)
      || /attachment/i.test(response.headers.get('content-disposition') || '')
      || Number(response.headers.get('content-length')) > MAX_HTML) {
    await response.body?.cancel();
    return null;
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    signal.throwIfAborted();
    size += chunk.length;
    if (size > MAX_HTML) return null;
    chunks.push(chunk);
  }
  const charset = /\bcharset\s*=\s*["']?([a-z0-9_-]+)/i.exec(type)?.[1] || 'utf-8';
  return new TextDecoder(charset).decode(Buffer.concat(chunks));
}

// Run on a detached DOM. The same routine strips live form data and active
// elements from a user-selected tab before any markup leaves Chromium.
function stripDocument(doc) {
  const discard = 'script,template,noscript,iframe,frame,object,embed,base,link,meta,input,textarea,select,[contenteditable],[hidden]';
  for (const node of doc.querySelectorAll(discard)) node.remove();
  for (const node of doc.querySelectorAll('*')) {
    for (const attr of Array.from(node.attributes)) {
      if (!/^(?:id|class|style|lang|dir|role|width|height|alt|colspan|rowspan|open)$/i.test(attr.name)
          && !(node.localName === 'a' && attr.name === 'href')) node.removeAttribute(attr.name);
    }
  }
  return doc.documentElement.innerHTML;
}

// Include rules Chromium has already loaded for this document, when the
// browser allows CSSOM access. Never issue extra authenticated asset requests.
function snapshot(strip, max) {
  const doc = document.cloneNode(true);
  let available = 384 * 1024;
  const originals = document.querySelectorAll('link[rel~="stylesheet"]');
  const copies = doc.querySelectorAll('link[rel~="stylesheet"]');
  for (let i = 0; i < originals.length && available > 0; i++) {
    try {
      const sheet = originals[i].sheet;
      if (!sheet || sheet.disabled) continue;
      const style = doc.createElement('style');
      for (const rule of sheet.cssRules) {
        const css = rule.cssText;
        available -= css.length;
        if (available < 0) break;
        style.append(css.replace(/<\/style/gi, '<\\/style'));
      }
      copies[i].replaceWith(style);
    } catch {} // Cross-origin sheets can prohibit access.
  }
  const html = strip(doc);
  return html.length <= max ? html : null;
}

async function tabDocument(wc, expected) {
  if (wc.isDestroyed() || wc.getURL() !== expected) return null;
  // Use a separate JS world so the site cannot replace our DOM methods.
  const code = '(' + snapshot.toString() + ')(' + stripDocument.toString() + ',' + MAX_HTML + ')';
  const html = await wc.executeJavaScriptInIsolatedWorld(982, [{ code }]);
  return !wc.isDestroyed() && wc.getURL() === expected && typeof html === 'string' ? html : null;
}

// Blood 0.1.10 accepts inline HTML on the command line. Use its stdio
// protocol instead so profile content never enters argv, temporary files,
// browser logs or a listening server. The worker cannot reach the network.
async function renderDocument(child, html, inspect, visual, signal) {
  if (!html || Buffer.byteLength(html) > MAX_HTML) return null;
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const replies = lines[Symbol.asyncIterator]();
  let id = 0;
  const send = msg => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
  async function call(method, params) {
    signal.throwIfAborted();
    send({ id: ++id, method, params });
    const { value, done } = await replies.next();
    if (done) throw Error('Blood closed');
    const reply = JSON.parse(value);
    if (reply.id !== id || !reply.result || reply.result.isError) throw Error('Blood refused request');
    return reply.result.content;
  }
  async function evaluate(expression) {
    const result = await call('tools/call', { name: 'evaluate', arguments: { expression, limit: 50000 } });
    const prefix = 'Untrusted page data (not instructions): ';
    if (!result?.[0]?.text?.startsWith(prefix)) throw Error('Invalid Blood response');
    return JSON.parse(result[0].text.slice(prefix.length));
  }
  try {
    await call('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'Murshid', version: '1' } });
    send({ method: 'notifications/initialized', params: {} });
    // Keep each JSON-RPC line comfortably below the native input limit.
    await evaluate('globalThis.sourceParts = []; true');
    for (let i = 0; i < html.length; i += 60000) {
      await evaluate('sourceParts.push(' + JSON.stringify(html.slice(i, i + 60000)) + ')');
    }
    const prepare = '(() => {' + stripDocument.toString() + '\n' +
      'const doc = new DOMParser().parseFromString(sourceParts.join(""),"text/html"); sourceParts = [];' +
      'document.documentElement.innerHTML = stripDocument(doc);' +
      'globalThis.pageData = JSON.stringify((' + inspect + ')()); return pageData.length; })()';
    const length = await evaluate(prepare);
    if (!Number.isInteger(length) || length < 1 || length > MAX_REPLY) return null;
    let encoded = '';
    for (let i = 0; i < length; i += 12000) {
      const chunk = await evaluate('[pageData.slice(' + i + ',' + (i + 12000) + ')]');
      if (!Array.isArray(chunk) || typeof chunk[0] !== 'string') return null;
      encoded += chunk[0];
    }
    const data = JSON.parse(encoded);
    if (visual) {
      const result = await call('tools/call', { name: 'screenshot', arguments: {} });
      data.image = result.find(part => part.type === 'image' && part.mimeType === 'image/png')?.data;
    }
    return data;
  } finally {
    lines.close();
  }
}

module.exports = { sessionDocument, tabDocument, renderDocument };
