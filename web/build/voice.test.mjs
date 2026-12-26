import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import middleware, { config } from '../middleware.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const locales = JSON.parse(read('./languages.json'));
const sitemap = read('../sitemap.xml');

test('both voice URLs work before the homepage fallback and only external visits redirect', () => {
  const { rewrites } = JSON.parse(read('../vercel.json'));
  for (const path of ['/voice', '/voice/']) {
    const index = rewrites.findIndex(rule => rule.source === path);
    assert.ok(index >= 0 && index < rewrites.findIndex(rule => rule.source === '/(.*)'));
    assert.equal(rewrites[index].destination, '/voice/index.html');
  }
  assert.ok(config.matcher.includes('/voice'));
  const headers = { 'sec-fetch-dest': 'document', 'sec-fetch-site': 'cross-site', 'x-vercel-ip-country': 'TR' };
  const url = 'https://webbrain.one/voice?demo=1';
  assert.equal(middleware(new Request(url, { headers })).headers.get('Location'), 'https://webbrain.one/voice/tr/?demo=1');
  assert.equal(middleware(new Request(url)), undefined);
});

test('each locale has complete voice copy, discovery links and two captioned demos', () => {
  const keys = Object.keys(JSON.parse(read('./locales/voice/en.json'))).sort();
  for (const { code, isDefault } of locales) {
    const local = isDefault ? '' : code + '/';
    const path = '/voice/' + local;
    const url = 'https://webbrain.one' + path;
    const copy = JSON.parse(read(`./locales/voice/${code}.json`));
    assert.deepEqual(Object.keys(copy).sort(), keys, code);
    for (const [key, value] of Object.entries(copy)) assert.ok(value.trim(), code + ' ' + key);
    const html = read('..' + path + 'index.html');
    assert.ok(read('../' + local + 'index.html').includes(`href="${path}"`), code);
    assert.ok(read('../desktop/' + local + 'index.html').includes(`href="${path}#companion"`), code);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), code);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), code);
    assert.doesNotMatch(html, /\{\{|<video[^>]*autoplay/);
    assert.equal(html.match(/<video /g)?.length, 2);
    const windows = html.match(/<details id="windows">([\s\S]*?)<\/details>/)?.[1];
    assert.ok(windows && windows.includes('Whisper'), code);
    assert.match(windows, /Ctrl.*Alt.*Space/, code);
    assert.ok(windows.includes('Esc'), code);
    for (const name of ['chrome', 'companion']) {
      assert.ok(html.includes(`aria-controls="${name}-video"`));
      assert.ok(html.includes(`<video id="${name}-video"`));
      for (const ext of ['mp4', 'vtt', 'jpg']) {
        const file = `/assets/voice/${name}.${ext}`;
        assert.ok(html.includes(file), code + ' ' + file);
        assert.ok(statSync(new URL('..' + file, import.meta.url)).size > 0);
      }
    }
  }
});
