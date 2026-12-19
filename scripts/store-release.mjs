#!/usr/bin/env node
// Node 22+. See docs/store-release.md for credentials and submission behavior.
import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseEnv } from 'node:util';
import {
  assertMatchingArchiveVersion, assertPackageRootGplLicense, assertSingleRootExtensionManifest,
  assertStoreSafeFlagLicenseEntries, listZipEntryNames,
} from './build-zip.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const firefoxId = 'webbrain@esokullu.com';
const chromeId = 'ljhijonmfahplgbbacgcfnaihbjljhhb';
const keys = {
  firefox: ['AMO_JWT_ISSUER', 'AMO_JWT_SECRET'],
  edge: ['EDGE_PRODUCT_ID', 'EDGE_CLIENT_ID', 'EDGE_API_KEY'],
  chrome: ['CHROME_PUBLISHER_ID', 'CHROME_CLIENT_ID', 'CHROME_CLIENT_SECRET', 'CHROME_REFRESH_TOKEN'],
};

async function prompt(key) {
  if (!process.stdin.isTTY) throw new Error('Missing ' + key + ' in environment or .env');
  process.stderr.write(key + ' (hidden) > ');
  const rl = createInterface({
    input: process.stdin, terminal: true, historySize: 0,
    output: new Writable({ write(chunk, encoding, done) { done(); } }),
  });
  const abort = new AbortController();
  rl.once('SIGINT', () => abort.abort());
  try {
    return (await rl.question('', { signal: abort.signal })).trim();
  } finally {
    rl.close();
    process.stderr.write('\n');
  }
}

export async function credentials(store, env, file, ask = prompt) {
  const result = {};
  for (const key of keys[store]) {
    result[key] = env[key]?.trim() || file[key]?.trim() || await ask(key);
    if (!result[key]) throw new Error('Missing ' + key);
  }
  return result;
}

function build(store, dir) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const rev = git('rev-parse', 'HEAD');
  const source = store === 'firefox' ? 'src/firefox' : 'src/chrome';
  const read = path => git('show', rev + ':' + path);
  const { version } = JSON.parse(read('package.json'));
  assertMatchingArchiveVersion(version, JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, 'package.json');
  const manifest = JSON.parse(read(source + '/manifest.json'));
  if (!/^\d+(\.\d+){1,3}$/.test(version) || manifest.name !== 'WebBrain') throw new Error('Unexpected package');
  assertMatchingArchiveVersion(version, manifest.version, source);
  assertPackageRootGplLicense(read(source + '/LICENSE'), source);
  if (store === 'firefox' && manifest.browser_specific_settings?.gecko?.id !== firefoxId) {
    throw new Error('Unexpected Firefox ID');
  }
  const inputs = store === 'firefox' ? [source, 'src/newtab', 'dist/corresponding-source'] : [source];
  if (git('status', '--porcelain', '--', ...inputs)) {
    throw new Error('Commit release inputs first. Packages are built from HEAD.');
  }
  const archive = (name, ...args) => {
    const path = join(dir, name);
    git('-c', 'core.autocrlf=false', '-c', 'core.eol=lf', 'archive', '--format=zip', '-o', path, ...args);
    const entries = listZipEntryNames(path);
    if (entries.some(e => /(^|\/)\.env($|\.)|\.(pem|key)$/i.test(e))) throw new Error('Unexpected private file in ' + name);
    return { name, entries, blob: new Blob([readFileSync(path)], { type: 'application/zip' }) };
  };
  const pkg = archive('webbrain-' + store + '-' + version + '.zip', rev + ':' + source);
  assertSingleRootExtensionManifest(pkg.entries, pkg.name);
  assertStoreSafeFlagLicenseEntries(pkg.entries, pkg.name);
  console.log(pkg.name, rev, pkg.blob.size, 'bytes');
  let review;
  if (store === 'firefox') {
    review = archive('webbrain-' + version + '-review-source.zip', rev, '--', ...inputs);
    console.log(review.name, review.blob.size, 'bytes');
  }
  return { version, pkg, review };
}

export function jwt({ AMO_JWT_ISSUER: iss, AMO_JWT_SECRET: secret }) {
  const encode = data => Buffer.from(JSON.stringify(data)).toString('base64url');
  const iat = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ iss, jti: randomUUID(), iat, exp: iat + 60 });
  const input = header + '.' + payload;
  return input + '.' + createHmac('sha256', secret).update(input).digest('base64url');
}

async function request(url, headers, body) {
  const res = await fetch(url, {
    method: body == null ? 'GET' : 'POST', headers, body,
    signal: AbortSignal.timeout(180000), redirect: 'error',
  });
  if (!res.ok) throw new Error(new URL(url).hostname + ' HTTP ' + res.status + ' (' + res.statusText + ')');
  const text = await res.text();
  if (body != null && res.status === 202 && res.headers.has('location')) return { location: res.headers.get('location') };
  return { data: text ? JSON.parse(text) : {}, location: res.headers.get('location') };
}

function identifier(value) {
  if (!/^[\w-]+$/.test(value || '')) throw new Error('Missing or invalid store identifier');
  return value;
}

async function poll(check, wait) {
  for (let i = 0; i < 120; i++) {
    const result = await check();
    if (result) return result;
    await wait(5000);
  }
  throw new Error('Operation timed out. Check the dashboard before retrying.');
}

function requireNewer(version, previous) {
  if (!/^\d+(\.\d+){0,3}$/.test(previous)) throw new Error('Unknown current version');
  for (let i = 0; i < 4; i++) {
    const diff = Number(version.split('.')[i] || 0) - Number(previous.split('.')[i] || 0);
    if (diff > 0) return;
    if (diff < 0) break;
  }
  throw new Error('Version ' + version + ' must be newer than ' + previous);
}

async function firefox({ version, pkg, review, auth, send, publish, wait }) {
  const api = async (path, body) => (await send('https://addons.mozilla.org/api/v5/addons/' + path,
    { Authorization: 'JWT ' + jwt(auth) }, body)).data;
  const addon = await api('addon/webbrain/');
  if (addon.guid !== firefoxId) throw new Error('Unexpected AMO listing');
  requireNewer(version, addon.current_version?.version);
  const form = new FormData();
  form.set('channel', 'listed');
  form.set('upload', pkg.blob, pkg.name);
  const id = identifier((await api('upload/', form)).uuid);
  console.log('AMO upload', id);
  const upload = await poll(async () => {
    const result = await api('upload/' + id + '/?full_check=true&addon=webbrain');
    return result.processed && result;
  }, wait);
  if (!upload.valid || upload.submitted || upload.channel !== 'listed' || upload.uuid !== id) {
    const errors = upload.validation?.messages?.filter(m => m.type === 'error').map(m => m.message);
    throw new Error('AMO validation failed. ' + (errors || []).slice(0, 5).join(' '));
  }
  if (!publish) return 'AMO validation passed. No version submitted.';
  const submission = new FormData();
  submission.set('upload', id);
  submission.set('source', review.blob, review.name);
  const result = await api('addon/webbrain/versions/', submission);
  if (result.version !== version || !result.id) throw new Error('Check AMO for unexpected submission response');
  return 'AMO accepted version ' + result.version + ' (ID ' + result.id + ')';
}

async function edge({ pkg, auth, send, wait, publish, version }) {
  const url = 'https://api.addons.microsoftedge.microsoft.com/v1/products/' + identifier(auth.EDGE_PRODUCT_ID) + '/submissions';
  const headers = { Authorization: 'ApiKey ' + auth.EDGE_API_KEY, 'X-ClientID': auth.EDGE_CLIENT_ID };
  async function operation(path, body, type) {
    const { location } = await send(path, { ...headers, 'Content-Type': type }, body);
    const id = identifier(location?.split('/').filter(Boolean).pop());
    console.log('Edge operation', id);
    await poll(async () => {
      const { data } = await send(path + '/operations/' + id, headers);
      if (data.status === 'InProgress') return false;
      if (data.status !== 'Succeeded') throw new Error('Edge operation failed. ' + (data.errorCode || data.status));
      return true;
    }, wait);
  }
  await operation(url + '/draft/package', pkg.blob, 'application/zip');
  if (!publish) return 'Edge draft uploaded.';
  await operation(url, 'WebBrain ' + version, 'text/plain');
  return 'Edge submission created.';
}

async function chrome({ pkg, auth, send, wait, publish, version }) {
  const token = await send('https://oauth2.googleapis.com/token', {}, new URLSearchParams({
    grant_type: 'refresh_token', client_id: auth.CHROME_CLIENT_ID,
    client_secret: auth.CHROME_CLIENT_SECRET, refresh_token: auth.CHROME_REFRESH_TOKEN,
  }));
  if (!token.data.access_token) throw new Error('Google OAuth token missing');
  const headers = { Authorization: 'Bearer ' + token.data.access_token };
  const host = 'https://chromewebstore.googleapis.com';
  const path = '/v2/publishers/' + identifier(auth.CHROME_PUBLISHER_ID) + '/items/' + chromeId;
  const status = async () => (await send(host + path + ':fetchStatus', headers)).data;
  const current = await status();
  if (current.itemId !== chromeId || ['PENDING_REVIEW', 'STAGED'].includes(current.submittedItemRevisionStatus?.state)
      || current.lastAsyncUploadState === 'IN_PROGRESS') throw new Error('Check existing Chrome submission');
  for (const channel of current.publishedItemRevisionStatus?.distributionChannels || []) {
    requireNewer(version, channel.crxVersion);
  }
  const { data } = await send(host + '/upload' + path + ':upload', { ...headers, 'Content-Type': 'application/zip' }, pkg.blob);
  if (data.crxVersion && data.crxVersion !== version) throw new Error('Unexpected Chrome package version');
  if (data.uploadState === 'IN_PROGRESS') {
    await poll(async () => {
      const state = (await status()).lastAsyncUploadState;
      if (state === 'IN_PROGRESS') return false;
      if (state !== 'SUCCEEDED') throw new Error('Chrome upload failed. ' + state);
      return true;
    }, wait);
  } else if (data.uploadState !== 'SUCCEEDED' || data.crxVersion !== version) {
    throw new Error('Chrome upload failed. ' + data.uploadState);
  }
  if (!publish) return 'Chrome draft uploaded.';
  const result = await send(host + path + ':publish', { ...headers, 'Content-Type': 'application/json' },
    JSON.stringify({ publishType: 'DEFAULT_PUBLISH', blockOnWarnings: true }));
  if (!['PENDING_REVIEW', 'PUBLISHED', 'STAGED', 'PUBLISHED_TO_TESTERS'].includes(result.data.state)) {
    throw new Error('Check Chrome dashboard for warnings or submission errors');
  }
  return 'Chrome status ' + result.data.state;
}

export const stores = { firefox, edge, chrome };

async function main([store, mode = '--dry-run', ...extra]) {
  if (!Object.hasOwn(stores, store) || extra.length || !['--dry-run', '--upload', '--publish'].includes(mode)) {
    throw new Error('Usage: node scripts/store-release.mjs firefox|edge|chrome [--dry-run|--upload|--publish]');
  }
  const dir = mkdtempSync(join(tmpdir(), 'webbrain-store-'));
  try {
    const files = build(store, dir);
    if (mode === '--dry-run') return console.log('Dry run complete. No network requests.');
    let file = {};
    try { file = parseEnv(readFileSync(join(root, '.env'), 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    const auth = await credentials(store, process.env, file);
    console.log(await stores[store]({ ...files, auth, send: request, wait: sleep, publish: mode === '--publish' }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error('Store release failed. ' + error.message);
    process.exitCode = 1;
  });
}
