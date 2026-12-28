'use strict';

const assert = require('node:assert/strict');
const { lab, delay } = require('./lab.cjs');
const { probe } = require('./benchmark.cjs');

async function wait(check) {
  for (let i = 0; i < 150; i++) {
    if (await check()) return;
    await delay(40);
  }
  throw Error('Condition not met: ' + check);
}

async function run() {
  const l = await lab();
  try {
    const { a, b, widget } = l.sites;
    const folder = l.profile({ language: 'tr' });
    const p = await l.launch(folder);
    await p.go(a + '/start');
    await p.main((_, a) => {
      const state = globalThis.lab;
      state.ctx.permissions.setDecision(a + ' notifications', true);
      state.settings = state.w.addTab({ url: 'murshid://settings/', active: true });
    }, a);
    const ui = expression => p.main((_, code) => globalThis.lab.settings.wc.executeJavaScript(code, true), expression);
    await wait(() => ui('document.querySelector("#privacy-controls")?.hidden === false'));
    assert.equal(await ui('document.querySelector("#privacy").textContent'), 'Gizlilik ve Güvenlik');
    assert.equal(await ui('document.querySelector("[name=privacy]:checked").value'), 'standard');
    const choose = async level => {
      await ui('document.querySelector("[name=privacy][value=' + level + ']").click()');
      assert.equal(await ui('murshid.privacy().then(p=>p.level)'), level);
    };
    const permission = () => p.js('Notification.requestPermission()', true);
    for (const level of ['enhanced', 'strict', 'standard', 'strict']) {
      await choose(level);
      assert.equal(await permission(), level === 'strict' ? 'denied' : 'granted');
      const policy = await p.main(() => globalThis.lab.tab.wc.getWebRTCIPHandlingPolicy());
      assert.equal(policy, { strict: 'disable_non_proxied_udp', enhanced: 'default_public_interface_only', standard: 'default' }[level]);
    }
    assert.equal(await ui('murshid.privacy("saved","https://*.test")'), null);
    const add = async (origin, scope) => {
      await ui('document.getElementById("privacy-origin").value=' + JSON.stringify(origin) + ';' +
        'document.getElementById("privacy-duration").value="' + scope + '";' +
        'document.getElementById("privacy-form").requestSubmit()');
      await wait(() => ui('document.querySelector("#privacy-sites")?.textContent.includes(' + JSON.stringify(origin) + ')'));
    };
    await add(a, 'saved');
    assert.equal(await permission(), 'granted');
    const referrer = async path => {
      await p.js('fetch(' + JSON.stringify(widget + path) + ',{mode:"no-cors",referrerPolicy:"unsafe-url"}).then(()=>true)');
      const request = l.requests.find(r => r.url === path);
      assert.ok(request);
      return request.headers.referer;
    };
    assert.equal(await referrer('/relaxed'), a + '/start');
    await ui('document.querySelector("#privacy-sites button").click()');
    await wait(() => ui('!document.querySelector("#privacy-sites button")'));
    assert.equal(await referrer('/protected'), undefined);
    assert.equal(await permission(), 'denied');
    await add(b, 'saved');
    await add(a, 'temporary');
    await ui('document.getElementById("privacy").scrollIntoView()');
    await delay(200);
    const shot = await p.main(async () => {
      const wc = globalThis.lab.settings.wc;
      const image = await wc.capturePage();
      return image.resize({ width: 1000 }).toPNG().toString('base64');
    });
    if (process.env.PRIVACY_UI_SHOT) require('node:fs').writeFileSync(process.env.PRIVACY_UI_SHOT, Buffer.from(shot, 'base64'));
    const incognito = await p.main(async (_, { a, widget }) => {
      const { ctx } = globalThis.lab;
      const inc = ctx.createWindow({ incognito: true, url: 'murshid://settings/' });
      const wc = inc.activeTab.wc;
      for (let i = 0; i < 200 && (!inc.uiReady || wc.isLoading() || !wc.getURL()); i++)
        await new Promise(r => setTimeout(r, 50));
      const call = (kind, value) => wc.executeJavaScript('murshid.privacy(' + JSON.stringify(kind) + ',' + JSON.stringify(value) + ')');
      const initial = await call('read', '');
      const refused = [await call('saved', widget), await call('level', 'standard')];
      const local = await call('temporary', widget);
      const session = inc.session();
      await wc.loadURL(a + '/private');
      const rtc = wc.getWebRTCIPHandlingPolicy();
      await wc.executeJavaScript('localStorage.setItem("private","yes");document.cookie="private=yes"');
      const closed = new Promise(r => inc.win.once('closed', r));
      inc.win.close();
      await closed;
      return { initial, refused, local, rtc, closed: ctx.privacy.snapshot(session).temporary,
        normal: ctx.privacy.snapshot(ctx.ses), history: ctx.history.entries.has(a + '/private') };
    }, { a, widget });
    assert.deepEqual(incognito.initial, { level: 'strict', rtcAvailable: true, canSave: false, editable: false, saved: [], temporary: [] });
    assert.deepEqual(incognito.refused, [null, null]);
    assert.deepEqual(incognito.local.temporary, [widget]);
    assert.deepEqual(incognito.closed, []);
    assert.equal(incognito.rtc, 'disable_non_proxied_udp');
    assert.equal(incognito.history, false);
    assert.deepEqual(incognito.normal.saved, [b]);
    assert.deepEqual(incognito.normal.temporary, [a]);
    assert.equal(await p.js('!!localStorage.private || document.cookie.includes("private=yes")'), false);
    await p.main(async ({ Menu }) => {
      const { tab, w } = globalThis.lab;
      w.selectTab(tab);
      w.pushState();
      if (!await w.ui.executeJavaScript('document.getElementById("site").classList.contains("privacy-exception")'))
        throw Error('Missing toolbar indicator');
      // Route a real toolbar click through IPC and inspect Electron's native
      // menu in this test process without leaving a modal menu on the desktop.
      const original = Menu.prototype.popup;
      try {
        const open = async () => {
          let menu;
          Menu.prototype.popup = function () { menu = this; };
          await w.ui.executeJavaScript('document.getElementById("site").click()');
          for (let i = 0; i < 60 && !menu; i++) await new Promise(r => setTimeout(r, 25));
          return menu.items[0].submenu.items.filter(item => item.type === 'checkbox');
        };
        const items = await open();
        if (!items[0].checked || items[1].checked) throw Error('Wrong exception duration');
        items[0].click();
        const restored = await open();
        if (restored.some(item => item.checked)) throw Error('Exception remained active');
        restored[0].click();
      } finally { Menu.prototype.popup = original; }
      const gone = new Promise(r => tab.wc.once('render-process-gone', () => r()));
      tab.wc.forcefullyCrashRenderer();
      await gone;
      tab.reload();
    });
    await wait(() => p.main(() => !globalThis.lab.tab.wc.isCrashed() && !globalThis.lab.tab.wc.isLoading()));
    assert.equal(await referrer('/recovered'), a + '/start');
    assert.equal(await ui('murshid.privacy("level","standard")'), null, 'background settings cannot write');
    await p.close();
    const after = await l.launch(folder);
    await after.go(a + '/start');
    const state = await after.main(() => globalThis.lab.ctx.privacy.snapshot(globalThis.lab.ctx.ses));
    assert.deepEqual(state.temporary, []);
    assert.deepEqual(state.saved, [b]);
    assert.equal(state.level, 'strict');
    assert.equal(await after.js('Notification.requestPermission()', true), 'denied');
    await after.main(() => globalThis.lab.ctx.privacy.change(globalThis.lab.ctx.ses, 'level', 'standard'));
    assert.equal(await after.js('Notification.requestPermission()', true), 'granted');
    await after.close();
    for (const level of ['standard', 'enhanced', 'strict']) {
      const browser = await l.launch(l.profile({ privacyLevel: level }), { mode: 'off' });
      const x = await probe(l, browser);
      const standard = level === 'standard';
      assert.deepEqual(x.blocked, { shipped: true, metrics: !standard });
      assert.deepEqual(x.cookies, { sentToFrame: standard, sentToFetch: standard,
        receivedFromFrame: standard, retainedFirstParty: true });
      assert.deepEqual(x.storage.top, { local: 'first', idb: 'first' });
      for (const frame of [x.storage.first, x.storage.second]) {
        assert.equal(frame.local, null);
        assert.equal(frame.idb, null);
      }
      assert.equal(x.referrer, { standard: 'full', enhanced: 'origin', strict: 'none' }[level]);
      assert.deepEqual(x.hints, { cross: standard, same: level !== 'strict' });
      assert.equal(x.permissions.notificationRequest, level === 'strict' ? 'denied' : 'granted');
      await browser.close();
    }
    console.log('Passed settings, reversible grants, exception scopes, incognito, crash recovery and restart.');
  } finally { await l.finish(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
