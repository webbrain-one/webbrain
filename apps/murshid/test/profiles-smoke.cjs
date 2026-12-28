'use strict';

// Electron side of run-profiles-smoke.cjs. Never run against a real profile.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, session } = require('electron');
const { once } = require('node:events');
const { setTimeout: sleep } = require('node:timers/promises');
const { MURSHID_PROFILE: root, MURSHID_TEST_URL: base } = process.env;
assert.ok(process.send && root && base && process.env.WBC_HOME === path.join(root, 'companion'));

// The local fixture is the only required network access. Skip external
// Chromium traffic and Node-side Companion and quota requests.
app.commandLine.appendSwitch('proxy-server', '127.0.0.1:9');
app.commandLine.appendSwitch('proxy-bypass-list', '<-loopback>;' + new URL(base).host);
global.fetch = async () => new Response(null, { status: 503 });

// The fixture URL deliberately shares an origin between the two profiles.
function siteStorage(wc, value = null) {
  return wc.executeJavaScript(`new Promise((resolve, reject) => {
    const value = ${JSON.stringify(value)};
    const request = indexedDB.open('fixture', 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore('session');
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('session', value ? 'readwrite' : 'readonly');
      const store = tx.objectStore('session');
      if (value) {
        document.cookie = 'account=' + value + '; max-age=3600; path=/';
        localStorage.setItem('account', value);
        store.put(value, 'account');
      }
      const account = store.get('account');
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => {
        db.close();
        resolve([document.cookie, localStorage.getItem('account'), account.result ?? null]);
      };
    };
  })`);
}

async function seedLegacy() {
  app.setName('Murshid');
  app.setPath('userData', root);
  await app.whenReady();
  const ses = session.fromPartition('persist:murshid');
  const win = new BrowserWindow({ show: false, webPreferences: { session: ses } });
  await win.loadURL(base);
  await siteStorage(win.webContents, 'default');
  await ses.cookies.flushStore();
  ses.flushStorageData();
  app.quit();
}

async function waitFor(condition, label) {
  for (let i = 0; i < 200; i++) {
    if (await condition()) return;
    await sleep(75);
  }
  throw new Error('Timed out waiting for ' + label);
}

async function exercise() {
  if (process.argv.includes('--restore-work-only')) {
    app.setPath('userData', root);
    await app.whenReady();
    const { ProfileController } = require('../app/profile-controller');
    const controller = new ProfileController();
    const { store } = controller;
    const workId = store.list().find(p => p.id !== 'default').id;
    store.setStartup('restore');
    store.claim('default');
    store.release('default', false);
    assert.deepEqual(store.reopenIds(), [workId]);
    // Run the real startup decision without creating a detached process.
    const launched = [];
    controller.launch = async id => { launched.push(id); };
    assert.equal(await controller.start(false), false, 'Default must stay closed');
    assert.deepEqual(launched, [workId]);
    assert.equal(store.get('default').running, false);
    controller.finish(false);
    return app.quit();
  }
  const { ctx } = require('../app/main');
  const id = process.argv.find(a => a.startsWith('--profile-id='))?.split('=')[1] || 'default';
  const work = id !== 'default';
  const restart = process.argv.includes('--restart');
  const name = work ? 'work' : 'default';
  const url = base + '/' + name;
  const index = path.join(root, 'murshid-profiles.sqlite');
  const external = base + '/os-link';
  const file = path.join(root, 'OS file #1.html');
  const destinations = [external, pathToFileURL(file).href];
  if (restart && !work) {
    // Explicit --profile-id launches bypass this picker. An ordinary startup
    // should let the user select the original profile with its existing tabs.
    await app.whenReady();
    const picker = () => BrowserWindow.getAllWindows().find(win => win.webContents.getURL().endsWith('/profile-picker.html'));
    await waitFor(() => picker()?.webContents.executeJavaScript(
      "document.querySelectorAll('main button').length === 2"), 'startup picker');
    const wc = picker().webContents;
    assert.deepEqual(await wc.executeJavaScript("Array.from(document.querySelectorAll('main span'), n => n.textContent)"),
      ['Default', 'Renamed']);
    await wc.executeJavaScript("document.querySelector('main button').click()", true);
  }
  await waitFor(() => ctx.windows[0]?.uiReady && ctx.webBrainId, 'WebBrain and initial window');
  const w = ctx.windows[0];
  assert.equal(ctx.userData, work ? path.join(root, 'profiles', id) : root);
  assert.equal(ctx.settings.get('searchEngine'), work ? 'google' : 'kagi');
  assert.equal(ctx.history.entries.has(base + '/legacy'), !work);
  assert.equal(ctx.permissions.listForOrigin(base)[0]?.allowed, work ? (restart ? false : undefined) : true);
  assert.equal(Boolean(ctx.settings.get('mcpApprovedClients').legacy), !work);
  assert.deepEqual(ctx.blood.sessionSites, work ? [] : ['https://example.com'], 'session grants belong to one profile');
  assert.deepEqual(ctx.blood.sites, work ? [] : ['https://example.com'], 'research grants belong to one profile');
  if (!work && !restart) assert.equal(fs.existsSync(index), false, 'legacy startup needs no profile index');

  const loaded = tab => tab?.wc.getURL() === tab.url && !tab.wc.isLoading();
  // Work receives an explicit argv URL. It must stay in the selected profile.
  if (!restart && !work) w.addTab({ url });
  await waitFor(() => w.tabs.some(t => t.url === url), restart ? 'restored tab' : 'profile URL');
  const site = w.tabs.find(t => t.url === url);
  await waitFor(() => site.wc.getURL() === url && loaded(site), 'fixture');
  const newWork = work && !restart;
  assert.deepEqual(await siteStorage(site.wc), newWork ? ['', null, null] : ['account=' + name, name, name]);
  // Use a stable extension document for the storage check. The new tab
  // can replace itself during startup, destroying the test's script context.
  const extensionUrl = `chrome-extension://${ctx.webBrainId}/src/ui/settings.html`;
  const ext = w.addTab({ url: extensionUrl });
  await waitFor(() => ext.wc.getURL() === extensionUrl && loaded(ext), 'WebBrain tab');
  const readExtension = () => ext.wc.executeJavaScript("chrome.storage.local.get('profileSmoke').then(v => v.profileSmoke)");
  assert.equal(await readExtension(), restart ? name : undefined, 'isolated extension storage');
  if (restart) return ctx.quit();

  await ext.wc.executeJavaScript(`chrome.storage.local.set({ profileSmoke: '${name}' })`);
  const settings = w.addTab({ url: 'murshid://settings/' });
  await waitFor(() => settings.wc.getURL() === 'murshid://settings/' && loaded(settings), 'settings');
  const profiles = (action, payload = {}) => settings.wc.executeJavaScript(
    `window.murshid.profiles('${action}', ${JSON.stringify(payload)})`, true);
  const current = await profiles('list');
  assert.equal(current.currentId, id);
  const profile = current.profiles.find(p => p.id === id);
  await waitFor(() => settings.wc.executeJavaScript("!document.getElementById('profiles').hidden"), 'profile editor');
  const bridgeUrl = await settings.wc.executeJavaScript("document.getElementById('profile-bridge-url').textContent");
  assert.equal(bridgeUrl, `ws://127.0.0.1:${profile.port}/extension`);
  assert.equal(await w.ui.executeJavaScript("document.getElementById('profile-menu').hidden"), false);

  if (work) {
    assert.equal(ctx.settings.get('mcpEnabled'), false);
    await siteStorage(site.wc, name);
    ctx.permissions.setDecision(base + ' notifications', false);
    ctx.settings.set('mcpApprovedClients', { work: { decision: 'allow' } });
    ctx.settings.set('mcpEnabled', true);
    await waitFor(() => ctx.mcp.server?.listening, 'work MCP');
    // macOS can deliver external links directly to a named browser process.
    // Exercise the handoff to the already running Default instance.
    fs.writeFileSync(file, '<title>Local file fixture</title>');
    for (const [event, target] of [['open-url', external], ['open-file', file]]) {
      let prevented = false;
      app.emit(event, { preventDefault() { prevented = true; } }, target);
      assert.ok(prevented);
    }
    assert.ok(!w.tabs.some(t => destinations.includes(t.url)), 'OS links must not open in Work');
    const { nativeConfig } = require('../app/profile-mcp');
    const { mcpServers } = JSON.parse(nativeConfig({ profile, userData: ctx.userData }));
    process.send({ config: mcpServers['murshid-' + id] });
  } else {
    assert.equal(current.profiles.length, 1, 'legacy root only has Default');
    assert.equal(current.startup, 'default');
    assert.equal(current.profiles[0].port, 17374);
    const incog = ctx.createWindow({ incognito: true, url: 'murshid://settings/' });
    await waitFor(() => incog.uiReady && loaded(incog.activeTab), 'private settings');
    assert.equal(await incog.activeTab.wc.executeJavaScript('window.murshid.profiles()'), null);
    assert.equal(await incog.ui.executeJavaScript("document.getElementById('profile-menu').hidden"), true);
    incog.win.close();
    assert.equal(fs.existsSync(index), false, 'viewing Settings must not initialize the profile index');
    await settings.wc.executeJavaScript(`(() => {
      document.getElementById('profile-add').click();
      const name = document.getElementById('profile-name');
      name.value = 'Work';
      name.dispatchEvent(new Event('input', { bubbles: true }));
      document.getElementById('profile-save').click();
    })()`, true);
    await waitFor(() => settings.wc.executeJavaScript("document.querySelectorAll('.profile-item').length === 2"), 'create profile');
    assert.ok(fs.existsSync(index), 'creating Work initializes the index');
    assert.ok((await profiles('archive', { id: 'default' })).error, 'cannot archive Default');
    const state = await profiles('list');
    const other = state.profiles.find(p => p.name === 'Work');
    assert.ok(other, state.error || 'created profile');
    const target = { id: other.id };
    process.send(target);
    assert.equal((await once(process, 'message'))[0], 'check-running');
    for (const destination of destinations) {
      const match = t => t.url === destination && loaded(t);
      await waitFor(() => w.tabs.some(match), 'OS destination in Default: ' + destination);
      await w.closeTab(w.tabs.find(match));
    }
    assert.deepEqual(await siteStorage(site.wc), ['account=default', 'default', 'default']);
    assert.equal(await readExtension(), 'default');
    assert.ok((await profiles('archive', target)).error, 'cannot archive a running profile');
    process.send(target);
    assert.equal((await once(process, 'message'))[0], 'archive-restore');
    const check = async (action, patch = {}) => {
      const result = await profiles(action, { ...target, ...patch });
      assert.ok(!result.error, result.error);
      return result.profiles.find(p => p.id === other.id);
    };
    assert.equal((await check('edit', { name: 'Renamed' })).name, 'Renamed');
    assert.ok((await check('archive')).archived);
    assert.ok(!(await check('restore')).archived);
    assert.equal((await profiles('startup', { mode: 'picker' })).startup, 'picker');
    process.send(target);
  }
  assert.equal((await once(process, 'message'))[0], 'quit');
  w.selectTab(site);
  await ctx.ses.cookies.flushStore();
  ctx.ses.flushStorageData();
  ctx.quit();
}

(process.argv.includes('--seed-legacy') ? seedLegacy() : exercise()).catch(error => {
  console.error(error);
  app.exit(1);
});
