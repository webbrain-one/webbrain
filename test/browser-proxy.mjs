import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { PROXY_PROVIDERS, proxyEndpoint } from '../src/chrome/src/network/proxy-providers.js';
import { runInNewContext } from 'node:vm';
import { createBrowserProxy as chromeProxy } from '../src/chrome/src/network/browser-proxy.js';
import { createBrowserProxy as firefoxProxy } from '../src/firefox/src/network/browser-proxy.js';
import { LANGUAGES } from '../src/chrome/src/ui/i18n.js';
import { proxyEnglish, proxyTranslations } from '../src/chrome/src/ui/locales/proxy-copy.mjs';

const byteful = { id: 'byteful', port: 8765 };
const swiftproxy = { id: 'swiftproxy', port: 7878 };

test('the two browser builds share the same two fixed gateways and settings', () => {
  for (const path of ['network/browser-proxy.js', 'network/proxy-providers.js', 'ui/proxy-settings.js', 'ui/locales/proxy-copy.mjs']) {
    assert.equal(readFileSync('src/firefox/src/' + path, 'utf8'), readFileSync('src/chrome/src/' + path, 'utf8'));
  }
  assert.deepEqual(PROXY_PROVIDERS.map(p => p.id), ['byteful', 'swiftproxy']);
  for (const bad of [null, {}, { ...byteful, id: 'custom' }, { ...byteful, id: 'constructor' },
    ...[0, -1, 1.5, '1234', NaN, 65536].map(port => ({ ...byteful, port }))]) {
    assert.equal(proxyEndpoint(bad), null);
  }
  assert.deepEqual(proxyEndpoint({ ...byteful, host: 'other.example', username: 'unused' }),
    { scheme: 'https', host: 'residential.byteful.com', port: 8765 });
});

test('proxy copy preserves provider names and port placeholders in every locale', () => {
  const placeholders = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const { code } of LANGUAGES) {
    if (code === 'en') continue;
    for (const [key, source] of Object.entries(proxyEnglish)) {
      const translated = proxyTranslations[code]?.[key];
      assert.ok(translated?.trim(), code + ' ' + key);
      assert.deepEqual(placeholders(translated), placeholders(source), code + ' ' + key);
    }
  }
});

const login = { ...byteful, username: 'fixture', password: 'dummy-secret', country: 'US' };

function area(data = {}) {
  return {
    data,
    async get(key) { return { [key]: data[key] }; },
    async set(values) { Object.assign(data, structuredClone(values)); },
    async remove(key) { delete data[key]; },
  };
}

function event() {
  return {
    addListener(fn) { assert.ok(!this.listener); this.listener = fn; },
    hasListener(fn) { return this.listener === fn; },
    removeListener(fn) { assert.equal(fn, this.listener); this.listener = null; },
  };
}

function fixture(build, stored) {
  const settings = {
    levelOfControl: 'controllable_by_this_extension',
    async get() { return { levelOfControl: this.levelOfControl, value: this.value }; },
    async set({ scope, value }) {
      assert.equal(scope, 'regular_only');
      this.value = value;
      this.levelOfControl = 'controlled_by_this_extension';
    },
    async clear(options) {
      assert.deepEqual(options, { scope: 'regular_only' });
      this.value = null;
      if (this.levelOfControl === 'controlled_by_this_extension') this.levelOfControl = 'controllable_by_this_extension';
    },
  };
  const api = {
    runtime: { id: 'test', getURL: path => 'moz-extension://test/' + path, async sendMessage() {} },
    storage: { local: area({ browserProxy: stored }), session: area() },
    permissions: { async contains() { return true; }, onRemoved: event() },
    tabs: { async get(id) { return { incognito: id === 99 }; }, onRemoved: event() },
    webRequest: { onAuthRequired: event() },
    proxy: { settings, onRequest: event() },
  };
  const chrome = build === 'chrome';
  const { handle, beginTask } = (chrome ? chromeProxy : firefoxProxy)(api);
  const sender = { id: 'test', url: api.runtime.getURL('src/ui/settings.html#proxy') };
  const route = hostname => {
    const url = 'https://' + hostname + '/';
    if (!chrome) return api.proxy.onRequest.listener?.({ url })?.[0].host;
    if (!settings.value) return;
    if (settings.value.rules) return settings.value.rules.proxyForHttps.host;
    const find = runInNewContext(settings.value.pacScript.data + '; FindProxyForURL', {
      isPlainHostName: h => !h.includes('.'),
    });
    return find(url, hostname).split(' ')[1]?.split(':')[0];
  };
  const challenge = (requestId = '1') => {
    const fn = api.webRequest.onAuthRequired.listener;
    const details = { isProxy: true, requestId, tabId: 1, incognito: false, url: 'https://shop.example.org/',
      challenger: { host: 'residential.byteful.com', port: 8765 } };
    return chrome ? new Promise(resolve => fn(details, resolve)) : fn(details);
  };
  return {
    api, settings, beginTask, route, challenge,
    local: api.storage.local.data, session: api.storage.session.data,
    read: () => handle({}, sender),
    save: (selection, from = sender) => handle({ selection }, from),
    probe: selection => handle({ selection, test: true }, sender),
  };
}

test('Chrome respects browser policies and clears only its regular-window override', async () => {
  const { read, save, settings } = fixture('chrome');
  await read();
  for (const level of ['not_controllable', 'controlled_by_other_extensions']) {
    settings.levelOfControl = level;
    assert.equal((await save(byteful)).error, 'blocked');
    assert.ok(!settings.value);
  }
  settings.levelOfControl = 'controllable_by_this_extension';
  assert.equal((await save(byteful)).active, true);
  const { rules } = settings.value;
  for (const host of ['<local>', 'localhost', '127.0.0.0/8', '10.0.0.0/8', '192.168.0.0/16', 'fc00::/7']) {
    assert.ok(rules.bypassList.includes(host));
  }
  assert.deepEqual(rules.proxyForHttp, rules.proxyForHttps);
  assert.equal((await save(null)).selection, null);
  assert.equal(settings.value, null);
});

test('Firefox keeps its baseline for local and private requests and drops invalid settings', async () => {
  const { api, read } = fixture('firefox', byteful);
  assert.equal((await read()).selection.id, 'byteful');
  const url = 'https://example.org/';
  const route = api.proxy.onRequest.listener;
  assert.deepEqual(route({ url }), [{ type: 'https', host: 'residential.byteful.com', port: 8765 }, null]);
  assert.equal(route({ url, incognito: true }), undefined);
  for (const host of ['localhost', 'ollama.local', 'printer', '127.0.0.1', '10.1.2.3', '[::1]', '[fd00::1]']) {
    assert.equal(route({ url: 'http://' + host + '/' }), undefined);
  }
  const invalid = fixture('firefox', { ...swiftproxy, port: 0 });
  assert.equal((await invalid.read()).selection, null);
  assert.ok(!invalid.api.proxy.onRequest.listener);
});

test('Firefox cancels an IP check if permission is revoked and discards unproxied results', async t => {
  const { api, probe, read, session, save } = fixture('firefox');
  const ready = Promise.withResolvers();
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ ip: '203.0.113.11' }));
  assert.equal((await probe(login)).error, 'test_failed', 'a result without a matching onRequest is unsafe');
  await save({ ...swiftproxy, username: 'demo', password: 'test-only' });
  fetch.mock.mockImplementation((url, { signal }) => new Promise((resolve, reject) => {
    ready.resolve();
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  }));
  const pending = probe(login);
  await ready.promise;
  api.permissions.onRemoved.listener({ data_collection: ['authenticationInfo'] });
  assert.equal((await pending).error, 'test_failed');
  assert.equal((await read()).selection, null);
  assert.equal(session.browserProxy, undefined);
  assert.ok(!api.webRequest.onAuthRequired.listener);
  assert.ok(!api.proxy.onRequest.listener);
});

test('Firefox rolls back failed saves and never restores access revoked during an edit', async () => {
  const { api, read, save, local } = fixture('firefox', byteful);
  await read();
  api.storage.local.set = async () => { throw Error('write failed'); };
  assert.equal((await save(swiftproxy)).error, 'error');
  assert.equal((await read()).selection.id, 'byteful');
  const check = Promise.withResolvers();
  const started = Promise.withResolvers();
  api.permissions.contains = () => { started.resolve(); return check.promise; };
  const pending = save(swiftproxy);
  await started.promise;
  api.permissions.onRemoved.listener({ data_collection: ['browsingActivity'] });
  assert.equal(api.proxy.onRequest.listener, null);
  check.resolve(true);
  assert.equal((await pending).error, 'denied');
  assert.equal((await read()).selection, null);
  assert.equal(local.browserProxy, undefined);
});

for (const build of ['chrome', 'firefox']) {
  test(build + ': never restore proxy credentials or a tab selection from disk', async () => {
    for (const stored of [login, { ...byteful, tabId: 7, taskOnly: true }]) {
      const { read, local } = fixture(build, stored);
      assert.equal((await read()).selection, null);
      assert.equal(local.browserProxy, undefined);
    }
  });

  test(build + ': scoped sign-in stays in session, never in PAC or settings replies', async () => {
    const { save, local, session, settings, route, challenge, probe } = fixture(build, swiftproxy);
    assert.equal((await save(login, { id: 'test', url: 'https://example.org/' })).ok, false);
    assert.equal((await save({ id: 'custom', port: 8000 })).error, 'invalid');
    assert.equal((await save({ ...login, taskOnly: true, tabId: 99 })).error, 'invalid');
    const { selection, active } = await save({ ...login, domains: 'example.org' });
    assert.equal(active, true);
    assert.equal(local.browserProxy, undefined);
    assert.equal(session.browserProxy.password, login.password);
    assert.equal(selection.hasPassword, true);
    assert.equal(selection.password, undefined);
    assert.doesNotMatch(JSON.stringify(settings), /fixture|dummy-secret/);
    for (const host of ['example.org', 'shop.example.org']) assert.equal(route(host), 'residential.byteful.com');
    for (const host of ['badexample.org', 'example.org.net', 'localhost', '127.0.0.1']) assert.equal(route(host), undefined);
    assert.equal((await challenge()).authCredentials.username, 'fixture_c_us');
    const other = { ...selection, keepPassword: true, country: 'DE' };
    assert.equal((await save(other)).error, 'cache');
    assert.equal((await probe(other)).error, 'cache');
    assert.equal((await save({ ...other, port: 8766 })).selection.country, 'DE');
    assert.equal(session.browserProxy.password, login.password);
    await save(null);
    assert.doesNotMatch(JSON.stringify(session), /fixture|dummy-secret/);
    assert.equal((await save(login)).active, true);
    assert.equal((await challenge('2')).authCredentials.username, 'fixture_c_us');
    assert.deepEqual(await challenge('2'), { cancel: true });
    assert.equal((await save({ ...login, password: 'corrected' })).active, true);
  });

  test(build + ': IP check is temporary and restores the active site rule on success and failure', async t => {
    const { save, local, session, route, probe } = fixture(build);
    await save({ ...swiftproxy, domains: 'example.org' });
    let ip = '2001:db8::1';
    const fetch = t.mock.method(globalThis, 'fetch', async (url, opts) => {
      assert.equal(url, 'https://api64.ipify.org/?format=json');
      assert.equal(opts.cache, 'no-store');
      assert.equal(opts.redirect, 'error');
      assert.equal(opts.credentials, 'omit');
      assert.equal(route('api64.ipify.org'), 'residential.byteful.com');
      assert.equal(route('shop.example.org'), 'us.swiftproxy.net');
      assert.equal(route('other.org'), undefined);
      return Response.json({ ip });
    });
    const candidate = { ...login, taskOnly: true, domains: 'example.com' };
    for (ip of ['2001:db8::1', '203.0.113.10']) assert.deepEqual(await probe(candidate), { ok: true, ip });
    for (ip of ['hello', '127.900.1.2', '0'.repeat(1024)]) assert.equal((await probe(candidate)).error, 'test_failed');
    assert.equal(fetch.mock.callCount(), 5);
    assert.equal(route('api64.ipify.org'), undefined);
    assert.equal(route('example.org'), 'us.swiftproxy.net');
    assert.equal(local.browserProxy.id, 'swiftproxy');
    assert.equal(session.browserProxy, undefined);
  });

  test(build + ': a selected job or saved workflow activates only for matching runs', async () => {
    const { save, read, beginTask } = fixture(build);
    for (const taskId of ['workflow:123', 'job:123']) {
      assert.equal((await save({ ...byteful, taskOnly: true, taskId })).active, false);
      const other = await beginTask(1, 'workflow:other');
      assert.equal((await read()).active, false);
      const release = await beginTask(2, taskId);
      assert.equal((await read()).active, true);
      await release();
      assert.equal((await read()).active, false);
      await other();
    }
    assert.equal((await save({ ...byteful, taskOnly: true, taskId: 'typo' })).error, 'invalid');
  });

  test(build + ': task lifetime, overlapping runs, tab selection, closing and disabling', async () => {
    const { api, save, read, beginTask, local, session } = fixture(build);
    const rule = { ...byteful, taskOnly: true };
    assert.equal((await save({ ...rule, tabId: 42 })).active, false);
    assert.equal(local.browserProxy, undefined);
    assert.equal(session.browserProxy.tabId, 42);
    const other = await beginTask(23);
    assert.equal((await read()).active, false);
    const selected = await beginTask(42);
    assert.equal((await read()).active, true);
    await selected();
    assert.equal((await read()).active, false);
    api.tabs.onRemoved.listener(42);
    assert.equal((await read()).selection, null);
    assert.equal((await save(rule)).active, true);
    const second = await beginTask(1);
    await other();
    assert.equal((await read()).active, true);
    await second();
    assert.equal((await read()).active, false);
    const running = await beginTask(1);
    await save(null);
    await running();
    assert.equal((await read()).selection, null);
    assert.equal((await read()).active, false);
  });
}
