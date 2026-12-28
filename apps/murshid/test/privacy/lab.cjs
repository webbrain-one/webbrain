'use strict';

// All browser data, extension preferences, permissions and TLS keys belong to
// this run. Never accept a user-supplied profile or an external model endpoint.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { execFileSync } = require('node:child_process');
const { once } = require('node:events');
const { createHash, X509Certificate } = require('node:crypto');
const { _electron } = require('playwright');
const { setTimeout: delay } = require('node:timers/promises');

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
}

// IndexedDB and localStorage share the same marker but use separate reads.
function storage(value) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('fixture', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      const old = store.get('key');
      const local = localStorage.getItem('key');
      if (value) {
        localStorage.setItem('key', value);
        store.put(value, 'key');
      }
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => {
        db.close();
        resolve({ local, idb: old.result ?? null });
      };
    };
  });
}

async function lab() {
  const root = fs.mkdtempSync(path.join(tmpdir(), 'mur-lab-'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
    '-subj', '/CN=shop.alpha.test', '-keyout', 'key', '-out', 'cert'], { cwd: root, stdio: 'ignore' });
  const cert = fs.readFileSync(path.join(root, 'cert'));
  const spki = new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' });
  const pin = createHash('sha256').update(spki).digest('base64');
  const requests = [];
  const server = require('node:https').createServer({ cert, key: fs.readFileSync(path.join(root, 'key')) }, (req, res) => {
    const { url, headers } = req;
    requests.push({ url, headers });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Accept-CH', 'Sec-CH-UA-Arch, Sec-CH-UA-Platform-Version');
    if (url === '/seed') res.setHeader('Set-Cookie', 'account=fixture; Path=/; Secure; SameSite=None; HttpOnly; Max-Age=3600');
    if (url === '/frame/a') res.setHeader('Set-Cookie', 'embed=fixture; Path=/; Secure; SameSite=None; HttpOnly');
    if (url.startsWith('/frame/')) {
      const key = url === '/frame/a' ? '"embed"' : 'null';
      return res.end('<!doctype html><title>Widget</title><script>(' + storage + ')(' + key +
        ').then(async state => parent.postMessage({...state, access: await document.hasStorageAccess()}, "*"))</script>');
    }
    if (url.startsWith('/authorize/')) {
      res.writeHead(302, { Location: sites.a + '/callback/' + url.split('/').pop() + '?state=demo' });
      return res.end();
    }
    if (url === '/challenge') {
      return res.end('<label style="display:block;padding:12px"><input type="checkbox">Sample verification control</label>' +
        '<script>document.onchange = e => parent.postMessage({checked:e.target.checked,trusted:e.isTrusted},"*")</script>');
    }
    if (url === '/checkout') {
      return res.end('<form method="post" action="/sandbox"><button>Test order</button></form>');
    }
    if (url === '/sandbox' && req.method === 'POST') {
      res.writeHead(303, { Location: sites.a + '/receipt' });
      return res.end();
    }
    if (url === '/download') {
      res.setHeader('Content-Disposition', 'attachment; filename="fixture.txt"');
      return res.end('sample-file');
    }
    if (url === '/upload') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      return req.on('end', () => res.end(body.includes('sample-file') ? 'received' : 'missing'));
    }
    res.end('<!doctype html><title>Lab</title><h1>Orchard notebook</h1>' +
      '<p>The orchard has six pear trees.</p><input id="note" aria-label="Note">' +
      '<button id="keep" onclick="document.title=document.querySelector(\'#note\').value">Keep</button>' +
      '<input id="file" type="file"><div style="height:5000px"></div>');
  });
  const port = await listen(server);
  const [a, b, widget, analytics, tracker] = ['shop.alpha.test', 'news.beta.test', 'widget.gamma.test',
    'metrics.collector.test', 'sb.scorecardresearch.com'].map(host => 'https://' + host + ':' + port);
  const sites = { a, b, widget, analytics, tracker };
  const profiles = new Set();
  const browsers = new Set();
  function profile(settings = {}) {
    const folder = fs.mkdtempSync(path.join(root, 'p-'));
    profiles.add(folder);
    fs.mkdirSync(path.join(folder, 'empty'));
    fs.writeFileSync(path.join(folder, 'murshid-settings.json'), JSON.stringify({
      startCompanion: false, checkUpdates: false, layoutChosen: true, ...settings,
    }));
    return folder;
  }

  async function launch(folder, { old = false, mode = 'idle', extension, id } = {}) {
    assert.ok(profiles.has(folder));
    const env = { ...process.env, MURSHID_PROFILE: folder, WBC_HOME: path.join(folder, 'companion') };
    delete env.MURSHID_COMPANION;
    delete env.MURSHID_WEBBRAIN_DIR;
    if (extension) env.MURSHID_WEBBRAIN_DIR = extension;
    if (mode === 'off') env.MURSHID_WEBBRAIN_DIR = path.join(folder, 'empty');
    const executablePath = old ? process.env.MURSHID_013 : require('electron');
    assert.ok(executablePath, 'Set MURSHID_013 to an extracted, disposable 0.1.13 executable');
    const start = performance.now();
    const browser = await _electron.launch({ executablePath, env, args: [
      '--host-resolver-rules=MAP *.test 127.0.0.1,MAP sb.scorecardresearch.com 127.0.0.1,EXCLUDE localhost,EXCLUDE 127.0.0.1,MAP * ~NOTFOUND',
      '--ignore-certificate-errors-spki-list=' + pin, '--no-proxy-server',
      ...old ? [] : [path.resolve(__dirname, '../..')], ...id ? ['--profile-id=' + id] : [],
    ] });
    browsers.add(browser);
    const info = await browser.evaluate(async ({ app }) => {
      const req = process.mainModule.require.bind(process.mainModule);
      const { ctx } = req(req('node:path').join(app.getAppPath(), 'app/main.js'));
      for (let i = 0; i < 300 && !ctx.windows[0]?.uiReady; i++) await new Promise(r => setTimeout(r, 50));
      if (!ctx.windows[0]?.uiReady) throw Error('No window');
      globalThis.lab = { ctx, w: ctx.windows[0], req };
      return { version: app.getVersion(), data: app.getPath('userData'), electron: process.versions.electron,
        chromium: process.versions.chrome, webBrain: ctx.webBrain?.version ?? null };
    });
    const startupMs = Math.round(performance.now() - start);
    assert.equal(fs.realpathSync(info.data), fs.realpathSync(id && id !== 'default' ? path.join(folder, 'profiles', id) : folder));
    delete info.data;
    if (old) assert.equal(info.version, '0.1.13');
    assert.equal(Boolean(info.webBrain), mode !== 'off');
    const main = (fn, arg) => browser.evaluate(fn, arg);
    const js = (code, gesture = false) => main((_, a) => globalThis.lab.tab.wc.executeJavaScript(a.code, a.gesture), { code, gesture });
    const go = url => main(async (_, url) => {
      const state = globalThis.lab;
      if (!state.tab) {
        state.tab = state.w.addTab({ url, active: true });
        for (let i = 0; i < 200; i++) {
          if (state.tab.wc.getURL() === url && !state.tab.wc.isLoading()) return;
          await new Promise(r => setTimeout(r, 30));
        }
        throw Error('No page ' + url);
      }
      await state.tab.wc.loadURL(url);
    }, url);
    async function close() {
      await browser.close();
      browsers.delete(browser);
    }
    return { main, js, go, browser, startupMs, info, close };
  }

  async function finish() {
    for (const browser of browsers) await browser.close().catch(() => {});
    server.close();
    server.closeAllConnections();
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
  }
  return { sites, requests, profile, launch, finish, root };
}

module.exports = { lab, storage, listen, delay };
