'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { exceptionOrigin, ProfilePrivacy } = require('../app/privacy');

const shop = 'https://store.example.co.uk';
const widget = 'https://embed.other.co.uk';
const persistent = () => ({ isPersistent: () => true });
const privateSession = () => ({ isPersistent: () => false });

function setup(level, exceptions, session = persistent()) {
  const data = { privacyLevel: level, privacyExceptions: exceptions };
  const settings = Object.assign(new EventEmitter(), {
    get: key => data[key],
    set(key, value) { data[key] = value; this.emit('changed', key, value); },
    flush() {},
  });
  const policy = new ProfilePrivacy(settings, session);
  return { session, data, policy };
}

const request = (url = widget, top = shop) => ({
  url, resourceType: 'subFrame', initiatorOrigin: top, frame: { top: { url: top + '/cart' } },
});
const headers = () => ({ Cookie: 'session=test', Referer: shop + '/cart?private=1',
  'SEC-CH-UA-Arch': '"arm"', 'sec-ch-ua-platform': '"macOS"', 'Sec-CH-UA-Mobile': '?0', Origin: shop });

test('privacy defaults, exact exceptions and malformed settings fail safely', () => {
  for (const invalid of [undefined, null, 'STRICT', [], {}, 'toString', false]) {
    const { policy } = setup(invalid, false);
    assert.equal(policy.level, 'standard');
    assert.equal(policy.saved.size, 0);
  }
  assert.equal(exceptionOrigin(' HTTPS://BÜCHER.de:443/ '), 'https://xn--bcher-kva.de');
  assert.equal(exceptionOrigin('http://[::1]:8080/'), 'http://[::1]:8080');
  for (const url of ['*.com', 'https://*.test', 'https://user:pw@site.test', 'https://@site.test',
    'https://a.test/#', 'https://a.test?', 'https://a.test/../', 'https://a.test\\bad',
    'https://a.test\n.site', 'https://a.test/%2f', 'file:///tmp', 'murshid://settings', null]) {
    assert.equal(exceptionOrigin(url), null, url);
  }
  const { policy, session } = setup('strict', [shop, shop + '/', 'bad']);
  assert.deepEqual(policy.snapshot(session).saved, [shop]);
  for (const other of ['http://store.example.co.uk', shop + ':8443', shop + '.evil.test', 'https://example.co.uk']) {
    assert.equal(policy.effective(session, other), 'strict');
  }
});

test('temporary, private and profile state never cross over, including in nonpersistent mode', () => {
  const { policy, session, data } = setup('enhanced', [shop]);
  const other = setup('strict');
  const inc = privateSession();
  assert.equal(policy.effective(inc, shop), 'enhanced');
  assert.equal(policy.change(inc, 'saved', widget), null);
  assert.equal(policy.change(inc, 'level', 'standard'), null);
  assert.equal(policy.change(session, 'level', 'bad'), null);
  assert.equal(policy.change(session, 'saved', 'bad'), null);
  policy.change(inc, 'temporary', widget);
  assert.equal(policy.effective(inc, widget), 'standard');
  assert.equal(policy.effective(privateSession(), widget), 'enhanced');
  assert.equal(policy.effective(session, widget), 'enhanced');
  assert.equal(other.policy.effective(other.session, shop), 'strict');
  assert.deepEqual(data.privacyExceptions, [shop]);
  policy.forgetSession(inc);
  assert.equal(policy.effective(inc, widget), 'enhanced');
  policy.change(session, 'temporary', shop);
  assert.deepEqual(data.privacyExceptions, []);
  policy.change(session, 'saved', shop);
  assert.deepEqual(policy.snapshot(session).temporary, []);
  policy.change(session, 'remove', shop);
  assert.equal(policy.effective(session, shop), 'enhanced');
  const ephemeral = setup('strict', [shop], privateSession());
  assert.equal(ephemeral.policy.change(ephemeral.session, 'saved', widget), null);
  assert.deepEqual(ephemeral.policy.snapshot(ephemeral.session).saved, []);
});

test('Standard preserves headers, Enhanced limits third parties, Strict limits first-party high hints too', () => {
  for (const level of ['standard', 'enhanced', 'strict']) {
    const { policy, session } = setup(level);
    const h = headers();
    policy.requestHeaders(session, request(), h);
    assert.equal(h.Cookie, level === 'standard' ? headers().Cookie : undefined);
    assert.equal(h.Referer, { standard: headers().Referer, enhanced: shop + '/', strict: undefined }[level]);
    assert.equal(h['SEC-CH-UA-Arch'], level === 'standard' ? '"arm"' : undefined);
    assert.equal(h.Origin, shop);
    assert.equal(h['sec-ch-ua-platform'], '"macOS"');
    assert.equal(h['Sec-CH-UA-Mobile'], '?0');
    const same = headers();
    policy.requestHeaders(session, request(shop), same);
    assert.equal(same.Cookie, headers().Cookie);
    assert.equal(same.Referer, headers().Referer);
    assert.equal(same['SEC-CH-UA-Arch'], level === 'strict' ? undefined : '"arm"');
    const responseHeaders = { 'sET-CooKie': ['x=1', 'y=2'], 'Content-Security-Policy': ["default-src 'none'"] };
    const filtered = policy.responseHeaders(session, request(), responseHeaders);
    assert.equal('sET-CooKie' in filtered, level === 'standard');
    assert.deepEqual(filtered['Content-Security-Policy'], responseHeaders['Content-Security-Policy']);
    assert.equal(responseHeaders['sET-CooKie'].length, 2);
  }
});

test('schemeful sites include private suffixes, keep ports same-site and preserve navigations and internal requests', () => {
  const { policy, session } = setup('enhanced');
  for (const [target, top, expected] of [
    [shop + ':444', shop, true], ['https://pay.example.co.uk', shop, true], ['http://pay.example.co.uk', shop, false],
    ['https://a.github.io', 'https://b.github.io', false], ['https://127.0.0.2', 'https://127.0.0.1', false],
    ['https://127.0.0.1:3000', 'https://127.0.0.1', true], [widget, shop, false],
  ]) {
    const h = headers();
    policy.requestHeaders(session, request(target, top), h);
    assert.equal(Boolean(h.Cookie), expected, target);
  }
  for (const details of [{ ...request(), frame: null }, { ...request(), initiatorOrigin: 'chrome-extension://abc' },
    { ...request(), resourceType: 'mainFrame' }, request(widget, 'murshid://settings')]) {
    const h = { cookie: 'yes' };
    policy.requestHeaders(session, details, h);
    assert.deepEqual(h, { cookie: 'yes' });
  }
  const main = { ...request(), resourceType: 'mainFrame' };
  policy.change(session, 'saved', widget);
  const h = headers();
  policy.requestHeaders(session, main, h);
  assert.equal(h.Referer, shop + '/', 'destination exception cannot expose source path');
  assert.equal(policy.extraBlocking(session, request()), true);
  policy.change(session, 'temporary', shop);
  assert.equal(policy.extraBlocking(session, request()), false);
  const relaxed = headers();
  policy.requestHeaders(session, request(), relaxed);
  assert.deepEqual(relaxed, headers());
});

test('permission policy checks the owning site and leaves media approvals to the existing handler', () => {
  const { policy, session } = setup('enhanced');
  const wc = { getURL: () => shop };
  assert.ok(policy.denies(session, wc, 'storage-access', widget));
  assert.ok(!policy.denies(session, wc, 'geolocation', shop));
  policy.change(session, 'level', 'strict');
  for (const kind of ['notifications', 'geolocation', 'window-management', 'midiSysex', 'usb', 'idle-detection']) {
    assert.ok(policy.denies(session, wc, kind, widget));
    assert.ok(policy.denies(session, null, kind, widget));
  }
  assert.ok(!policy.denies(session, wc, 'media', widget));
  policy.change(session, 'saved', widget);
  assert.ok(policy.denies(session, wc, 'notifications', widget));
  policy.change(session, 'saved', shop);
  assert.ok(!policy.denies(session, wc, 'notifications', widget));
});

test('WebRTC tracks live contents, resets without restart and tolerates missing native support', () => {
  const { policy, session } = setup('strict');
  let value = 'default';
  const wc = Object.assign(new EventEmitter(), { isDestroyed: () => false,
    getWebRTCIPHandlingPolicy: () => value, setWebRTCIPHandlingPolicy: v => { value = v; } });
  policy.attach(wc);
  assert.equal(value, 'disable_non_proxied_udp');
  policy.change(session, 'saved', shop);
  assert.equal(value, 'disable_non_proxied_udp');
  policy.change(session, 'level', 'enhanced');
  assert.equal(value, 'default_public_interface_only');
  policy.change(session, 'level', 'standard');
  assert.equal(value, 'default');
  wc.emit('destroyed');
  policy.change(session, 'level', 'strict');
  assert.equal(value, 'default');
  policy.attach(Object.assign(new EventEmitter(), { isDestroyed: () => false }));
  assert.equal(policy.snapshot(session).rtcAvailable, false);
});
