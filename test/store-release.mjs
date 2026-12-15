import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { credentials, stores } from '../scripts/store-release.mjs';

const version = '50.10.1';
const pkg = { name: 'webbrain.zip', blob: new Blob(['package']) };
const review = { name: 'source.zip', blob: new Blob(['source']) };
const auth = {
  AMO_JWT_ISSUER: 'issuer', AMO_JWT_SECRET: 'secret',
  EDGE_CLIENT_ID: 'client', EDGE_API_KEY: 'key', EDGE_PRODUCT_ID: 'product',
  CHROME_PUBLISHER_ID: 'publisher', CHROME_CLIENT_ID: 'client', CHROME_CLIENT_SECRET: 'secret',
  CHROME_REFRESH_TOKEN: 'refresh',
};
const addon = { guid: 'webbrain@esokullu.com', current_version: { version: '50.9.9' } };
const upload = { processed: true, valid: true, uuid: 'abc', channel: 'listed', submitted: false };
const itemId = 'ljhijonmfahplgbbacgcfnaihbjljhhb';
const token = { access_token: 'token' };
const success = { status: 'Succeeded' };
const location = { location: 'operation-id' };

function mock(store, responses, publish = true) {
  const calls = [];
  const send = async (url, headers, body) => {
    calls.push({ url, headers, body });
    assert.ok(responses.length, 'unexpected request ' + url);
    const data = responses.shift();
    return data.location ? data : { data };
  };
  const run = () => stores[store]({ version, pkg, review, auth, publish, send, wait: async () => {} });
  return { run, calls };
}

test('process environment overrides .env, prompt only for missing keys', async () => {
  const file = { AMO_JWT_ISSUER: 'ignored', AMO_JWT_SECRET: 'file' };
  const env = { AMO_JWT_ISSUER: 'shell' };
  assert.deepEqual(await credentials('firefox', env, file, assert.fail),
    { AMO_JWT_ISSUER: 'shell', AMO_JWT_SECRET: 'file' });
  assert.equal((await credentials('firefox', env, {}, k => k)).AMO_JWT_SECRET, 'AMO_JWT_SECRET');
  await assert.rejects(credentials('firefox', {}, {}, () => ''), /Missing/);
});

test('AMO validates before submitting source with a new JWT per request', async () => {
  const { run, calls } = mock('firefox', [addon, { uuid: 'abc' }, { processed: false }, upload, { id: 5, version }]);
  await run();
  const ids = new Set();
  for (const { headers } of calls) {
    const [h, p, signature] = headers.Authorization.slice(4).split('.');
    const payload = JSON.parse(Buffer.from(p, 'base64url'));
    assert.equal(payload.iss, 'issuer');
    assert.equal(payload.exp - payload.iat, 60);
    ids.add(payload.jti);
    assert.equal(signature, createHmac('sha256', 'secret').update(h + '.' + p).digest('base64url'));
  }
  assert.equal(ids.size, 5);
  assert.equal(calls[1].body.get('channel'), 'listed');
  assert.equal(await calls[1].body.get('upload').text(), 'package');
  assert.match(calls[2].url, /full_check=true&addon=webbrain/);
  assert.match(calls[4].url, /addon\/webbrain\/versions\/$/);
  assert.equal(calls[4].body.get('upload'), 'abc');
  assert.equal(await calls[4].body.get('source').text(), 'source');
});

test('AMO stops for duplicate versions, wrong listing and failed validation', async () => {
  await assert.rejects(mock('firefox', [{ ...addon, current_version: { version } }]).run(), /newer/);
  await assert.rejects(mock('firefox', [{ ...addon, guid: 'other' }]).run(), /listing/);
  await assert.rejects(mock('firefox', [addon, upload, { ...upload, valid: false }]).run(), /validation/);
});

test('Edge polls both operations under the configured product', async () => {
  const { run, calls } = mock('edge', [location, { status: 'InProgress' }, success, location, success]);
  await run();
  assert.equal(calls[0].headers.Authorization, 'ApiKey key');
  assert.equal(calls[0].headers['X-ClientID'], 'client');
  assert.equal(calls[0].body, pkg.blob);
  assert.match(calls[1].url, /submissions\/draft\/package\/operations\/operation-id$/);
  assert.match(calls[4].url, /submissions\/operations\/operation-id$/);
  await assert.rejects(mock('edge', [location, { status: 'Failed' }]).run(), /failed/);
});

test('Chrome refreshes OAuth, waits for upload, and requests review without listing fields', async () => {
  const { run, calls } = mock('chrome', [token, { itemId }, { uploadState: 'IN_PROGRESS' },
    { lastAsyncUploadState: 'IN_PROGRESS' }, { lastAsyncUploadState: 'SUCCEEDED' }, { state: 'PENDING_REVIEW' }]);
  await run();
  assert.equal(calls[0].body.get('refresh_token'), 'refresh');
  assert.equal(calls[2].headers.Authorization, 'Bearer token');
  assert.match(calls[2].url, /upload\/v2\/publishers\/publisher\/items\/.+:upload$/);
  assert.equal(calls[2].body, pkg.blob);
  assert.match(calls[5].url, /:publish$/);
  assert.deepEqual(JSON.parse(calls[5].body), { publishType: 'DEFAULT_PUBLISH', blockOnWarnings: true });
});

test('Chrome stops for pending reviews and failed uploads', async () => {
  await assert.rejects(mock('chrome', [token, { itemId, submittedItemRevisionStatus: { state: 'PENDING_REVIEW' } }]).run(), /existing/);
  await assert.rejects(mock('chrome', [token, { itemId }, { uploadState: 'FAILED' }]).run(), /failed/);
});

test('upload mode stops before submission for all stores', async () => {
  await mock('firefox', [addon, upload, upload], false).run();
  await mock('chrome', [token, { itemId }, { uploadState: 'SUCCEEDED', crxVersion: version }], false).run();
  await mock('edge', [location, success], false).run();
});
