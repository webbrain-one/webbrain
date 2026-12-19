// Installed extension background, real cookie jar and an isolated browser profile.
// Only the fixture and a temporary copy of the delivery module see loopback.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { BidiSession } from '../src/firefox-companion/session.mjs';
import { firefoxBinary } from './firefox-binary.mjs';

// Run the production queue inside an MV3 worker or Firefox background page.
// The fixture's credentialed status probe proves that a first-party login
// would send its HttpOnly cookie if the upload forgot credentials: 'omit'.
async function exercise(origin, { authorizeRun, consentVersion, queueVisualAction }, guid) {
  const api = globalThis.browser || globalThis.chrome;
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const status = async () => (await fetch(origin + '/status', { credentials: 'include' })).json();
  const until = async (check, label) => {
    const deadline = Date.now() + 4000;
    while (!await check()) {
      if (Date.now() > deadline) throw Error('Timed out waiting for ' + label);
      await sleep(25);
    }
  };
  const post = async index => {
    const epoch = consentVersion();
    const deviceGuid = await authorizeRun(false, epoch);
    if (deviceGuid !== guid) throw Error('Help Improve should be sufficient for local upload');
    // A stored frame is the capture itself: no redaction flag, its own size.
    const frame = { masked: false, width: 1, height: 1, webp: 'UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=' };
    const action = {
      schema_version: 1, run_id: String(index).repeat(32), step_id: 1, action_id: crypto.randomUUID().replaceAll('-', ''),
      intent: 'toggle', candidates: [{ id: 'c1', role: 'switch', x: 0, y: 0, width: 1, height: 1 }],
      proposed: { tool: 'click', target_id: 'c1' }, executed: { tool: 'click', target_id: 'c1' },
      outcome: 'success', evidence: 'target_state', before: frame, after: frame,
    };
    queueVisualAction({ managed: false, deviceGuid, epoch, sessionId: 'conv_' + index + '_12345_abcdefghijkl',
      encode: async () => action });
    await until(async () => (await status()).posts >= index, 'upload ' + index);
  };
  const result = {};
  try {
    await api.storage.local.set({ webbrainDeviceGuid: guid });
    const initial = consentVersion();
    result.initiallyDisabled = await authorizeRun(false, initial) === null;
    await api.storage.local.set({ helpImproveWebBrain: true });
    await until(() => consentVersion() !== initial, 'explicit opt-in');
    result.initialLogin = (await status()).signedIn;
    await post(1);
    const { id } = await api.tabs.create({ url: origin + '/login' });
    await until(async () => (await status()).signedIn, 'first-party login');
    await post(2);
    await api.storage.local.remove('helpImproveWebBrain');
    await until(async () => (await status()).posts >= 4, 'both withdrawals');
    result.disabled = await authorizeRun(false, consentVersion()) === null;
    // Even a caller bypassing authorizeRun must not be able to queue pixels.
    result.encoded = false;
    queueVisualAction({ managed: false, deviceGuid: guid, epoch: consentVersion(),
      sessionId: 'conv_3_12345_abcdefghijkl', encode: async () => { result.encoded = true; return {}; } });
    await sleep(100);
    await api.tabs.remove(id);
  } catch (err) {
    result.error = String(err.message);
  }
  await fetch(origin + '/done', { method: 'POST', body: JSON.stringify(result) });
}

async function launchFirefox(t, profile, extension) {
  const { binary } = await firefoxBinary();
  await mkdir(profile);
  await writeFile(join(profile, 'user.js'), [
    'user_pref("network.proxy.type",1);',
    'user_pref("network.proxy.http","127.0.0.1");',
    'user_pref("network.proxy.http_port",9);',
    'user_pref("network.proxy.ssl","127.0.0.1");',
    'user_pref("network.proxy.ssl_port",9);',
    'user_pref("network.proxy.no_proxies_on","localhost, 127.0.0.1");',
  ].join('\n'));
  const child = spawn(binary, [
    '--headless', '--remote-allow-system-access', '--no-remote', '--profile', profile, '--remote-debugging-port', '0',
  ], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const session = new BidiSession();
  const closed = new Promise(resolve => child.once('close', resolve));
  t.after(async () => {
    await session.send('browser.close', {}).catch(() => {});
    await session.close().catch(() => {});
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      await Promise.race([closed, delay(2000)]);
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
    await closed;
  });
  let output = '', startupError;
  child.once('error', error => { startupError = error; });
  child.stdout.on('data', data => { output += data; });
  child.stderr.on('data', data => { output += data; });
  const deadline = Date.now() + 15000;
  for (;;) {
    if (startupError) throw startupError;
    const port = /WebDriver BiDi listening on ws:\/\/127\.0\.0\.1:(\d+)/.exec(output)?.[1];
    if (port) {
      await session.connect(Number(port));
      return session.send('webExtension.install', { extensionData: { type: 'path', path: extension } });
    }
    if (child.exitCode !== null || Date.now() > deadline) throw Error('Firefox BiDi did not start');
    await delay(50);
  }
}

for (const build of ['chrome', 'firefox']) {
  test(build + ' local visual uploads and withdrawals use Help Improve independently of login', { timeout: 45000 }, async t => {
    const base = await realpath(tmpdir());
    const root = await mkdtemp(join(base, 'webbrain-session-'));
    const extension = join(root, 'extension'), profile = join(root, 'profile');
    const guid = '12345678-1234-4123-9123-123456789012';
    const requests = [];
    let report;
    const server = createServer(async (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (req.url === '/login') {
        res.setHeader('Set-Cookie', 'wbp_session=fresh; Path=/; HttpOnly; SameSite=Lax');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end('<!doctype html><title>Session fixture</title>');
      }
      if (req.url === '/status') {
        return res.end(JSON.stringify({ signedIn: req.headers.cookie === 'wbp_session=fresh', posts: requests.length }));
      }
      if (req.url === '/favicon.ico') return res.writeHead(204).end();
      let body = '';
      for await (const chunk of req) body += chunk;
      if (req.url === '/done') {
        report = JSON.parse(body);
        return res.end();
      }
      requests.push({ method: req.method, path: req.url, headers: req.headers, body });
      res.writeHead(202, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ accepted: 1, stored: 1, discarded: 0 }));
    });
    try {
      await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
      const origin = 'http://127.0.0.1:' + server.address().port;
      const source = 'src/' + build + '/';
      const { manifest_version, permissions, host_permissions } = JSON.parse(await readFile(source + 'manifest.json', 'utf8'));
      const delivery = await readFile(source + 'src/agent/visual-training-delivery.js', 'utf8');
      const manifest = {
        name: 'Offline visual session test', version: '1.0', manifest_version, permissions, host_permissions,
        background: build === 'chrome' ? { service_worker: 'test.js', type: 'module' } : { page: 'test.html' },
      };
      await mkdir(extension);
      await writeFile(join(extension, 'manifest.json'), JSON.stringify(manifest));
      await writeFile(join(extension, 'test.html'), '<script type="module" src="test.js"></script>');
      await writeFile(join(extension, 'delivery.js'), delivery.replaceAll('https://webbrain.cloud', origin));
      await writeFile(join(extension, 'test.js'), `import * as delivery from './delivery.js';
        (${exercise})(${JSON.stringify(origin)}, delivery, ${JSON.stringify(guid)});`);
      if (build === 'chrome') {
        const ctx = await chromium.launchPersistentContext(profile, {
          headless: true, channel: 'chromium', args: ['--proxy-server=http://127.0.0.1:9',
            '--disable-extensions-except=' + extension, '--load-extension=' + extension],
        });
        t.after(() => ctx.close());
      } else await launchFirefox(t, profile, extension);
      const deadline = Date.now() + 16000;
      while (!report && Date.now() < deadline) await delay(50);
      assert.deepEqual(report, { initiallyDisabled: true, initialLogin: false, disabled: true, encoded: false });
      assert.equal(requests.length, 4);
      const first = requests[0].headers;
      const profileHash = first['x-webbrain-visual-profile'];
      assert.match(profileHash, /^[a-f0-9]{64}$/);
      const originPattern = build === 'chrome' ? /^chrome-extension:\/\/[a-p]{32}$/ : /^moz-extension:\/\/[a-f0-9-]{36}$/;
      assert.match(first.origin, originPattern);
      t.diagnostic('Origin ' + new URL(first.origin).protocol + ' Sec-Fetch-Site ' + first['sec-fetch-site']);
      for (const [index, { method, path, headers, body }] of requests.entries()) {
        const enabled = index < 2;
        assert.equal(method, 'POST');
        assert.equal(path, '/api/improvement/extension-visual-actions');
        assert.equal(headers.origin, first.origin);
        assert.equal(headers.cookie, undefined);
        assert.equal(headers.authorization, undefined);
        assert.equal(headers['x-webbrain-device-id'], undefined);
        assert.ok(!JSON.stringify({ headers, body }).includes(guid));
        assert.equal(headers['x-webbrain-visual-profile'], profileHash);
        assert.equal(headers['x-webbrain-client'], 'extension');
        assert.equal(headers['x-webbrain-help-improve'], enabled ? '1' : '0');
        assert.equal(headers['x-webbrain-visual-training'], enabled ? '1' : '0');
        const payload = JSON.parse(body);
        assert.equal(payload.visual_consent, enabled);
        assert.equal(!!payload.action, enabled);
        if (enabled) {
          assert.equal(payload.action.before.masked, false);
          assert.equal(payload.action.after.masked, false);
          assert.deepEqual([payload.action.before.width, payload.action.before.height], [1, 1]);
        }
      }
      const sessions = rows => rows.map(r => JSON.parse(r.body).session_id).sort();
      const expected = ['conv_1_12345_abcdefghijkl', 'conv_2_12345_abcdefghijkl'];
      assert.deepEqual(sessions(requests.slice(0, 2)), expected);
      assert.deepEqual(sessions(requests.slice(2)), expected);
    } finally {
      server.close();
      server.closeAllConnections();
      t.after(async () => {
        const owned = await realpath(root);
        assert.equal(dirname(owned).toLowerCase(), base.toLowerCase());
        assert.ok(basename(owned).startsWith('webbrain-session-'));
        await rm(owned, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
      });
    }
  });
}
