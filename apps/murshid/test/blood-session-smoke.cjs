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
const server = https.createServer({ key: fs.readFileSync(key), cert: pem }, async (req, res) => {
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
  const win = find();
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
  console.log('Chromium login, live Blood requests, redirects, POST, logout and independent research grants passed');
}

run().then(() => app.exit(0), error => { console.error(error); app.exit(1); });
