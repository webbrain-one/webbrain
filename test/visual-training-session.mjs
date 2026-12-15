// Installed extension background, real cookie jar and an isolated browser profile.
// The first-party tab and eligibility endpoint share one loopback-only origin.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { BidiSession } from '../firefox-companion/session.mjs';
import { firefoxBinary } from './firefox-binary.mjs';

// This function runs inside the MV3 worker or the Firefox background page.
// Login and logout happen only through navigation and Set-Cookie.
async function exercise(origin, authorizeRun, consentVersion) {
  const api = globalThis.browser || globalThis.chrome;
  const guid = '12345678-1234-4123-9123-123456789012';
  const results = {};
  const eligible = async () => {
    const result = await authorizeRun(false, consentVersion());
    return result === guid ? true : result === null ? false : 'unexpected';
  };
  try {
    await api.storage.local.set({ webbrainDeviceGuid: guid, helpImproveWebBrain: true });
    for (const stage of ['anonymous', 'login', 'denied', 'expired', 'relogin', 'logout']) {
      const url = origin + '/' + stage;
      const { id } = await api.tabs.create({ url });
      const deadline = Date.now() + 5000;
      for (;;) {
        const tab = await api.tabs.get(id);
        if (tab.status === 'complete' && tab.url === url) break;
        if (Date.now() > deadline) throw Error('Navigation timeout in ' + stage);
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      results[stage] = await eligible();
      // A new run with the same stale cookie must not repeat the 401.
      // Replacing it through login must permit an immediate fresh check.
      if (stage === 'expired') results.expiredAgain = await eligible();
      await api.tabs.remove(id);
    }
  } catch (err) {
    results.error = String(err.message);
  }
  await fetch(origin + '/done', { method: 'POST', body: JSON.stringify(results) });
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
  test(build + ' local visual eligibility follows the first-party Platform login', { timeout: 45000 }, async t => {
    const base = await realpath(tmpdir());
    const root = await mkdtemp(join(base, 'webbrain-session-'));
    const extension = join(root, 'extension'), profile = join(root, 'profile');
    const requests = [];
    let report, stage;
    const server = createServer(async (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (req.url === '/api/improvement/visual-eligibility') {
        const validHeaders = req.method === 'GET' && !req.headers.authorization
          && req.headers['x-webbrain-help-improve'] === '1'
          && req.headers['x-webbrain-visual-training'] === '1'
          && req.headers['x-webbrain-client'] === 'extension'
          && req.headers['x-webbrain-device-id'] === '12345678-1234-4123-9123-123456789012';
        const status = !validHeaders ? 403 : req.headers.cookie === 'wbp_session=fresh' ? 200 : 401;
        requests.push([stage, status]);
        res.writeHead(status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ eligible: status === 200 && stage !== 'denied' }));
      }
      if (req.url === '/done') {
        let body = '';
        for await (const chunk of req) body += chunk;
        report = JSON.parse(body);
        return res.end();
      }
      if (!/^\/(anonymous|login|denied|expired|logout|relogin)$/.test(req.url)) return res.writeHead(404).end();
      stage = req.url.slice(1);
      if (stage !== 'anonymous' && stage !== 'denied') {
        // An expired server-side session may still have a matching browser cookie.
        const cookie = stage === 'logout' ? '; Max-Age=0' : stage === 'expired' ? 'expired' : 'fresh';
        res.setHeader('Set-Cookie', 'wbp_session=' + cookie + '; Path=/; HttpOnly; SameSite=Lax');
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<!doctype html><title>Session fixture</title>');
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
      await writeFile(join(extension, 'test.js'), `import { authorizeRun, consentVersion } from './delivery.js';
        (${exercise})(${JSON.stringify(origin)}, authorizeRun, consentVersion);`);
      if (build === 'chrome') {
        const ctx = await chromium.launchPersistentContext(profile, {
          headless: true, channel: 'chromium', args: ['--proxy-server=http://127.0.0.1:9',
            '--disable-extensions-except=' + extension, '--load-extension=' + extension],
        });
        t.after(() => ctx.close());
      } else await launchFirefox(t, profile, extension);
      const deadline = Date.now() + 16000;
      while (!report && Date.now() < deadline) await delay(50);
      assert.deepEqual(report, {
        anonymous: false, login: true, denied: false, expired: false, expiredAgain: false, relogin: true, logout: false,
      }, JSON.stringify({ report, requests }));
      assert.deepEqual(requests, [['login', 200], ['denied', 200], ['expired', 401], ['relogin', 200]]);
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
