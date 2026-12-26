import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import * as CatalogCh from '../src/chrome/src/providers/provider-catalog.js';
import * as CatalogFx from '../src/firefox/src/providers/provider-catalog.js';
import { ProviderManager as ProviderManagerCh } from '../src/chrome/src/providers/manager.js';
import { ProviderManager as ProviderManagerFx } from '../src/firefox/src/providers/manager.js';
import { isResponsesModel as isResponsesModelCh, listXinduModels as listXinduModelsCh } from '../src/chrome/src/providers/xindu.js';
import { isResponsesModel as isResponsesModelFx, listXinduModels as listXinduModelsFx } from '../src/firefox/src/providers/xindu.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function setupExtensionGlobals() {
  const storage = {};
  const api = {
    runtime: {
      getURL: (p = '') => `chrome-extension://test-ext/${String(p).replace(/^\/+/, '')}`,
      sendMessage: async () => ({}),
    },
    storage: {
      local: {
        get: async (keys) => {
          if (!keys) return { ...storage };
          if (typeof keys === 'string') return { [keys]: storage[keys] };
          if (Array.isArray(keys)) {
            return Object.fromEntries(keys.filter(k => k in storage).map(k => [k, storage[k]]));
          }
          return { ...keys, ...Object.fromEntries(Object.keys(keys).filter(k => k in storage).map(k => [k, storage[k]])) };
        },
        set: async (items) => {
          Object.assign(storage, items);
        },
        remove: async (keys) => {
          for (const k of [].concat(keys)) delete storage[k];
        },
      },
    },
  };
  globalThis.chrome = api;
  globalThis.browser = api;
}

test('Chrome and Firefox provider catalogs and icons are mirrored with key-scoped capabilities', () => {
  assert.ok(CatalogCh.ADDITIONAL_PROVIDER_IDS.length >= 128);
  assert.ok(CatalogCh.ADDITIONAL_PROVIDER_IDS.includes('xindu'));
  assert.deepEqual(CatalogFx.ADDITIONAL_PROVIDER_IDS, CatalogCh.ADDITIONAL_PROVIDER_IDS);
  assert.deepEqual(CatalogFx.ADDITIONAL_PROVIDER_DEFAULTS, CatalogCh.ADDITIONAL_PROVIDER_DEFAULTS);

  const xindu = CatalogCh.ADDITIONAL_PROVIDER_DEFAULTS.xindu;
  assert.equal(xindu.baseUrl, 'https://xindu.xyz/v1');
  assert.equal(xindu.apiFormat, 'responses');
  assert.equal(xindu.enabled, false);
  assert.equal(xindu.model, '');
  assert.equal(xindu.requiresApiKey, true);
  assert.equal(xindu.requiresModel, true);
  assert.equal(xindu.keyScopedModels, true);
  assert.equal(xindu.strictBaseUrlProbe, true);
  assert.equal(xindu.requiresExplicitModelLoad, true);

  for (const prefix of ['src/chrome', 'src/firefox']) {
    const icon = fs.readFileSync(path.join(ROOT, prefix, 'icons/providers/xindu.png'));
    assert.deepEqual([...icon.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    const managerSrc = fs.readFileSync(path.join(ROOT, prefix, 'src/providers/manager.js'), 'utf8');
    const settingsSrc = fs.readFileSync(path.join(ROOT, prefix, 'src/ui/settings.js'), 'utf8');
    assert.doesNotMatch(managerSrc, /xindu/i, `${prefix}: manager.js must not hardcode xindu`);
    assert.doesNotMatch(settingsSrc, /xindu/i, `${prefix}: settings.js must not hardcode xindu`);
  }
});

test('isResponsesModel handles empty supported_endpoint_types, case-insensitive types, o-series, codex, and media exclusions', () => {
  for (const isResponsesModel of [isResponsesModelCh, isResponsesModelFx]) {
    assert.equal(isResponsesModel({ supported_endpoint_types: [] }, 'gpt-6.1-sol'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: [] }, 'o4-mini'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: [] }, 'codex-mini'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: [] }, 'openai/gpt-5-codex'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: ['OpenAI-Response'] }, 'my-group/custom-alias'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: ['RESPONSES'] }, 'vendor/text-model'), true);
    assert.equal(isResponsesModel({ supported_endpoint_types: ['openai'] }, 'gpt-6.1-sol'), false);
    assert.equal(isResponsesModel({}, 'o1'), true);
    assert.equal(isResponsesModel({}, 'o3-mini'), true);
    assert.equal(isResponsesModel({}, 'gpt-image-1'), false);
    assert.equal(isResponsesModel({ supported_endpoint_types: ['openai-response'] }, 'gpt-image-2'), false);
    assert.equal(isResponsesModel({}, 'gpt-4o-realtime-preview'), false);
    assert.equal(isResponsesModel({}, 'text-embedding-3-small'), false);
    assert.equal(isResponsesModel({}, 'gpt-5<invalid>'), false);
  }
});

test('ProviderManager aborts stale in-flight fetches, guards cross-origin baseUrl edits, and sanitizes errors in Chrome & Firefox', async () => {
  const origFetch = globalThis.fetch;
  try {
    for (const [label, PM, listFn] of [
      ['chrome', ProviderManagerCh, listXinduModelsCh],
      ['firefox', ProviderManagerFx, listXinduModelsFx],
    ]) {
      setupExtensionGlobals();
      const pm = new PM();
      await pm.load();

      // Auto-detect skips hosted key-scoped catalog
      let calls = 0;
      globalThis.fetch = async () => {
        calls++;
        return Response.json({ data: [{ id: 'gpt-6.1-sol' }] });
      };
      await pm.updateProvider('xindu', { apiKey: 'key-a' });
      assert.deepEqual(await pm.listProviderModels('xindu', { detectServerIdentity: true }), { ok: true, models: [] });
      assert.equal(calls, 0, `${label}: detectServerIdentity must not hit hosted catalog`);

      // AbortController cancels stale request when another load or key switch fires
      const signals = [];
      const resolvers = [];
      globalThis.fetch = (_url, opts) => {
        signals.push(opts.signal);
        return new Promise((resolve) => {
          resolvers.push(resolve);
        });
      };
      const req1 = pm.listProviderModels('xindu');
      await pm.updateProvider('xindu', { apiKey: 'key-b' });
      assert.equal(signals[0].aborted, true, `${label}: key rotation must abort in-flight signal`);
      resolvers[0](Response.json({ data: [{ id: 'gpt-6.1-sol' }] }));
      const res1 = await req1;
      assert.equal(res1.ok, false);

      // Cross-origin baseUrl edit clears apiKey; same-origin edit preserves it
      await pm.updateProvider('xindu', { baseUrl: 'https://xindu.xyz/v1/' });
      assert.equal(pm.getAll().xindu.apiKey, 'key-b');
      await pm.updateProvider('xindu', { baseUrl: 'https://other.example/v1' });
      assert.equal(pm.getAll().xindu.apiKey, '', `${label}: cross-origin baseUrl must clear apiKey`);

      // Error redaction on 502 HTML & 401 echoing sensitive token
      globalThis.fetch = async () => new Response('<html>502 SENSITIVE-TOKEN</html>', { status: 502 });
      const err502 = await listFn({ apiKey: 'secret-key', baseUrl: 'https://xindu.xyz/v1' });
      assert.equal(err502.ok, false);
      assert.doesNotMatch(err502.error, /SENSITIVE-TOKEN|secret-key|<html/i);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});
