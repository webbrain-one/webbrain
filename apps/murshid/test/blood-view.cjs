'use strict';

// Runs in a disposable Electron profile with the real Blood binary.
const assert = require('node:assert/strict');
const { BrowserWindow } = require('electron');
const http = require('node:http');
const { once } = require('node:events');
const { sessionDocument } = require('../app/blood/session');
const { canView } = require('../app/blood/view');

module.exports = async function checkViewer({ ctx, w, waitFor }) {
  // Isolate Chromium's transport from public-host routing to test session
  // semantics with a synthetic HttpOnly cookie on a local fixture.
  let followed = false;
  const server = http.createServer((req, res) => {
    if (req.url === '/redirect') {
      res.writeHead(302, { Location: '/other/redirected' });
      return res.end();
    }
    if (req.url === '/other/redirected') followed = true;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(req.headers.cookie === 'demo=sample' ? '<main>Member only</main>' : '<main>Guest</main>');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const read = path => sessionDocument(ctx.ses, new URL(origin + path), new AbortController().signal);
  try {
    await ctx.ses.cookies.set({ url: origin + '/member/', name: 'demo', value: 'sample', path: '/member/', httpOnly: true });
    assert.equal(await read('/member/'), '<main>Member only</main>');
    assert.equal(await read('/other/'), '<main>Guest</main>');
    await assert.rejects(read('/redirect'));
    assert.equal(followed, false);
  } finally {
    await ctx.ses.cookies.remove(origin + '/member/', 'demo');
    server.close();
  }

  const url = 'https://example.com/';
  const tab = w.addTab({ url });
  await waitFor(() => tab.wc.getURL() === url && !tab.wc.isLoading(), 'example loaded');
  assert.ok(canView(ctx, tab));
  assert.equal(canView(ctx, { owner: { incognito: true }, wc: tab.wc }), false);
  await tab.wc.executeJavaScript('document.body.innerHTML = "<main><h1>Local view example</h1><p>Member dashboard</p><input value=hidden-field><textarea>secret draft</textarea></main>"');
  const viewButton = "document.getElementById('blood-view')";
  await waitFor(() => w.ui.executeJavaScript(viewButton + '.offsetWidth > 0'), 'Blood viewer button');
  await w.ui.executeJavaScript(viewButton + '.click()');
  const find = () => BrowserWindow.getAllWindows().find(win => win.webContents.getURL().endsWith('/blood/view.html'));
  await waitFor(find, 'viewer window');
  const preview = find();
  const ui = expr => preview.webContents.executeJavaScript(expr, true);
  await waitFor(() => ui('document.querySelector("#image")?.naturalWidth === 1200'), 'Blood snapshot');
  assert.equal(await ui('typeof window.murshid'), 'undefined');
  assert.equal(await ui('typeof window.murshidUI'), 'undefined');
  assert.equal(await ui('document.querySelector("#image").naturalHeight'), 900);
  assert.equal(await ui('document.querySelector("#site").textContent'), 'https://example.com');
  await ui('document.querySelector("#reader").click()');
  assert.match(await ui('document.querySelector("#text").innerText'), /Local view example/);
  assert.doesNotMatch(await ui('document.querySelector("#text").innerText'), /secret draft|hidden-field/);
  await ui('document.querySelector("#guest").click()');
  await waitFor(() => ui('document.querySelector("#title").textContent === "Example Domain" && document.querySelector("#image").naturalWidth === 1200'), 'guest render');
  assert.doesNotMatch(await ui('document.querySelector("#text").innerText'), /Local view example/);
  await ui('document.querySelector("#visual").click()');
  assert.equal(await ui('document.querySelector("#image").hidden'), false);
  assert.equal(w.activeTab, tab);
  assert.equal(await tab.wc.executeJavaScript('document.querySelector("h1").innerText'), 'Local view example');
  await w.closeTab(tab);
  await waitFor(() => preview.isDestroyed(), 'viewer closes with source tab');
};
