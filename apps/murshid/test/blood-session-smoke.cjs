'use strict';

// Run via test/run-workspace-smoke.cjs --blood with a disposable profile.
// Only Chromium can reach this synthetic origin. A guest worker has no
// such DNS mapping. No actual account, cookie jar or system trust changes.
const assert = require('node:assert/strict');
const { app, BrowserWindow } = require('electron');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const https = require('node:https');
const path = require('node:path');
const { once } = require('node:events');
const { setTimeout: sleep } = require('node:timers/promises');

const profile = process.env.MURSHID_PROFILE;
assert.ok(profile && path.basename(profile).startsWith('murshid-workspace-smoke-'));
const host = 'members.murshid.example';
const origin = 'https://' + host;
const key = path.join(profile, 'fixture.key');
const cert = path.join(profile, 'fixture.pem');
execFileSync('openssl', [
  'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=' + host,
  '-keyout', key, '-out', cert,
], { stdio: 'ignore' });
const pem = fs.readFileSync(cert, 'utf8');
let saved = false;
let externalRedirect = false;
let unexpectedRootRequest = false;
const server = https.createServer({ key: fs.readFileSync(key), cert: pem }, async (req, res) => {
  if (req.url === '/') unexpectedRootRequest = true;
  const member = (req.headers.cookie || '').split('; ').includes('demo=member');
  res.setHeader('Cache-Control', 'no-store');
  if (req.url === '/login') {
    res.setHeader('Set-Cookie', 'demo=member; Path=/account/; Secure; HttpOnly; SameSite=Strict');
    return res.writeHead(302, { Location: '/account/home' }).end();
  }
  if (req.url === '/account/data') {
    return res.writeHead(200, { 'Content-Type': 'text/plain' }).end(member ? 'private' : 'public');
  }
  if (req.url === '/account/save') {
    let body = '';
    for await (const chunk of req) body += chunk;
    saved = req.method === 'POST' && member && body === 'value=hello' && req.headers.origin === origin;
    return res.end(saved ? 'Saved' : 'Failed');
  }
  if (req.url === '/account/next') return res.writeHead(302, { Location: '/account/dashboard' }).end();
  // Neither the login cookie nor a server-side session can authenticate
  // this app. It reads localStorage synchronously on the first script turn.
  if (req.url === '/api/me') {
    const auth = req.headers.authorization;
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    if (req.headers.cookie) return res.end('Unexpected cookie');
    if (auth === 'Bearer demo-first') return res.end('First');
    if (auth === 'Bearer demo-renewed') return res.end('Renewed');
    if (auth === 'Bearer demo-latest') return res.end('Latest');
    return res.end('Signed out');
  }
  if (req.url === '/api/redirect') {
    externalRedirect = req.headers.authorization === 'Bearer demo-first';
    return res.writeHead(302, { Location: 'https://elsewhere.murshid.example/' }).end();
  }
  if (req.url === '/app') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><title>Loading</title>
      <style>button{position:fixed;left:0;width:180px;height:60px}</style>
      <button style="top:0" onclick="localStorage.setItem('login','demo-renewed'); check()">Renew</button>
      <button style="top:160px" onclick="localStorage.removeItem('login'); check()">Sign out</button>
      <button style="top:240px" onclick="localStorage.clear(); check()">Clear</button>
      <script>
        const firstTab = sessionStorage.getItem('tab-only');
        function check() {
          if (firstTab !== 'private') { document.title = 'Missing source tab'; return }
          const login = localStorage.getItem('login');
          const headers = login ? { Authorization: 'Bearer ' + login } : {};
          fetch('/api/me', { headers }).then(r => r.text()).then(text => { document.title = text });
          if (login === 'demo-first') fetch('/api/redirect', { headers }).catch(() => {});
        }
        window.addEventListener('storage', check);
        check();
      </script>`);
  }
  if (req.url === '/workspace') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><title>Loading</title><script>
      const tab = sessionStorage.getItem('workspace');
      const request = indexedDB.open('workspace');
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => { document.title = 'No workspace' };
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction(['notes', 'options', 'empty', 'nested'], 'readwrite');
        const note = tx.objectStore('notes').index('slug').get('welcome');
        const option = tx.objectStore('options').get('current');
        const keys = ['notes', 'empty', 'nested'].map(name => {
          const store = tx.objectStore(name);
          return [store.count(), store.add({})];
        });
        tx.oncomplete = async () => {
          db.close();
          const names = (await indexedDB.databases()).map(db => db.name);
          const generated = keys.map(([count, next]) => count.result + '/' + next.result);
          document.title = [tab, db.version, note.result?.body, option.result, names.sort().join(','), ...generated].join(' ');
        };
      };
    </script>`);
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><title>Loading</title>
    <a style="position:fixed;left:0;top:0;width:180px;height:60px" href="/account/next">Next</a>
    <button style="position:fixed;left:0;top:80px;width:180px;height:60px">Save</button>
    <script>
      fetch('/account/data').then(r => r.text()).then(text => {
        document.title = '${member ? 'Member' : 'Guest'} ' + text;
      });
      document.querySelector('button').onclick = () => fetch('/account/save', {
        method: 'POST', body: 'value=hello', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(r => r.text()).then(text => { document.title = text });
    </script>`);
});

async function until(condition, label) {
  for (let i = 0; i < 180; i++) {
    if (await condition()) return;
    await sleep(60);
  }
  throw Error('Timeout waiting for ' + label);
}

async function run() {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  app.commandLine.appendSwitch('host-resolver-rules', 'MAP ' + host + ' 127.0.0.1:' + server.address().port);
  const { ctx } = require('../app/main');
  await until(() => ctx.windows[0]?.uiReady, 'browser');
  assert.equal(app.getPath('userData'), profile);
  ctx.ses.setCertificateVerifyProc((request, callback) => {
    callback(request.hostname === host && request.certificate.data.trim() === pem.trim() ? 0 : -3);
  });
  const resolve = ctx.blood.resolve;
  ctx.blood.resolve = (name, options) => name === host ? [{ address: '93.184.216.34' }] : resolve(name, options);
  const w = ctx.windows[0];
  const tab = w.addTab({ url: origin + '/login', active: true });
  await until(() => tab.wc.getTitle() === 'Member private', 'Chromium login');
  await until(() => w.ui.executeJavaScript("document.querySelector('#blood-view').offsetWidth > 0"), 'Blood button');
  await w.ui.executeJavaScript("document.querySelector('#blood-view').click()");
  const find = () => BrowserWindow.getAllWindows().find(win => win.webContents.getURL().endsWith('/blood/view.html'));
  await until(find, 'Blood window');
  let win = find();
  const ui = expression => win.webContents.executeJavaScript(expression, true);
  const title = text => until(() => win.getTitle().startsWith(text + ' ·'), text);
  await title('Member private');
  assert.equal(await ui('document.querySelector("#session-mode").getAttribute("aria-pressed")'), 'true');
  assert.deepEqual(ctx.blood.sites, []);
  assert.deepEqual(ctx.blood.sessionSites, []);
  const click = async y => {
    const top = await ui('document.querySelector("#page").getBoundingClientRect().top');
    for (const type of ['mouseDown', 'mouseUp']) {
      win.webContents.sendInputEvent({ type, x: 60, y: Math.round(top + y), button: 'left', clickCount: 1 });
    }
  };
  await click(25);
  await until(() => ui('document.querySelector("#address").value.endsWith("/account/dashboard")'), 'redirect');
  await title('Member private');
  await click(105);
  await title('Saved');
  assert.equal(saved, true);
  assert.equal(tab.wc.getURL(), origin + '/account/home');
  await ctx.ses.cookies.remove(origin + '/account/home', 'demo');
  await ui('document.querySelector("#reload").click()');
  await title('Guest public');
  win.close();
  await until(() => win.isDestroyed(), 'cookie window closed');
  await tab.wc.loadURL(origin + '/app');
  const chromium = code => tab.wc.executeJavaScript(code);
  await chromium(`localStorage.setItem('login','demo-first');
    localStorage.setItem('draft','Türkçe 🌍');
    sessionStorage.setItem('tab-only','private'); true`);
  await w.ui.executeJavaScript("document.querySelector('#blood-view').click()");
  await until(find, 'localStorage window');
  win = find();
  await title('First');
  await until(() => externalRedirect, 'authenticated API redirect');
  assert.equal(await chromium('sessionStorage.length'), 1);
  await click(25);
  await title('Renewed');
  await until(() => chromium("localStorage.login === 'demo-renewed'"), 'Blood renewal in Chromium');
  await chromium("localStorage.setItem('login','demo-latest')");
  await title('Latest');
  await click(185);
  await title('Signed out');
  await until(() => chromium("localStorage.getItem('login') === null"), 'Blood logout in Chromium');
  assert.equal(await chromium("localStorage.getItem('draft')"), 'Türkçe 🌍');
  await chromium("localStorage.setItem('login','demo-renewed')");
  await ui('document.querySelector("#reload").click()');
  await title('Renewed');
  await chromium('localStorage.clear()');
  await title('Signed out');
  await chromium("localStorage.setItem('login','demo-latest')");
  await title('Latest');
  await click(265);
  await title('Signed out');
  await until(() => chromium('localStorage.length === 0'), 'Blood clear in Chromium');
  assert.equal(await chromium('sessionStorage.length'), 1);
  await chromium("localStorage.setItem('login','demo-latest')");
  await title('Latest');

  // Guest Blood cannot resolve the local HTTPS fixture. Supply only its
  // guest documents here, leaving navigation and storage to the real engine.
  const { LivePage } = require('../app/blood/live');
  const intercept = LivePage.prototype.intercept;
  const other = 'https://elsewhere.murshid.example/';
  LivePage.prototype.intercept = async function (params) {
    if (this.profile || params.resourceType !== 'Document'
        || ![origin + '/app', origin + '/workspace', other].includes(params.request.url)) return intercept.call(this, params);
    const label = params.request.url === other ? 'Other' : 'Guest';
    const html = `<title>Checking</title><script>
      indexedDB.databases().then(dbs => {
        document.title = localStorage.getItem('login') || sessionStorage.length || dbs.length
          ? 'Unexpected session' : '${label}';
      });
      localStorage.setItem('guest', 'separate');
    </script>`;
    await this.call('Fetch.fulfillRequest', {
      requestId: params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/html' }],
      body: Buffer.from(html).toString('base64'),
    });
  };
  const toggle = () => ui('document.querySelector("#session-mode").click()');
  await toggle();
  await title('Guest');
  await chromium("localStorage.setItem('login','demo-renewed')");
  await toggle();
  await title('Renewed');
  await ui(`document.querySelector('#address').value = '${other}'; document.querySelector('#go').click()`);
  await title('Other');
  await until(() => ui('!document.querySelector("#back").disabled'), 'back into guest history');
  await ui('document.querySelector("#back").click()');
  await title('Guest');
  assert.equal(await ui('document.querySelector("#session-mode").getAttribute("aria-pressed")'), 'false');
  await until(() => ui('!document.querySelector("#forward").disabled'), 'forward in guest history');
  await ui('document.querySelector("#forward").click()');
  await title('Other');
  assert.equal(await chromium("localStorage.getItem('guest')"), null);
  assert.equal(await chromium("localStorage.getItem('login')"), 'demo-renewed');
  win.close();
  await until(() => win.isDestroyed(), 'localStorage window closed');
  await chromium('localStorage.clear(); sessionStorage.clear()');
  await tab.wc.loadURL(origin + '/workspace');
  await until(() => tab.wc.getTitle() === 'No workspace', 'empty workspace');
  const sibling = w.addTab({ url: origin + '/workspace', active: true });
  await until(() => sibling.wc.getTitle() === 'No workspace', 'second Chromium tab');
  await sibling.wc.executeJavaScript("sessionStorage.setItem('workspace', 'Other')");
  w.selectTab(tab);
  await chromium(`(async () => {
    sessionStorage.setItem('workspace', 'Original');
    for (const name of ['binary', 'cache', 'workspace', 'oversize']) {
      await new Promise((resolve, reject) => {
        const request = indexedDB.open(name, 3);
        request.onupgradeneeded = () => {
          const db = request.result;
          const options = db.createObjectStore('options');
          options.put('First', 'current');
          if (name === 'cache') for (let i = 0; i < 1025; i++) options.put('row', i);
          const notes = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true });
          notes.createIndex('slug', 'slug', { unique: true });
          const body = name === 'binary' ? new Uint8Array([3,4]) :
            name === 'oversize' ? 'a'.repeat(2 * 1024 * 1024) : 'İstanbul 🌍';
          notes.put({ id: 12, slug: 'welcome', body });
          if (name === 'workspace') {
            // Keep key 12 but delete all later records. Clearing the second
            // store must also preserve its next ID. Test a nested key path too.
            for (let i = 13; i <= 100; i++) notes.add({});
            notes.delete(IDBKeyRange.lowerBound(13));
            const empty = db.createObjectStore('empty', { autoIncrement: true });
            for (let i = 0; i < 100; i++) empty.add({});
            empty.clear();
            // The highest key is still present here. Restoring it must not
            // collide with the temporary record used to set the generator.
            const nested = db.createObjectStore('nested', { keyPath: 'meta.id', autoIncrement: true });
            nested.put({ meta: { id: 42 } });
          }
        };
        request.onsuccess = () => { request.result.close(); resolve() };
        request.onerror = () => reject(request.error);
      });
    }
  })()`);
  await w.ui.executeJavaScript("document.querySelector('#blood-view').click()");
  await until(find, 'site storage window');
  win = find();
  await title('Original 3 İstanbul 🌍 First workspace 1/101 0/101 1/43');
  await ui('document.querySelector("#reload").click()');
  await title('Original 3 İstanbul 🌍 First workspace 2/102 1/102 2/44');
  assert.equal(await sibling.wc.executeJavaScript('sessionStorage.workspace'), 'Other');
  await toggle();
  await title('Guest');
  await chromium(`sessionStorage.setItem('workspace', 'Updated');
    new Promise((resolve, reject) => {
      const request = indexedDB.open('workspace');
      request.onsuccess = () => {
        const tx = request.result.transaction('options', 'readwrite');
        tx.objectStore('options').put('Second', 'current');
        tx.oncomplete = () => { request.result.close(); resolve() };
        tx.onabort = () => reject(tx.error);
      };
    })`);
  await toggle();
  await title('Updated 3 İstanbul 🌍 Second workspace 1/101 0/101 1/43');
  await ui(`document.querySelector('#address').value = '${other}'; document.querySelector('#go').click()`);
  await title('Other');
  await until(() => ui('!document.querySelector("#back").disabled'), 'back after storage handoff');
  await ui('document.querySelector("#back").click()');
  await title('Guest');
  assert.equal(unexpectedRootRequest, false);
  assert.deepEqual(await chromium('indexedDB.databases().then(dbs => dbs.map(db => db.name).sort())'),
    ['binary', 'cache', 'oversize', 'workspace']);
  LivePage.prototype.intercept = intercept;
  assert.deepEqual(ctx.blood.sessionSites, []);
  win.close();
  console.log('Chromium cookies, POST, localStorage, tab sessionStorage, IndexedDB and guest isolation passed');
}

run().then(() => app.exit(0), error => { console.error(error); app.exit(1); });
