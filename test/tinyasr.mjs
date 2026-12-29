import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { models } from '../src/chrome/src/tinyasr/models.js';
import { readModel } from '../src/chrome/src/tinyasr/assets.js';
import { clearTinyModels, supportedLanguages, transcribeTiny } from '../src/chrome/src/tinyasr/client.js';

const file = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('TinyASR packages identical trusted code and 75 language routes', async () => {
  for (const name of ['models.js', 'client.js', 'assets.js', 'worker.js', 'recognizer.js', 'runtime.wasm']) {
    assert.deepEqual(file('src/firefox/src/tinyasr/' + name), file('src/chrome/src/tinyasr/' + name));
  }
  const wasm = file('src/chrome/src/tinyasr/runtime.wasm');
  const root = 'apps/webbrain-systray/internal/tinyasr/';
  assert.deepEqual(wasm, file(root + 'runtime.wasm'));
  assert.deepEqual(models, JSON.parse(file(root + 'models.json')));
  const { instance, module } = await WebAssembly.instantiate(wasm, { env: { now: () => performance.now() } });
  assert.equal(instance.exports.tinyasr_version(), 10);
  assert.deepEqual(WebAssembly.Module.imports(module), [{ module: 'env', name: 'now', kind: 'function' }]);
  assert.equal(supportedLanguages.length, 75);
  assert.equal(models.languages.tr[0], 'tr-az.tzf');
  assert.equal(models.languages.en[0], 'en-ru-uk.tzf');
  assert.equal(models.languages.zh[1], 'zh-Hans');
  assert.equal(models.languages.ckb[1], 'ku-Sorani');
  for (const [pack] of Object.values(models.languages)) {
    assert.match(pack, /^[a-z-]+\.tzf$/);
    assert.match(models.files[pack].sha256, /^[a-f0-9]{64}$/);
  }
});

test('only verified model bytes enter the cache, corrupt data recovers and offline reuse never fetches', async t => {
  const bytes = new TextEncoder().encode('test data');
  const packed = gzipSync(bytes);
  const name = 'fixture.tzf';
  models.files[name] = { bytes: packed.length, sha256: sha(packed), size: bytes.length };
  const oldCache = globalThis.caches;
  const oldFetch = globalThis.fetch;
  t.after(() => {
    delete models.files[name];
    globalThis.fetch = oldFetch;
    if (oldCache) globalThis.caches = oldCache;
    else delete globalThis.caches;
  });
  const db = new Map();
  globalThis.caches = { open: async () => ({
    match: async key => db.get(key)?.clone(), put: async (key, val) => db.set(key, val),
    delete: async key => db.delete(key),
  }) };
  let count = 0, body = packed;
  globalThis.fetch = async (url, options) => {
    count++;
    assert.equal(url, 'https://raw.githubusercontent.com/dkaraush/tinyasr/' + models.revision + '/models/fixture.tzf.gz');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.body, undefined);
    return new Response(body);
  };
  const load = () => readModel(name, 'test', () => {});
  await assert.rejects(readModel('../unknown', 'test'), /tinyasr-language/);
  assert.equal(count, 0);
  assert.deepEqual(await load(), bytes);
  assert.deepEqual(await load(), bytes);
  assert.equal(count, 1);
  db.set([...db.keys()][0], new Response(new Uint8Array(packed.length)));
  assert.deepEqual(await load(), bytes);
  assert.equal(count, 2);
  db.clear();
  for (const length of [packed.length, packed.length + 1, packed.length - 1]) {
    body = new Uint8Array(length);
    await assert.rejects(load(), /tinyasr-download/);
    assert.equal(db.size, 0);
  }
});

test('recognition abort disposes the worker and a retry starts with fresh state', async t => {
  const orig = globalThis.Worker;
  const oldCache = globalThis.caches;
  t.after(() => {
    if (orig) globalThis.Worker = orig;
    else delete globalThis.Worker;
    if (oldCache) globalThis.caches = oldCache;
    else delete globalThis.caches;
  });
  const created = [];
  globalThis.Worker = class {
    constructor(url) {
      assert.ok(url.href.endsWith('/tinyasr/worker.js'));
      created.push(this);
    }
    terminate() { this.terminated = true; }
    postMessage(data) { this.data = data; }
  };
  let removed;
  globalThis.caches = { delete: async name => { removed = name; } };
  const pcm = new Float32Array(3200);
  await assert.rejects(transcribeTiny(pcm, 'unknown'), /tinyasr-language/);
  await assert.rejects(transcribeTiny(new Float32Array(1)), /tinyasr-silence/);
  assert.equal(created.length, 0);
  const ctrl = new AbortController();
  const first = transcribeTiny(pcm, 'auto', ctrl.signal);
  ctrl.abort();
  await assert.rejects(first, { name: 'AbortError' });
  assert.equal(created[0].terminated, true);
  const next = transcribeTiny(pcm, 'tr');
  assert.equal(created[1].data.language, 'tr');
  created[1].onmessage({ data: { text: 'Merhaba' } });
  assert.equal(await next, 'Merhaba');
  await clearTinyModels();
  assert.equal(created[1].terminated, true);
  assert.equal(removed, created[1].data.cacheName);
});
