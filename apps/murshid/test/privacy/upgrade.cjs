'use strict';

// Run the real signed release, upgrade code AND extension in the same
// disposable paths, change policy, restart, then exercise the older reader.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { lab, storage } = require('./lab.cjs');

async function run() {
  assert.ok(process.env.MURSHID_013, 'MURSHID_013 must point at the disposable macOS 0.1.13 executable');
  const l = await lab();
  const url = l.sites.a + '/seed';
  const settings = {
    restoreLastSession: true, searchEngine: 'kagi', searchSuggestions: false, identifyAsChrome: true,
    mcpApprovedClients: { legacy: { decision: 'allow' } }, mcpEnabled: true,
    adblockMode: 'strict', adblockAllowedSites: ['ok.test'], adblockCustomRules: '||deny.test^',
  };
  const folder = l.profile(settings);
  const extension = path.join(l.root, 'extension');
  const original = path.resolve(process.env.MURSHID_013, '../../Resources/extensions/webbrain');
  let id;
  async function check(old, step, expected) {
    const seed = step === 'seed';
    l.requests.length = 0;
    const p = await l.launch(folder, { old, extension });
    assert.equal(p.info.webBrain, old ? '57.0.10' : require('../../../../src/chrome/manifest.json').version);
    const state = await p.main(async (_, { seed, url, settings }) => {
      const { ctx, w } = globalThis.lab;
      const origin = new URL(url).origin;
      if (seed) {
        ctx.permissions.setDecision(origin + ' notifications', true);
        ctx.spaces.createSpace({ name: 'Lab' });
        ctx.spaces.selectSpace('default');
        ctx.spaces.addFavorite({ spaceId: 'default', url, title: 'Saved' });
        ctx.spaces.pinTab({ spaceId: 'default', url, title: 'Pinned' });
      }
      const tab = seed ? w.addTab({ url }) : w.tabs.find(t => t.url === url);
      if (!tab) throw Error('Missing restored tab');
      w.selectTab(tab);
      globalThis.lab.tab = tab;
      const wait = async (t, dest) => {
        for (let i = 0; i < 200; i++) {
          if (t.wc.getURL() === dest && !t.wc.isLoading()) return;
          await new Promise(r => setTimeout(r, 50));
        }
        throw Error('Missing page');
      };
      await wait(tab, url);
      const extURL = 'chrome-extension://' + ctx.webBrainId + '/src/ui/settings.html';
      const ext = w.addTab({ url: extURL });
      await wait(ext, extURL);
      const values = await ext.wc.executeJavaScript('(async()=>{' +
        'const history=await import(chrome.runtime.getURL("src/ui/chat-history-store.js"));' +
        (seed ? 'await chrome.storage.local.set({privacyFixture:"legacy",autoScreenshot:"off"});' +
          'await history.saveChatHistoryRecord({id:"privacy",messages:[{role:"user",text:"sample message"}]});' : '') +
        'return [(await chrome.storage.local.get("privacyFixture")).privacyFixture,' +
        '(await chrome.storage.local.get("autoScreenshot")).autoScreenshot,' +
        '(await history.getChatHistoryRecord("privacy"))?.messages?.[0]?.text]})()');
      await w.closeTab(ext);
      const spaces = ctx.spaces.snapshot();
      return {
        values, id: ctx.webBrainId, level: ctx.settings.get('privacyLevel') ?? null,
        grants: ctx.permissions.listForOrigin(origin).some(g => g.permission === 'notifications' && g.allowed),
        history: ctx.history.entries.has(url), space: spaces.spaces.some(s => s.name === 'Lab'),
        bookmark: spaces.favorites.some(s => s.url === url), pin: spaces.pinned.some(s => s.homeUrl === url),
        socket: !!ctx.mcp.server?.listening,
        preferences: Object.fromEntries(Object.keys(settings).map(key => [key, ctx.settings.get(key)])),
      };
    }, { seed, url, settings });
    if (seed) id = state.id;
    assert.deepEqual(state, { id, values: ['legacy', 'off', 'sample message'], level: expected, grants: true,
      history: true, space: true, bookmark: true, pin: true, socket: true, preferences: settings });
    const value = await p.js('(' + storage + ')(' + (seed ? '"legacy"' : '') + ')');
    assert.deepEqual(value, seed ? { idb: null, local: null } : { idb: 'legacy', local: 'legacy' });
    if (!seed) assert.ok(l.requests.find(r => r.url === '/seed')?.headers.cookie?.includes('account=fixture'));
    if (!old) {
      const exceptions = await p.main((_, { step, b, widget }) => {
        const { ctx } = globalThis.lab;
        if (step === 'upgrade') {
          ctx.privacy.change(ctx.ses, 'level', 'strict');
          ctx.privacy.change(ctx.ses, 'saved', b);
          ctx.privacy.change(ctx.ses, 'temporary', widget);
        }
        return ctx.privacy.snapshot(ctx.ses);
      }, { step, ...l.sites });
      assert.deepEqual(exceptions.saved, [l.sites.b]);
      assert.deepEqual(exceptions.temporary, step === 'upgrade' ? [l.sites.widget] : []);
    }
    await p.main(async () => {
      const { ctx } = globalThis.lab;
      await ctx.ses.cookies.flushStore();
      ctx.ses.flushStorageData();
      ctx.sessionStore.flush(ctx.windows);
    });
    await p.close();
    return { step, version: p.info.version, webBrain: p.info.webBrain, levelOnOpen: expected, passed: true };
  }
  function replaceExtension(src) {
    fs.rmSync(extension, { recursive: true, force: true });
    fs.cpSync(src, extension, { recursive: true });
  }
  try {
    const results = [];
    replaceExtension(original);
    results.push(await check(true, 'seed', null));
    replaceExtension(path.resolve(__dirname, '../../../../src/chrome'));
    results.push(await check(false, 'upgrade', 'standard'));
    results.push(await check(false, 'restart', 'strict'));
    replaceExtension(original);
    results.push(await check(true, 'rollback', 'strict'));
    replaceExtension(path.resolve(__dirname, '../../../../src/chrome'));
    results.push(await check(false, 'reopen', 'strict'));
    console.log(JSON.stringify(results, null, 2));
  } finally { await l.finish(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
