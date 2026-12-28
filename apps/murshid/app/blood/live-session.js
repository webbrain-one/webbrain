'use strict';

// A toolbar gesture binds ONE HTTPS origin to a live Blood window. Chromium
// does all cookie selection and storage. Never enumerate the profile jar or
// give Blood Cookie/Set-Cookie headers, even for an HttpOnly session.
const { siteOrigin } = require('./index');

const MAX_BODY = 8 * 1024 * 1024;
const MAX_UPLOAD = 2 * 1024 * 1024;
const METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const SKIP_RESPONSE = /^(?:set-cookie2?|cookie|authorization|proxy-authorization|authentication-info|proxy-authentication-info|connection|keep-alive|transfer-encoding|content-length|content-encoding|upgrade|trailer|clear-site-data)$/i;
const REQUEST_HEADER = /^(?:accept|accept-language|content-type|cache-control|pragma|range|if-match|if-unmodified-since|origin|referer|x-requested-with|x-csrf-token|x-xsrf-token)$/i;

function profileRequest(origin, request, resourceType) {
  const { method, url, postData, hasPostData } = request;
  const dest = new URL(url);
  if (dest.origin !== origin || dest.username || dest.password || !METHODS.has(method)) throw Error('Invalid site request');
  const headers = {};
  for (const [name, value] of Object.entries(request.headers || {})) {
    if (typeof value !== 'string') continue;
    const lower = name.toLowerCase();
    // Keep the application's own API authorization on this origin. Never
    // synthesize a token from storage or add one to a document navigation.
    if (lower === 'authorization' && (resourceType === 'Fetch' || resourceType === 'XHR')
        && /^[\x20-\x7e]{1,16384}$/.test(value)) headers.authorization = value;
    if (!REQUEST_HEADER.test(name)) continue;
    if ((lower === 'origin' || lower === 'referer') && new URL(value).origin !== origin) throw Error('Other initiator');
    headers[lower] = value;
  }
  // CDP may omit files and binary parts. Never replay a partial submission.
  if (/^multipart\//i.test(headers['content-type']) || (hasPostData && typeof postData !== 'string')
      || (postData != null && (typeof postData !== 'string' || Buffer.byteLength(postData) > MAX_UPLOAD))) {
    throw Error('Unsupported upload');
  }
  if (method !== 'GET' && method !== 'HEAD') headers.origin = origin;
  dest.hash = '';
  return { url: dest.href, headers, method, body: postData };
}

function responseHeaders(headers) {
  const result = [];
  for (const [name, values] of Object.entries(headers)) {
    if (SKIP_RESPONSE.test(name)) continue;
    for (const value of [].concat(values)) {
      if (typeof value === 'string') result.push({ name, value });
    }
  }
  // Blood must re-check the profile on reload, including after logout.
  return result.filter(h => h.name.toLowerCase() !== 'cache-control')
    .concat({ name: 'Cache-Control', value: 'no-store' });
}

// Session.fetch rejects manual redirects. ClientRequest exposes each hop,
// so a change of origin can be handled before any further profile request.
function load(session, options, signal) {
  const { net } = require('electron');
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const { body, ...params } = options;
    const req = net.request({ ...params, session, credentials: 'include', redirect: 'manual', cache: 'no-store' });
    let finished = false;
    const timer = setTimeout(fail, 22000);
    function done(result) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', fail);
      if (result) resolve(result);
      else reject(Error('Chromium request failed'));
    }
    function fail() { if (!finished) { done(); req.abort(); } }
    signal.addEventListener('abort', fail, { once: true });
    req.on('error', () => done());
    req.on('login', (_info, callback) => callback());
    req.on('redirect', (status, _method, next) => {
      // Do not ask Chromium to follow. Blood sees a normal redirect and
      // the destination is checked again in Fetch.requestPaused.
      let dest;
      try { dest = new URL(next); } catch { return done(); }
      if (dest.protocol !== 'https:' || dest.username || dest.password
          || (dest.origin !== new URL(params.url).origin
              && (params.headers.authorization || !['GET', 'HEAD'].includes(params.method)))) return done();
      done({ responseCode: status, responseHeaders: [{ name: 'Location', value: dest.href }], body: '' });
    });
    req.on('response', res => {
      const chunks = [];
      let size = 0;
      res.on('error', () => done());
      res.on('aborted', () => done());
      if (Number(res.headers['content-length']?.[0]) > MAX_BODY
          || /attachment/i.test(res.headers['content-disposition']?.[0] || '')) return fail();
      res.on('data', chunk => {
        if (finished) return;
        size += chunk.length;
        if (size > MAX_BODY) return fail();
        chunks.push(chunk);
      });
      res.on('end', () => done({
        responseCode: res.statusCode, responseHeaders: responseHeaders(res.headers),
        body: Buffer.concat(chunks).toString('base64'),
      }));
    });
    try {
      if (body) req.write(Buffer.from(body));
      req.end();
    } catch { fail(); }
  });
}

class LiveSession {
  constructor(session, origin) {
    if (!session?.isPersistent() || !siteOrigin(origin)) throw Error('Regular site session required');
    this.session = session;
    this.origin = new URL(origin).origin;
    this.controller = new AbortController();
  }

  async request(request, resourceType) {
    const { signal } = this.controller;
    const result = await load(this.session, profileRequest(this.origin, request, resourceType), signal);
    signal.throwIfAborted();
    return result;
  }

  stop() {
    this.controller.abort();
    this.controller = new AbortController();
  }

  close() { this.controller.abort(); }
}

module.exports = { LiveSession, profileRequest, responseHeaders };
