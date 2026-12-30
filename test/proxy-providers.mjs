import assert from 'node:assert/strict';
import test from 'node:test';
import {
  matchesProxyDomains, normalizeProxySelection, proxyCredentials, PROXY_COUNTRIES,
} from '../src/chrome/src/network/proxy-providers.js';

const byteful = { id: 'byteful', port: 8765 };
const swift = { id: 'swiftproxy', port: 7878 };
const credentials = { username: 'proxy-user', password: ' p:a$$@word ' };

test('saved provider and port alone preserve browser sign-in and existing scope', () => {
  const selection = normalizeProxySelection({ ...byteful, host: 'example.net', scheme: 'http', extra: 1 });
  assert.deepEqual(selection, { ...byteful, username: '', password: '', country: '', domains: [], taskOnly: false });
  assert.equal(proxyCredentials(selection), null);
  assert.equal(matchesProxyDomains('example.org', selection.domains), true);
  assert.deepEqual(normalizeProxySelection(selection), selection);
});

test('the selected country is encoded once in provider-specific credentials', () => {
  assert.equal(new Set(PROXY_COUNTRIES).size, 249);
  for (const code of ['US', 'DE', 'TR', 'GB', 'FR']) assert.ok(PROXY_COUNTRIES.includes(code));
  for (const [provider, username, previous, session] of [
    [byteful, 'proxy-user_c_gb', 'proxy-user_c_tr', '_s_abc12'],
    [swift, 'proxy-user_custom_zone_GB', 'proxy-user_custom_zone_global', '_sid_11223344'],
  ]) {
    const selection = normalizeProxySelection({ ...provider, ...credentials, country: 'gb', taskOnly: true });
    assert.deepEqual(selection, { ...provider, ...credentials, country: 'GB', domains: [], taskOnly: true });
    assert.deepEqual(proxyCredentials(selection), { ...credentials, username });
    const existing = { ...selection, username: previous + session };
    assert.deepEqual(proxyCredentials(existing), { ...credentials, username: username + session });
    assert.equal(proxyCredentials({ ...existing, country: '' }).username, previous + session);
    assert.equal(selection.username, credentials.username);
  }
});

test('bad credentials, country or task scope invalidate the entire selection', () => {
  for (const bad of [
    { id: 'other' }, { port: '8765' }, { taskOnly: 'false' }, { taskOnly: 1 },
    { username: 'user' }, { password: 'pass' }, { country: 'GB' },
    { ...credentials, username: 'a:b' }, { ...credentials, username: '  ' },
    { ...credentials, username: 'x'.repeat(1025) }, { ...credentials, password: 'x'.repeat(1025) },
    { ...credentials, password: 'p\nword' }, { ...credentials, password: 123 },
    ...['ZZ', 'USA', 'US_s_session', 'ß', 42, null].map(country => ({ ...credentials, country })),
  ]) {
    assert.equal(normalizeProxySelection({ ...byteful, ...bad }), null);
    assert.equal(proxyCredentials({ ...byteful, ...bad }), null);
  }
});

test('domain limits apply to form text, saved arrays and ASCII-encoded hostnames', () => {
  const domains = Array.from({ length: 100 }, (_, i) => i + '.example.org');
  assert.deepEqual(normalizeProxySelection({ ...swift, domains }).domains, domains);
  assert.equal(normalizeProxySelection({ ...swift, domains: [...domains, 'example.net'] }), null);
  assert.equal(normalizeProxySelection({ ...swift, domains: domains.join(' ') + ' example.net' }), null);
  assert.equal(normalizeProxySelection({ ...swift, domains: ' '.repeat(8192) + 'example.net' }), null);
  const long = domains.map(name => 'é.'.repeat(10) + name);
  assert.equal(normalizeProxySelection({ ...swift, domains: long }), null);
});

test('site selection normalizes international domains and matches only DNS label boundaries', () => {
  const { domains } = normalizeProxySelection({ ...swift, domains: 'Shop.EXAMPLE.org., bücher.de\nshop.example.org tenant.github.io' });
  assert.deepEqual(domains, ['shop.example.org', 'xn--bcher-kva.de', 'tenant.github.io']);
  assert.deepEqual(normalizeProxySelection({ ...swift, domains }).domains, domains);
  for (const host of ['shop.example.org', 'A.B.SHOP.EXAMPLE.ORG.', 'www.xn--bcher-kva.de', 'tenant.github.io']) {
    assert.equal(matchesProxyDomains(host, domains), true, host);
  }
  for (const host of ['example.org', 'othershop.example.org', 'shop.example.org.attacker.net', 'other.github.io']) {
    assert.equal(matchesProxyDomains(host, domains), false, host);
  }
});

test('invalid site lists never expand to an unrestricted proxy', () => {
  for (const domains of [
    ' , , ', [''], null, 1, [null], ['example.org', '*.example.net'], 'example.org, co.uk',
    'com', 'github.io', 'localhost', 'foo.localhost', 'app.local', 'app.internal', 'app.home.arpa',
    '127.1', '8.8.8.8', '0x7f000001', '[::1]', 'https://example.org', 'example.net:80', 'a@example.org',
    '.example.org', 'example..org', '-bad.org', 'example.org/path', 'a'.repeat(64) + '.org',
  ]) assert.equal(normalizeProxySelection({ ...byteful, domains }), null, String(domains));
});
