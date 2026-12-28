'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { BloodBrowser, publicAddress, siteOrigin, publicUrl, installation } = require('../app/blood');
const { McpServer } = require('../app/mcp/server');
const network = import('../../../src/chrome/src/network/network-tools.js');
const origin = 'https://example.com';
const target = origin + '/guide';
const sample = {
  title: 'Public guide', text: 'Chapter 1\n' + 'a'.repeat(18000) + ' End.',
  url: target, links: [{ text: 'About', href: '/about' }, { text: 'Danger', href: 'javascript:alert(1)' }],
};
function fixture(options = {}) {
  const data = { bloodSites: [], mcpEnabled: true, mcpApprovedClients: { Test: { decision: 'allow' } } };
  const settings = { get: k => data[k], set: (k, v) => { data[k] = v; }, flush() {} };
  const engine = new BloodBrowser({
    settings, engine: {}, resolve: async () => [{ address: '93.184.216.34' }], run: async () => sample, ...options,
  });
  return engine;
}

test('site grants require an exact public HTTPS origin and never include paths or subdomains', async () => {
  const engine = fixture();
  for (const input of [null, 'http://example.com', origin + '/private', origin + '/?secret=1',
    origin + '/private/..', origin + '/%2e', 'https:///example.com',
    'https://user@example.com', 'https://127.1', 'https://[::1]', 'https://foo.internal',
    'https://192.168.0.1', 'https://example.com:8443', 'https://localhost', 'file:///etc/hosts',
    'https://metadata.google.internal', 'https://test.local', 'https://*.example.com', 'https://metadata.azure.com']) {
    assert.equal(siteOrigin(input), null, String(input));
    assert.equal(engine.setSite(input, true), null);
  }
  assert.equal(await engine.read(target), null);
  assert.deepEqual(engine.setSite('https://EXAMPLE.com/', true), [origin]);
  assert.equal(await engine.read('https://docs.example.com/'), null);
  assert.equal(await engine.read(target + '#token'), null);
  assert.equal(await engine.read(target + '?key=123'), null);
  const page = await engine.read(target);
  assert.deepEqual(page.links, [{ text: 'About', href: origin + '/about' }]);
  assert.equal(page.title, 'Public guide');
  assert.equal(publicUrl('https://example.com/a"quote').pathname, '/a%22quote');
  assert.deepEqual(engine.setSite(origin, false), []);
  assert.equal(await engine.read(target), null);
  engine.setSite(origin, true);
  engine.engine = null;
  assert.deepEqual(engine.setSite(origin, false), [], 'revocation survives a missing installation');
  assert.equal(engine.setSite(origin, true), null);
  assert.equal(installation(null, 'win32', 'x64'), null);
  assert.equal(installation(null, 'darwin', 'x64'), null);
});

test('mixed private DNS, engine errors, malformed pages and changed origins fail without data', async () => {
  for (const address of ['0.0.0.0', '127.1.2.3', '192.168.1.1', '10.1.2.3', '172.16.0.1', '100.64.0.2',
    '169.254.169.254', '::1', '::ffff:127.0.0.1', 'fc00::1', 'fe80::1', '224.0.0.1', 'bogus',
    '2::1', '2001:0db8::1', '2002:7f00:1::', '2001::1', '3fff::123']) {
    assert.equal(publicAddress(address), false, address);
  }
  assert.equal(publicAddress('2606:4700:4700::1111'), true);
  let calls = 0;
  const engine = fixture({ resolve: async () => [{ address: '8.8.8.8' }, { address: '::1' }], run() { calls++; } });
  engine.setSite(origin, true);
  assert.deepEqual(await engine.read(target), { failed: true });
  assert.equal(calls, 0);
  for (const value of [null, { ...sample, url: 'https://other.org/x' }, { ...sample, url: target + '?token=1' },
    { ...sample, text: '' }, { ...sample, text: 'x'.repeat(256001) }, { ...sample, links: 'bad' }]) {
    const browser = fixture({ run: async () => value });
    browser.setSite(origin, true);
    assert.deepEqual(await browser.read(target), { failed: true });
  }
});

test('the four read slots, deadlines and revocation apply across clients', async () => {
  const engine = fixture({ run: (_, __, signal) => new Promise(resolve => signal.addEventListener('abort', resolve)) });
  engine.setSite(origin, true);
  const reads = Array.from({ length: 4 }, () => engine.read(target));
  assert.deepEqual(await engine.read(target), { failed: true });
  await new Promise(resolve => setImmediate(resolve));
  engine.setSite(origin, false);
  for (const read of reads) assert.deepEqual(await read, { cancelled: true });
  assert.equal(engine.jobs.size, 0);
  engine.setSite(origin, true);
  assert.deepEqual(await engine.read(target, { timeoutMs: 5 }), { failed: true });
  assert.equal(engine.jobs.size, 0);
});

test('WebBrain uses the existing research gate, pagination, links, and accurate headless receipts', async t => {
  const net = await network;
  const engine = fixture();
  engine.setSite(origin, true);
  let reads = 0;
  const old = global.chrome;
  t.after(() => { global.chrome = old; });
  global.chrome = { murshidResearch: { read: args => { reads++; return engine.read(args.url); } } };
  const opts = { sourceTabId: 7, maxChars: 1000 };
  const page = await net.researchUrl(target, opts);
  assert.equal(page.success, true, page.error);
  assert.equal(page.retrieval, 'headless');
  assert.equal(page.engine, 'Blood Browser');
  assert.equal(page.backgroundTabOpened, false);
  assert.equal(page.activeTabChanged, false);
  assert.equal(page.browserCookiesShared, false);
  assert.equal(page.nextOffset, 1000);
  assert.equal(page.originalLength, sample.text.length);
  assert.equal(page.text, sample.text.slice(0, 1000));
  assert.equal((await net.researchUrl(target, { ...opts, offset: page.nextOffset })).text, sample.text.slice(1000, 2000));
  const matches = await net.researchUrl(target, { ...opts, find: 'End.' });
  assert.ok(matches.matches.length);
  const note = net.backgroundReadNote(net.recordBackgroundRead([], 'research_url', {}, page));
  assert.match(note, /Blood Browser/);
  assert.doesNotMatch(note, /guide|asked the browser to close/);
  const blocked = await net.researchUrl('https://169.254.169.254/', opts);
  assert.equal(blocked.success, false);
  assert.equal(reads, 3);
});

test('failed and stopped Blood reads do not reopen with Chromium cookies, unapproved sites use Chromium', async t => {
  const net = await network;
  const old = global.chrome;
  t.after(() => { global.chrome = old; });
  let created = 0;
  const opts = { sourceTabId: 7 };
  const api = { read: async () => ({ failed: true }) };
  global.chrome = { murshidResearch: api, tabs: {
    get: async () => ({ id: 7 }), create: async () => { created++; throw Error('Chromium route'); },
  } };
  assert.match((await net.researchUrl(target, opts)).error, /Blood Browser/);
  const controller = new AbortController();
  let dispatched;
  let cancelled;
  api.read = ({ id }) => { dispatched = id; return new Promise(() => {}); };
  api.cancel = async id => { cancelled = id; };
  const read = net.researchUrl(target, { ...opts, abortSignal: controller.signal });
  await new Promise(resolve => setImmediate(resolve));
  controller.abort();
  assert.equal((await read).cancelled, true);
  assert.ok(dispatched);
  assert.equal(dispatched, cancelled);
  assert.equal(created, 0);
  api.read = async () => undefined;
  assert.match((await net.researchUrl(target, opts)).error, /Chromium route/);
  assert.equal(created, 1);
});

test('Local MCP checks client consent and site approval, paginates, and never opens a tab', async () => {
  const blood = fixture();
  const server = new McpServer({ blood, settings: blood.settings, ses: { isPersistent: () => true } },
    { requestApproval: async () => false });
  const call = (clientName, offset = 0) => server.handleRpc({ method: 'tools/call', id: 1,
    params: { name: 'research_read', arguments: { url: target, offset } } }, { clientName, initialized: true });
  assert.equal((await call('Other')).error.code, -32001);
  assert.equal((await call('Test')).result.isError, true);
  blood.setSite(origin, true);
  const first = JSON.parse((await call('Test')).result.content[0].text);
  assert.equal(first.untrusted, true);
  assert.equal(first.nextOffset, 12000);
  const second = JSON.parse((await call('Test', first.nextOffset)).result.content[0].text);
  assert.equal(first.text + second.text, sample.text);
  assert.equal(second.nextOffset, null);
});

test('closing or revoking one MCP client cancels only its own reads', async () => {
  const { EventEmitter } = require('node:events');
  const blood = fixture({ run: (_, __, signal) => new Promise(resolve => signal.addEventListener('abort', resolve)) });
  const server = new McpServer({ blood, settings: blood.settings, ses: { isPersistent: () => true } });
  blood.setSite(origin, true);
  blood.settings.get('mcpApprovedClients').Second = { decision: 'allow' };
  const socket = new EventEmitter();
  server.handleConnection(socket);
  const start = (clientName, socket) => server.callTool('research_read', { url: target }, clientName, socket);
  const first = assert.rejects(start('Test', socket), /could not finish/);
  const second = assert.rejects(start('Second', new EventEmitter()), /could not finish/);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(blood.jobs.size, 2);
  socket.emit('close');
  await first;
  assert.equal(blood.jobs.size, 1);
  server.cancelResearch('Second');
  await second;
  assert.equal(blood.jobs.size, 0);
  await assert.rejects(start('Test', { destroyed: true }), /unavailable/);
});

test('live native read returns Example Domain and a resolved link', { skip: process.env.MURSHID_TEST_BLOOD !== '1' }, async () => {
  const engine = fixture({ engine: installation(), resolve: undefined, run: undefined });
  assert.ok(engine.engine);
  engine.setSite(origin, true);
  const page = await engine.read(origin);
  assert.equal(page.title, 'Example Domain');
  assert.ok(page.links.some(link => link.href.includes('iana.org')));
});

test('only explicit per-site session reads use the Chromium transport, including the matching receipt', async () => {
  const calls = [];
  const documents = [];
  const session = {
    isPersistent: () => true,
    async fetch(url, opts) {
      calls.push({ url, opts });
      return new Response('<main>Members</main>', { headers: { 'Content-Type': 'text/html' } });
    },
  };
  const blood = fixture({ session, run: async (_, url, signal, { html }) => {
    documents.push(html);
    return { ...sample, url: url.href, text: html ? 'Member' : 'Guest' };
  } });
  const signed = { useSiteSession: true };
  assert.equal(blood.setSession(origin, true), null);
  blood.setSite(origin, true);
  assert.equal(blood.setSession(origin + '/guide', true), null);
  assert.equal((await blood.read(target, signed)).text, 'Guest');
  assert.deepEqual(blood.setSession(origin, true), [origin]);
  assert.equal((await blood.read(target)).text, 'Guest');
  assert.equal(await blood.read(target + '?code=123', signed), null);
  assert.equal(await blood.read('https://other.example.com/', signed), null);
  const member = await blood.read(target, signed);
  assert.equal(member.text, 'Member');
  assert.deepEqual(documents, [undefined, undefined, '<main>Members</main>']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, target);
  assert.equal(calls[0].opts.method, 'GET');
  assert.equal(calls[0].opts.credentials, 'include');
  assert.equal(calls[0].opts.redirect, 'error');
  assert.deepEqual(calls[0].opts.headers, { Accept: 'text/html' });

  const net = await network;
  const result = net.fitResearchResult({ ...member, retrieval: 'headless' });
  assert.equal(result.chromiumSession, true);
  assert.equal(result.browserCookiesShared, false);
  const list = net.recordBackgroundRead([], 'research_url', {}, result);
  assert.match(net.backgroundReadNote(list), /your Chromium session/);
  assert.doesNotMatch(net.backgroundReadNote(list), /sharing Chromium cookies/);
  const both = net.recordBackgroundRead(list, 'research_url', {}, { ...result, chromiumSession: false });
  assert.equal(both.length, 2);
  const mcp = new McpServer({ blood, settings: blood.settings, ses: session });
  const anonymous = await mcp.callTool('research_read', { url: target, useSiteSession: true }, 'Test');
  assert.equal(anonymous.text, 'Guest');
  assert.equal(calls.length, 1);
  blood.setSite(origin, false);
  blood.setSite(origin, true);
  assert.deepEqual(blood.sessionSites, []);
  assert.equal((await blood.read(target, signed)).text, 'Guest');
});

test('session errors never fall back and revoking only the session stops pending profile requests', async () => {
  let ran = 0;
  const session = { isPersistent: () => true };
  const blood = fixture({ session, run: async () => { ran++; return sample; } });
  const read = () => blood.read(target, { useSiteSession: true });
  blood.setSite(origin, true);
  blood.setSession(origin, true);
  for (const response of [
    { ok: true, redirected: true }, { ok: true, url: 'https://other.org/' },
    { status: 403 }, { mime: 'application/json' }, { disposition: 'attachment' },
    { length: '5000000' }, { body: 'x'.repeat(2097153) },
  ]) {
    session.fetch = async () => {
      const r = new Response(response.body || 'Invalid', { status: response.status || 200, headers: {
        'content-length': response.length || '0', 'content-type': response.mime || 'text/html',
        'content-disposition': response.disposition || 'inline',
      } });
      if (response.redirected) Object.defineProperty(r, 'redirected', { value: true });
      if (response.url) Object.defineProperty(r, 'url', { value: response.url });
      return r;
    };
    assert.deepEqual(await read(), { failed: true });
  }
  let signal;
  session.fetch = (url, options) => { signal = options.signal; return new Promise(() => {}); };
  const pending = read();
  await new Promise(resolve => setImmediate(resolve));
  blood.setSession(origin, false);
  assert.equal(signal.aborted, true);
  assert.deepEqual(await pending, { cancelled: true });
  assert.equal(ran, 0);
  assert.equal((await read()).title, sample.title);
  assert.equal(ran, 1);
});

test('manual Blood views confer no site access and never fetch an ineligible URL', async () => {
  const calls = [];
  const engine = fixture({ run: async (_, url, signal, opts) => {
    calls.push({ url: url.href, ...opts });
    return { ...sample, url: url.href };
  } });
  const snapshot = async () => '<article>Snapshot</article>';
  const url = target + '?token=abc#private';
  assert.equal(await engine.view(url), null);
  assert.equal(await engine.view('file:///secret', { snapshot }), null);
  assert.equal(await engine.view('blob:https://example.com/abc', { snapshot }), null);
  assert.equal((await engine.view(url, { snapshot })).title, sample.title);
  assert.deepEqual(calls, [{ url: target, html: await snapshot(), visual: true }]);
  assert.deepEqual(engine.sites, []);
  assert.equal(await engine.read(target), null);
  assert.deepEqual(await engine.view(target, { snapshot: async () => null }), { failed: true });
  assert.equal(calls.length, 1);
});

test('offline Blood renders a long authenticated HTML fixture with a PNG and no form values',
  { skip: process.env.MURSHID_TEST_BLOOD !== '1' }, async () => {
    const text = 'Türkçe, 中文, Ελληνικά. '.repeat(3700);
    const html = '<title>My account</title><main>' + text + '<a href="/guide">About</a>' +
      '<textarea>Secret draft</textarea><input value="Secret value"><script>document.title="Modified"</script></main>';
    const engine = fixture({ engine: installation(), run: undefined });
    const page = await engine.view(target, { snapshot: async () => html });
    assert.equal(page.title, 'My account');
    assert.ok(page.text.includes('Ελληνικά'));
    assert.ok(page.text.endsWith('About'));
    assert.doesNotMatch(page.text, /Secret/);
    assert.deepEqual(page.links, [{ href: target, text: 'About' }]);
    assert.ok(page.image.startsWith('iVBORw0KGgo'));
  });

const { LivePage, address, allowedDocument, destination, inputCommand, bounds, frameBytes } = require('../app/blood/live');

test('Blood navigation is HTTPS-only and allows interactive queries without widening research permissions', async () => {
  const typed = 'example.com/path?name=one#test';
  assert.equal(address(typed).href, 'https://' + typed);
  assert.equal(publicUrl('https://' + typed), null);
  assert.equal(address('an example', q => 'https://example.com/?q=' + encodeURIComponent(q)).search, '?q=an%20example');
  for (const raw of ['http://example.com', 'file:///a', 'data:text/html,hi', 'javascript:alert(1)',
    'https://example.com:8000', 'https://user:pass@example.com/', 'https://127.1/', 'https://local.test/', 'chrome://settings']) {
    assert.equal(destination(raw), null);
    assert.equal(address(raw, () => assert.fail('never submit rejected URLs as a search')), null);
  }
  const answers = (...values) => async () => values.map(address => ({ address }));
  assert.equal(await allowedDocument(target, answers('8.8.8.8')), true);
  assert.equal(await allowedDocument(target, answers('8.8.8.8', '::1')), false);
  assert.equal(await allowedDocument(target, answers()), false);
  assert.equal(await allowedDocument(target, async () => { throw Error('DNS failure'); }), false);
});

test('the live viewer accepts bounded pointer and key input, never a renderer-supplied protocol command', () => {
  const viewport = bounds(1024, 680);
  assert.deepEqual(bounds(4096, 2048), { width: 2048, height: 1024 });
  assert.deepEqual(inputCommand({ type: 'mousePressed', x: 1, y: 0 }, viewport), [
    'Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', buttons: 0, modifiers: 0, clickCount: 1, x: 1023, y: 0 },
  ]);
  for (const data of [{ type: 'mousePressed', x: -1, y: 2 }, { type: 'mouseMoved', x: NaN, y: 1 },
    { type: 'Runtime.evaluate' }, { type: 'insert', text: 'x'.repeat(65537) }, { type: 'keyDown', key: {} }]) {
    assert.equal(inputCommand(data, viewport), null);
  }
  assert.equal(frameBytes('not a frame'), null);
  const huge = Buffer.alloc(40);
  Buffer.from('89504e470d0a1a0a0000000d49484452','hex').copy(huge);
  huge.writeUInt32BE(16384, 16);
  huge.writeUInt32BE(720, 20);
  assert.equal(frameBytes(huge.toString('base64')), null);
});

test('Blood itself handles clicks, typing, scripts, wheel events, resizing and page history in a persistent sandbox',
  { skip: process.env.MURSHID_TEST_BLOOD !== '1', timeout: 30000 }, async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    async function until(condition) {
      for (let n = 0; n < 100; n++) {
        if (await condition()) return;
        await wait(60);
      }
      assert.fail('Blood did not reach expected state');
    }
    let frames = 0;
    const page = new LivePage(installation(), (type, bytes) => {
      if (type === 'frame') {
        frames++;
        assert.ok(Buffer.isBuffer(bytes));
        page.painted().catch(() => {});
      }
    });
    // The test can evaluate a fixture through the main-process pipe. The
    // local window has only the whitelisted user actions.
    const inspect = async expression => (await page.call('Runtime.evaluate', { expression, returnByValue: true })).result.value;
    const click = async y => {
      for (const type of ['mousePressed', 'mouseReleased']) await page.input({ type, x: .05, y });
    };
    try {
      await page.start({ width: 800, height: 500 });
      await page.navigate(origin + '/');
      await until(() => page.state.title === 'Example Domain' && !page.state.loading);
      await inspect(`document.body.innerHTML = '<input style="position:fixed;top:0;left:0;width:180px;height:50px">' +
        '<a href="#next" style="position:fixed;top:60px;left:0;width:160px;height:50px">Next</a>' +
        '<div style="height:2500px"></div>'; document.querySelector("input").oninput = e => document.title = e.target.value; true`);
      const before = frames;
      await click(.05);
      await page.input({ type: 'keyDown', code: 'KeyA', key: 'a', keyCode: 65 });
      await page.input({ type: 'keyUp', code: 'KeyA', key: 'a', keyCode: 65 });
      await page.input({ type: 'insert', text: 'ğ' });
      await until(async () => await inspect('document.title') === 'ağ' && frames > before);
      await click(.15);
      await until(() => page.state.url.endsWith('#next') && page.state.back);
      await page.action('back');
      await until(() => !page.state.url.includes('#') && page.state.forward);
      await page.action('forward');
      await until(() => page.state.url.endsWith('#next'));
      await page.input({ type: 'mouseWheel', x: .5, y: .5, deltaX: 0, deltaY: 320 });
      await until(async () => await inspect('scrollY') > 0);
      await page.resize({ width: 900, height: 640 });
      assert.deepEqual(await inspect('[innerWidth,innerHeight]'), [900, 640]);
    } finally {
      page.close();
    }
    assert.equal(page.pipe.closed, true);
  });

const { LiveSession, profileRequest, responseHeaders } = require('../app/blood/live-session');

test('live authentication leaves cookies and decompression to Chromium', () => {
  const req = profileRequest(origin, {
    url: target + '?scope=site#local', method: 'POST', postData: 'name=test',
    headers: { Cookie: 'example=guest', Authorization: 'removed', Origin: origin, 'Content-Type': 'text/plain',
      'X-CSRF-Token': 'form-value', 'Sec-Fetch-Site': 'none', Host: 'other.example' },
  });
  assert.deepEqual(req, { url: target + '?scope=site', method: 'POST', body: 'name=test',
    headers: { origin, 'content-type': 'text/plain', 'x-csrf-token': 'form-value' } });
  assert.deepEqual(responseHeaders({
    'Set-Cookie': ['a=1'], 'set-cookie2': ['b=2'], 'content-encoding': ['gzip'],
    'Content-Length': ['123'], 'Content-Type': ['text/html'], 'cache-control': ['public'],
    'content-security-policy': ["default-src 'self'"],
  }), [
    { name: 'Content-Type', value: 'text/html' },
    { name: 'content-security-policy', value: "default-src 'self'" },
    { name: 'Cache-Control', value: 'no-store' },
  ]);
  for (const override of [
    { url: 'https://other.example/' }, { url: 'https://guest@example.com/' },
    { headers: { Referer: 'https://other.example/' } }, { headers: { Origin: 'null' } },
    { method: 'CONNECT' }, { hasPostData: true }, { headers: { 'Content-Type': 'multipart/form-data' } },
  ]) assert.throws(() => profileRequest(origin, { method: 'POST', url: target, ...override }));
  assert.throws(() => new LiveSession({ isPersistent: () => false }, origin));
  assert.throws(() => new LiveSession({ isPersistent: () => true }, 'http://example.com'));
});

test('only same-origin API calls retain the app’s own authorization', () => {
  const request = {
    url: target, method: 'GET', headers: {
      Authorization: 'Bearer fixture', 'Proxy-Authorization': 'ignored', Cookie: 'ignored', Referer: origin + '/',
    },
  };
  for (const type of ['XHR', 'Fetch']) {
    assert.deepEqual(profileRequest(origin, request, type).headers, {
      referer: origin + '/', authorization: 'Bearer fixture',
    });
    assert.throws(() => profileRequest(origin, { ...request, url: 'https://sub.example.com/' }, type));
  }
  for (const type of ['Document', 'Image', 'Script', undefined]) {
    assert.equal(profileRequest(origin, request, type).headers.authorization, undefined);
  }
  for (const bad of ['a\r\nb', 'a\0b', 'x'.repeat(16385)]) {
    assert.equal(profileRequest(origin, { ...request, headers: { Authorization: bad } }, 'Fetch').headers.authorization, undefined);
  }
});

test('only first-party requests share the session and leaving the origin recreates the engine', async () => {
  const commands = [];
  const profile = {
    origin, close() { this.closed = true; },
    async request(request) {
      assert.equal(request.url, target);
      if (request.method === 'POST') throw Error('failed once');
      return { responseCode: 200, body: 'b2s=' };
    },
  };
  const page = Object.assign(Object.create(LivePage.prototype), {
    frame: 'top', state: { url: target, shared: true }, profile, notify() {},
    resolve: async () => [{ address: '8.8.8.8' }],
    async call(name) { commands.push(name); },
    openGuest(url, size, previous) {
      profile.close();
      commands.push({ url: url.href, previous });
    },
  });
  const run = async (url, resourceType, frameId = 'top', method = 'GET') => {
    await page.intercept({ requestId: 'fixture', request: { url, method }, resourceType, frameId });
    assert.equal(commands.length, 1);
    return commands.shift();
  };
  assert.equal(await run(target, 'Document'), 'Fetch.fulfillRequest');
  assert.equal(await run(target, 'Fetch'), 'Fetch.fulfillRequest');
  assert.equal(await run(target, 'Fetch', 'top', 'POST'), 'Fetch.failRequest');
  assert.equal(await run(target, 'Fetch', 'subframe'), 'Fetch.continueRequest');
  assert.equal(await run('https://cdn.example.com/a', 'Script'), 'Fetch.continueRequest');
  assert.equal(page.state.shared, true);
  assert.equal(await run('https://other.example.com/', 'Document', 'top', 'POST'), 'Fetch.failRequest');
  assert.deepEqual(await run('https://other.example.com/', 'Document'), {
    url: 'https://other.example.com/', previous: [target],
  });
  assert.equal(profile.closed, true);
});

const { LiveStorage } = require('../app/blood/live-storage');

test('the localStorage link filters origin, partition, frame session and storage type, including clears', async () => {
  const calls = [];
  const storage = new LiveStorage(origin, assert.fail, assert.fail);
  storage.chromium.call = async (method, params) => calls.push([method, params]);
  const id = { isLocalStorage: true, securityOrigin: origin, storageKey: origin + '/' };
  const page = Object.assign(Object.create(LivePage.prototype), {
    storage, session: 'main', profile: { origin }, state: { url: target },
  });
  const update = (storageId, session = 'main', method = 'DOMStorage.domStorageItemAdded') =>
    page.event(method, { storageId, key: '__proto__', newValue: 'Türkçe 🌍' }, session);
  for (const wrong of [undefined, {}, { ...id, isLocalStorage: false }, { ...id, securityOrigin: 'https://sub.example.com' },
    { ...id, storageKey: origin + '/^0https://other.example' }]) {
    await update(wrong);
    await update(wrong, 'main', 'DOMStorage.domStorageItemsCleared');
  }
  await update(id, 'blank');
  page.state.url = 'https://other.example.com/';
  await update(id);
  assert.deepEqual(calls, []);
  page.state.url = target;
  await update(id);
  await storage.flush();
  await update(id, 'main', 'DOMStorage.domStorageItemsCleared');
  await storage.flush();
  storage.close();
  await update(id);
  assert.deepEqual(calls, [
    ['DOMStorage.setDOMStorageItem', { storageId: storage.storageId, key: '__proto__', value: 'Türkçe 🌍' }],
    ['DOMStorage.clear', { storageId: storage.storageId }],
  ]);
});

const { startSiteStorage, storageDocument } = require('../app/blood/site-storage');

test('new-window site storage follows the original tab, profile, and document only', async () => {
  const session = { isPersistent: () => true };
  const writes = [], reads = [];
  const page = {
    pipe: {}, profile: { session, origin },
    call: async (method, data) => writes.push([method, data]),
    storage: {
      origin,
      chromium: { call: async method => {
        reads.push(method);
        return { frameTree: { frame: { securityOrigin: 'https://other.example.com' } } };
      } },
    },
  };
  const wc = {
    isDestroyed: () => false, mainFrame: { origin }, session,
    executeJavaScriptInIsolatedWorld: async world => {
      reads.push(world);
      return [['workspace', 'First']];
    },
  };
  for (const tab of [null, { ...wc, session: {} }, { ...wc, isDestroyed: () => true },
    { ...wc, mainFrame: { origin: 'https://other.example.com' } }]) {
    await startSiteStorage(page, () => tab);
  }
  assert.deepEqual(reads, []);
  let attached = wc;
  const pending = startSiteStorage(page, () => attached);
  attached = null;
  await pending;
  assert.deepEqual(writes, []);
  await startSiteStorage(page, () => wc);
  assert.deepEqual(writes, [['DOMStorage.setDOMStorageItem', {
    storageId: { securityOrigin: origin, isLocalStorage: false }, key: 'workspace', value: 'First',
  }]]);
  assert.deepEqual(reads, [983, 'Page.getFrameTree', 983, 'Page.getFrameTree']);
  await assert.rejects(startSiteStorage({ ...page, profile: {
    origin, session: { isPersistent: () => false },
  } }, () => wc));
  await assert.rejects(startSiteStorage({ ...page, storage: { origin: 'https://wrong.example' } }, () => wc));
});

test('the storage sibling can load only one local, inert document and never forwards a request', async () => {
  const calls = [];
  const page = {
    storageTarget: 'sibling', storageURL: origin + '/', openingStorage: true,
    storage: { blood: { call: async (method, data) => calls.push([method, data]) } },
  };
  const request = { method: 'GET', url: page.storageURL };
  const expected = { requestId: 'A', request, resourceType: 'Document', frameId: 'sibling' };
  for (const invalid of [{ frameId: 'other' }, { resourceType: 'Script' },
    { request: { ...request, method: 'POST' } }, { request: { ...request, url: origin + '/other' } },
    { request: { ...request, url: 'https://other.example.com/' } }]) {
    await storageDocument(page, { ...expected, ...invalid });
    assert.equal(calls.pop()[0], 'Fetch.failRequest');
  }
  await storageDocument(page, expected);
  const [method, data] = calls.pop();
  assert.equal(method, 'Fetch.fulfillRequest');
  assert.ok(data.responseHeaders.some(h => h.name === 'Content-Security-Policy' && h.value === "default-src 'none'"));
  assert.doesNotMatch(Buffer.from(data.body, 'base64').toString(), /script|iframe|href|src/i);
  await storageDocument(page, expected);
  assert.equal(calls.pop()[0], 'Fetch.failRequest');
});

test('an unverifiable key generator excludes the entire database and leaves other databases available', async () => {
  const session = { isPersistent: () => true };
  const wc = { isDestroyed: () => false, mainFrame: { origin }, session, executeJavaScriptInIsolatedWorld: async () => [] };
  const generated = [{ name: 'notes', count: 1, highest: 12 }, { name: 'empty', count: 0, highest: 0 }];
  const metadata = {
    valid: { entriesCount: 0, keyGeneratorValue: 101 },
    missing: {},
    changed: { entriesCount: 1, keyGeneratorValue: 101 },
    exhausted: { entriesCount: 0, keyGeneratorValue: 2 ** 53 },
    invalid: { entriesCount: 0, keyGeneratorValue: 0 },
  };
  const databases = [...Object.keys(metadata), 'unavailable', 'behind'].map(name => ({ name, data: name, generated }));
  databases.push({ name: 'plain', data: 'plain', generated: [] });
  const lookups = [];
  let received;
  async function chromium(method, params) {
    if (method === 'Page.getFrameTree') return { frameTree: { frame: { id: 'root', securityOrigin: origin } } };
    if (method === 'Page.createIsolatedWorld') return { executionContextId: 2 };
    if (method === 'Runtime.callFunctionOn') return { result: { value: databases } };
    const { databaseName, objectStoreName, securityOrigin } = params;
    lookups.push([method, securityOrigin, databaseName, objectStoreName]);
    if (objectStoreName === 'notes') return { entriesCount: 1, keyGeneratorValue: databaseName === 'behind' ? 12 : 13 };
    if (databaseName === 'unavailable') throw Error('Metadata unavailable');
    return metadata[databaseName] || metadata.valid;
  }
  async function blood(method, params) {
    if (method === 'Page.navigate') { page.openingStorage = false; return { frameId: 'sibling' }; }
    if (method === 'Page.createIsolatedWorld') return { executionContextId: 3 };
    if (method === 'Runtime.callFunctionOn') {
      received = params.arguments[1].value;
      return { result: { value: true } };
    }
  }
  const page = {
    pipe: {}, profile: { origin, session }, storageTarget: 'sibling',
    storage: { origin, chromium: { call: chromium }, blood: { call: blood } },
  };
  await startSiteStorage(page, () => wc);
  assert.deepEqual(lookups, databases.flatMap(db => db.generated.map(store =>
    ['IndexedDB.getMetadata', origin, db.name, store.name])));
  assert.deepEqual(received, [
    { data: 'valid', generators: [['notes', 13], ['empty', 101]] },
    { data: 'plain', generators: [] },
  ]);
});
