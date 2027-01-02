import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectSites, decodeSites, encodeSites, siteFlow, MAX_BYTES } from '../src/chrome/src/ui/murshid-sites.js';
import { copy } from '../src/chrome/src/ui/locales/murshid-copy.mjs';

const sample = 'https://accounts.example.org';
const list = sites => JSON.stringify({ format: 'webbrain-sites/1', sites });

test('a site selection never includes private tabs, credentials, deep links or tab metadata', () => {
  const tabs = [
    { id: 1, url: sample + '/messages/secret?invite=secret#secret', title: 'secret' },
    { id: 2, url: sample + '/different' },
    { id: 3, url: 'https://private.example/', incognito: true },
    { id: 4, url: 'https://name:secret@user.example/' },
    { id: 5, url: 'https://b.example.org:8920/web/index.html#!/home', title: 'Jellyfin' },
    { id: 6, url: 'https://a.example.org/web/index.html?ignored', title: 'Other app' },
    { id: 7, url: 'file:///Users/test/secret' }, {},
  ];
  const data = encodeSites(collectSites(tabs));
  assert.equal(data, list([sample + '/', 'https://b.example.org:8920/web/', 'https://a.example.org/']));
  const selected = decodeSites(data);
  assert.equal(selected.length, 3);
  assert.equal(siteFlow(selected[0]).approval, undefined);
  assert.equal(siteFlow(selected[1]).approval, 'https://b.example.org:8920/web/#/quickconnect');
  assert.equal(siteFlow(selected[2]).approval, undefined);
});

test('passive site files have no authority to specify sign-in actions, pass codes or redirect targets', () => {
  for (const value of [
    'javascript:alert(0)', 'http://www.example.org/', 'data:,hello', 'chrome://settings/',
    'chrome-extension://abcdef/', 'murshid://settings/', 'https://localhost/', 'https://127.0.0.1/',
    'https://0x7f000001/', 'https://intranet/', 'https://[::1]/', 'https://user@accounts.example.org/',
    sample + '/web/?code=unknown', sample + '/#invite', sample + '/logout', sample + '/%2e/',
    sample + '/oauth/callback', sample + '/web/#!/code', sample + '\n/', false, null, [], { url: sample },
  ]) assert.throws(() => decodeSites(list([sample + '/', value])));
  for (const value of ['{}', 'bad', ' '.repeat(MAX_BYTES + 1), list([]), list(Array(401).fill(sample + '/')),
    JSON.stringify({ ...JSON.parse(list([sample + '/'])), approval: sample + '/login' }),
    JSON.stringify({ format: 'other', sites: [sample + '/'] })]) assert.throws(() => decodeSites(value));
  assert.equal(decodeSites(list([sample + '/', sample + '/'])).length, 1);
});

test('device approval destinations are fixed and never come from the tab or imported list', () => {
  for (const origin of ['https://www.roblox.com.example.org', 'https://www.roblox.com:9090', sample]) {
    assert.equal(siteFlow({ origin, approval: 'https://www.roblox.com/anything' }).approval, undefined);
  }
  const [site] = collectSites([{ url: 'https://www.roblox.com/account?returnTo=untrusted' }]);
  assert.equal(siteFlow(site).approval, 'https://www.roblox.com/crossdevicelogin/ConfirmCode');
  assert.equal(siteFlow(decodeSites(encodeSites([site]))[0]).url, 'https://www.roblox.com/login');
  assert.equal(siteFlow({ origin: sample, jellyfin: true }).url, sample + '/web/');
});

test('phone sign-in opens only a fixed first-party page, with no Chrome authorization button', () => {
  for (const host of ['web.whatsapp.com', 'web.telegram.org', 'discord.com', 'store.steampowered.com']) {
    const origin = 'https://' + host;
    const flow = siteFlow({ origin });
    assert.equal(flow.help, 'phone');
    assert.equal(flow.approval, undefined);
    assert.equal(new URL(flow.url).origin, origin);
    assert.equal(siteFlow({ origin: origin + '.example' }).help, undefined);
  }
});

test('handoff copy covers every supported handoff language', () => {
  // Public handoff copy contract, independent of the separately maintained browser.
  const supported = ['en', 'tr', 'ar', 'fa', 'hi', 'az', 'he', 'el', 'ru', 'uk', 'ku', 'bg', 'ro', 'ka'];
  assert.deepEqual(Object.keys(copy).sort(), supported.sort());
  for (const [locale, dict] of Object.entries(copy)) {
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(copy.en).sort(), locale);
    for (const s of Object.values(dict)) assert.ok(s?.trim(), locale);
  }
});
