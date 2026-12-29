import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { PROXY_PROVIDERS, proxyEndpoint } from '../src/chrome/src/network/proxy-providers.js';
import { changeProxy, readProxy } from '../src/chrome/src/ui/proxy-control.js';
import { createBrowserProxy } from '../src/firefox/src/network/browser-proxy.js';
import { PROXY_PERMISSIONS } from '../src/firefox/src/network/proxy-permissions.js';
import { LANGUAGES } from '../src/chrome/src/ui/i18n.js';
import { proxyEnglish, proxyTranslations } from '../src/chrome/src/ui/locales/proxy-copy.mjs';

const byteful = { id: 'byteful', port: 8765 };
const swiftproxy = { id: 'swiftproxy', port: 7878 };

test('the two browser builds share the same two fixed gateways and settings', () => {
  for (const path of ['network/proxy-providers.js', 'ui/proxy-settings.js', 'ui/locales/proxy-copy.mjs']) {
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

test('Chrome respects policy and other extensions, and clears only its regular-window override', async () => {
  const settings = {
    levelOfControl: 'controlled_by_other_extensions',
    async get() { return { levelOfControl: this.levelOfControl, value: this.value }; },
    async set({ scope, value }) {
      assert.equal(scope, 'regular_only');
      this.value = value;
      this.levelOfControl = 'controlled_by_this_extension';
    },
    async clear(options) {
      assert.deepEqual(options, { scope: 'regular_only' });
      this.value = null;
      this.levelOfControl = 'controllable_by_this_extension';
    },
  };
  const api = { proxy: { settings } };
  for (const level of ['not_controllable', 'controlled_by_other_extensions']) {
    settings.levelOfControl = level;
    assert.equal((await changeProxy(api, byteful)).blocked, true);
    assert.equal(settings.value, undefined);
  }
  settings.levelOfControl = 'controllable_by_this_extension';
  assert.equal((await readProxy(api)).selection, null);
  assert.deepEqual((await changeProxy(api, byteful)).selection, byteful);
  const { rules } = settings.value;
  for (const host of ['<local>', 'localhost', '127.0.0.0/8', '10.0.0.0/8', '192.168.0.0/16', 'fc00::/7']) {
    assert.ok(rules.bypassList.includes(host));
  }
  assert.deepEqual(rules.proxyForHttp, rules.proxyForHttps);
  assert.deepEqual((await changeProxy(api, swiftproxy)).selection, swiftproxy);
  assert.equal((await changeProxy(api, null)).selection, null);
});

function firefox(stored) {
  const api = {
    runtime: { id: 'test', getURL: path => 'moz-extension://test/' + path },
    storage: { local: {
      async get() { return { browserProxy: stored }; },
      async set(values) { stored = values.browserProxy; },
      async remove(key) { assert.equal(key, 'browserProxy'); stored = undefined; },
    } },
    permissions: {
      async contains(permissions) { assert.deepEqual(permissions, PROXY_PERMISSIONS); return true; },
      onRemoved: { addListener(listener) { api.revoke = listener; } },
    },
    proxy: { onRequest: {
      addListener(listener) { assert.ok(!api.route); api.route = listener; },
      removeListener() { api.route = null; },
    } },
  };
  const handle = createBrowserProxy(api);
  const settings = { id: 'test', url: api.runtime.getURL('src/ui/settings.html#proxy') };
  return Object.assign(api, {
    saved: () => stored,
    read: () => handle({}, settings),
    set: (selection, sender = settings) => handle({ selection }, sender),
  });
}

test('Firefox restores only a valid selection, skips local and private requests and releases routing', async () => {
  const api = firefox(byteful);
  assert.deepEqual((await api.read()).selection, byteful);
  const url = 'https://example.org/';
  assert.deepEqual(api.route({ url }), [{ type: 'https', host: 'residential.byteful.com', port: 8765 }, null]);
  assert.equal(api.route({ url, incognito: true }), undefined);
  for (const host of ['localhost', 'ollama.local', 'printer', '127.0.0.1', '10.1.2.3', '[::1]', '[fd00::1]']) {
    assert.equal(api.route({ url: 'http://' + host + '/' }), undefined);
  }
  assert.equal((await api.set(byteful, { id: 'test', url })).ok, false);
  assert.equal((await api.set({ id: 'custom', port: 8000 })).ok, false);
  assert.deepEqual(api.saved(), byteful);
  await api.set({ ...swiftproxy, host: 'other.example', password: 'ignored' });
  assert.deepEqual(api.saved(), swiftproxy);
  assert.deepEqual(api.route({ url }), [{ type: 'http', host: 'us.swiftproxy.net', port: 7878 }, null]);
  await api.set(null);
  assert.equal(api.saved(), undefined);
  assert.equal(api.route, null);

  const invalid = firefox({ ...swiftproxy, port: 0 });
  assert.equal((await invalid.read()).selection, null);
  assert.ok(!invalid.route);
});

test('Firefox does not change routes on failed saves or restore a revoked permission during an edit', async () => {
  const api = firefox(byteful);
  await api.read();
  api.storage.local.set = async () => { throw Error('write failed'); };
  await assert.rejects(api.set(swiftproxy), /write failed/);
  assert.deepEqual((await api.read()).selection, byteful);
  const check = Promise.withResolvers();
  const started = Promise.withResolvers();
  api.permissions.contains = () => { started.resolve(); return check.promise; };
  const pending = api.set(swiftproxy);
  await started.promise;
  api.revoke({ data_collection: ['browsingActivity'] });
  assert.equal(api.route, null);
  check.resolve(true);
  assert.equal((await pending).ok, false);
  assert.equal((await api.read()).selection, null);
  assert.equal(api.saved(), undefined);
});
