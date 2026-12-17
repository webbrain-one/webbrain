// node --experimental-strip-types --test test/site-country-routing.mjs
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import webbrain from '../web/middleware.js';
import murshid from '../apps/murshid/web/middleware.ts';

const countries = {
  ar: 'EG', az: 'AZ', bn: 'BD', de: 'DE', el: 'GR', es: 'MX', fa: 'IR', fr: 'FR',
  he: 'IL', hi: 'IN', id: 'ID', ja: 'JP', ko: 'KR', ms: 'MY', nl: 'NL', pt: 'BR',
  ru: 'RU', th: 'TH', tl: 'PH', tr: 'TR', uk: 'UA', vi: 'VN', zh: 'CN',
};

function request(path, country = 'TR', headers = {}, method = 'GET') {
  return new Request('https://example.org' + path, { method, headers: {
    'sec-fetch-site': 'cross-site', 'sec-fetch-dest': 'document',
    'x-vercel-ip-country': country, ...headers,
  } });
}

for (const [site, handle] of [['web', webbrain], ['apps/murshid/web', murshid]]) {
  const root = new URL('../' + site + '/', import.meta.url);
  test(site + ' preserves direct visits, English selection and explicit locales', () => {
    for (const relation of ['none', 'same-site', 'same-origin', '']) {
      assert.equal(handle(request('/', 'TR', { 'sec-fetch-site': relation })), undefined);
    }
    for (const path of ['/?lang=en', '/tr/', '/docs/de/', '/desktop/tr/', '/blog/', '/docs/captcha/', '/favicon.png']) {
      assert.equal(handle(request(path)), undefined);
    }
    for (const country of ['US', '', 'XX']) assert.equal(handle(request('/', country)), undefined);
    assert.equal(handle(request('/', 'TR', {}, 'POST')), undefined);
    assert.equal(handle(request('/', 'TR', { 'sec-fetch-dest': 'iframe' })), undefined);
  });

  test(site + ' redirects only to existing translations, preserving query and avoiding loops', () => {
    const locales = readdirSync(root).filter(name => /^[a-z]{2}$/.test(name));
    for (const locale of locales) assert.ok(countries[locale], locale);
    const paths = ['/'];
    if (handle === webbrain) {
      paths.push('/desktop/', '/companion/', '/docs/');
      for (const name of readdirSync(new URL('docs/', root))) {
        if (name.length > 2 && existsSync(new URL('docs/' + name + '/index.html', root))) {
          paths.push('/docs/' + name + '/');
        }
      }
      // Search-intent landing pages and video use cases redirect to their
      // localized /<slug>/<locale>/ and /use-cases/<slug>/<locale>/ editions.
      // Slugs come from the build data so the set matches the middleware's.
      for (const { slug } of JSON.parse(readFileSync(new URL('build/landing.json', root), 'utf8')).pages) {
        paths.push('/' + slug + '/');
      }
      for (const { slug } of JSON.parse(readFileSync(new URL('build/use-cases.json', root), 'utf8'))) {
        paths.push('/use-cases/' + slug + '/');
      }
    }
    for (const [locale, country] of Object.entries(countries)) {
      for (const path of paths) {
        const target = path.startsWith('/docs/') ? '/docs/' + locale + '/' + path.slice(6) : path + locale + '/';
        const file = new URL(target.slice(1) + 'index.html', root);
        for (const input of new Set([path, path.slice(0, -1) || '/'])) {
          const result = handle(request(input + '?utm_source=foo%20bar', country));
          if (!existsSync(file)) {
            assert.equal(result, undefined, target);
            continue;
          }
          assert.equal(result?.status, 307, target);
          assert.equal(result.headers.get('location'), 'https://example.org' + target + '?utm_source=foo%20bar');
          assert.match(result.headers.get('cache-control'), /no-store/);
          assert.equal(handle(request(target, country)), undefined);
        }
      }
    }
  });
}

test('Murshid reports only downloads and update checks', async t => {
  const previous = process.env.MURSHID_DOWNLOAD_EVENT_SECRET;
  process.env.MURSHID_DOWNLOAD_EVENT_SECRET = 'fixture';
  t.after(() => {
    if (previous === undefined) delete process.env.MURSHID_DOWNLOAD_EVENT_SECRET;
    else process.env.MURSHID_DOWNLOAD_EVENT_SECRET = previous;
  });
  const events = [];
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    events.push(JSON.parse(options.body).path);
    return new Response(null);
  });
  const pending = [];
  const context = { waitUntil: p => pending.push(p) };
  const paths = ['/download/installer.exe', '/updates/stable.json'];
  for (const path of paths) assert.equal(murshid(request(path), context), undefined);
  murshid(request('/'), context);
  murshid(request('/index'), context);
  await Promise.all(pending);
  assert.deepEqual(events, paths);
});
