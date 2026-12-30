import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { proxyCredentials } from '../src/chrome/src/network/proxy-providers.js';

const byteful = { id: 'byteful', port: 8765, username: 'fixture', password: 'test-only', country: 'US' };
const challenge = {
  isProxy: true, requestId: '1', tabId: 1, url: 'https://example.org/',
  challenger: { host: 'residential.byteful.com', port: 8765 },
};

test('both extensions share the proxy authentication implementation', () => {
  const source = build => readFileSync(`src/${build}/src/network/proxy-auth.js`, 'utf8');
  assert.equal(source('chrome'), source('firefox'));
});

for (const build of ['chrome', 'firefox']) {
  const firefox = build === 'firefox';
  const { createProxyAuth } = await import(`../src/${build}/src/network/proxy-auth.js`);
  function fixture(getSelection = async () => byteful) {
    let listener;
    const api = {
      runtime: { id: 'webbrain' },
      storage: { session: { async set() {}, async remove() {} } },
      tabs: { async get(id) { return { incognito: id === 2 }; } },
      extension: { isAllowedIncognitoAccess: async () => true },
      webRequest: { onAuthRequired: {
        addListener(fn, filter, options) {
          assert.ok(!listener, 'no duplicate listener');
          assert.deepEqual(filter.urls, ['<all_urls>']);
          assert.deepEqual(options, [firefox ? 'blocking' : 'asyncBlocking']);
          listener = fn;
        },
        removeListener(fn) { assert.equal(fn, listener); listener = null; },
      } },
    };
    const auth = createProxyAuth(api, { firefox, getSelection });
    auth.enable();
    function request(extra = {}) {
      if (firefox) return listener({ ...challenge, incognito: false, ...extra });
      return new Promise(resolve => {
        assert.equal(listener({ ...challenge, ...extra }, resolve), undefined);
      });
    }
    return { api, auth, request };
  }

  test(`${build}: only the selected proxy may receive credentials, once per request`, async () => {
    let selection = byteful;
    const { request, auth } = fixture(async details => details.url === challenge.url ? selection : null);
    auth.enable();
    for (const extra of [
      { isProxy: false }, { isProxy: undefined }, { incognito: true }, { requestId: '' },
      { url: 'https://outside.example.org/' }, { challenger: null },
      { challenger: { ...challenge.challenger, host: 'residential.byteful.com.example.org' } },
      { challenger: { ...challenge.challenger, port: 8766 } },
      { proxyInfo: { ...challenge.challenger, type: 'http' } },
    ]) assert.deepEqual(await request(extra), {});
    selection = { id: 'byteful', port: 8765 };
    assert.deepEqual(await request(), {}, 'leave browser sign-in alone');
    selection = byteful;
    const expected = proxyCredentials(selection);
    assert.ok(expected?.username && expected.password);
    assert.deepEqual(await request(), { authCredentials: expected });
    assert.deepEqual(await request(), { cancel: true });
    assert.deepEqual(await request({ isProxy: false }), {}, 'never cancel an origin challenge');
    selection = { ...byteful, id: 'swiftproxy', port: 7878, country: '' };
    assert.deepEqual(await request({ requestId: '2' }), {}, 'old gateway after switching');
    assert.deepEqual(await request({ requestId: '2', challenger: { host: 'us.swiftproxy.net', port: 7878 } }),
      { authCredentials: { username: 'fixture', password: 'test-only' } });
  });

  test(`${build}: no stale auth response after permission loss or a failed lookup`, async () => {
    const pending = Promise.withResolvers();
    const started = Promise.withResolvers();
    const { auth, request } = fixture(() => { started.resolve(); return pending.promise; });
    const result = request();
    await started.promise;
    auth.disable();
    auth.disable();
    auth.enable();
    pending.resolve(byteful);
    assert.deepEqual(await result, {});
    assert.deepEqual(await fixture(async () => { throw Error('unavailable'); }).request(), {});
  });

  if (!firefox) test('Chrome checks tab privacy and distinguishes its own background requests', async () => {
    const { api, request } = fixture();
    assert.deepEqual(await request({ tabId: 2 }), {});
    assert.deepEqual(await request({ tabId: -1, initiator: 'https://example.org' }), {});
    const own = { tabId: -1, initiator: 'chrome-extension://webbrain' };
    api.extension.inIncognitoContext = true;
    assert.deepEqual(await request(own), {});
    api.extension.inIncognitoContext = false;
    assert.deepEqual(await request(own), { authCredentials: proxyCredentials(byteful) });
  });
}
