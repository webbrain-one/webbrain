'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { once } = require('node:events');
const { createInterface } = require('node:readline');
const { lab, storage } = require('./lab.cjs');
const agent = require('./agent.cjs');

async function mcp(page, name, url) {
  const socket = net.createConnection(await page.main(() => globalThis.lab.ctx.mcp.socketPath));
  const lines = createInterface({ input: socket });
  async function call(id, method, params) {
    const response = once(lines, 'line', { signal: AbortSignal.timeout(8000) });
    socket.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    const message = JSON.parse((await response)[0]);
    assert.equal(message.error, undefined);
    return message.result;
  }
  try {
    await call(1, 'initialize', { clientInfo: { name } });
    const tabs = await call(2, 'tools/call', { name: 'tabs_list' });
    const sites = JSON.parse(tabs.content[0].text).tabs.map(t => t.url).filter(u => u.startsWith('https://shop.alpha.test:'));
    assert.deepEqual(sites, [url]);
  } finally {
    lines.close();
    socket.destroy();
  }
}

async function run() {
  const l = await lab();
  const settings = (profile, privacyLevel) => ({ startCompanion: false, checkUpdates: false, layoutChosen: true,
    privacyLevel, mcpEnabled: true, mcpApprovedClients: { [profile]: { decision: 'allow' } } });
  try {
    const root = l.profile(settings('home', 'enhanced'));
    const home = await l.launch(root);
    await home.go('murshid://settings/');
    const id = await home.js('murshid.profiles("create",{name:"Work"}).then(r=>r.profiles.find(p=>p.name==="Work").id)');
    assert.match(id, /^[0-9a-f]{12}$/);
    const workFolder = path.join(root, 'profiles', id);
    fs.mkdirSync(workFolder, { recursive: true });
    fs.writeFileSync(path.join(workFolder, 'murshid-settings.json'), JSON.stringify(settings('work', 'strict')));
    const work = await l.launch(root, { id });
    const a = l.sites.a;
    const pages = [home, work];
    const names = ['home', 'work'];
    const both = fn => Promise.all(pages.map((page, i) => fn(page, names[i])));
    await both(async (page, name) => {
      await page.go(a + '/' + name);
      await mcp(page, name, a + '/' + name);
      assert.deepEqual(await page.js('(' + storage + ')("' + name + '")'), { idb: null, local: null });
      await page.js('document.cookie="profile=' + name + ';secure;path=/"');
    });
    const ready = Promise.withResolvers();
    let arrivals = 0;
    const rendezvous = () => {
      if (++arrivals === 2) ready.resolve();
      return ready.promise;
    };
    const tasks = await both((p, name) => agent(p, a, name, rendezvous));
    assert.equal(arrivals, 2);
    // Exercise the browser MCP typing path separately from WebBrain's tool.
    await both(async (p, name) => {
      await p.js('scrollTo(0,0);document.querySelector("#note").oninput=e=>window.trustedEdit=e.isTrusted;true');
      await p.main(async (_, text) => {
        const { ctx, tab } = globalThis.lab;
        await ctx.mcp.callTool('page_type', { tabId: tab.id, selector: '#note', clear: true, text });
      }, name + ' · İstanbul 🌍');
      assert.deepEqual(await p.js('[document.querySelector("#note").value,window.trustedEdit]'), [name + ' · İstanbul 🌍', true]);
    });
    await home.main((_, a) => {
      const { ctx } = globalThis.lab;
      ctx.privacy.change(ctx.ses, 'saved', a);
      ctx.privacy.change(ctx.ses, 'level', 'standard');
    }, a);
    await both(async (p, name) => {
      const personal = name === 'home';
      const state = await p.main(() => {
        const { ctx, tab } = globalThis.lab;
        return { ...ctx.privacy.snapshot(ctx.ses), rtc: tab.wc.getWebRTCIPHandlingPolicy(),
          clients: Object.keys(ctx.settings.get('mcpApprovedClients')) };
      });
      assert.deepEqual(state.clients, [name]);
      assert.equal(state.level, personal ? 'standard' : 'strict');
      assert.equal(state.rtc, personal ? 'default' : 'disable_non_proxied_udp');
      assert.deepEqual(state.saved, personal ? [a] : []);
      assert.deepEqual(await p.js('(' + storage + ')()'), { idb: name, local: name });
      assert.equal(await p.js('document.cookie'), 'profile=' + name);
    });
    console.log(JSON.stringify({ simultaneous: true, mcp: true, trustedTyping: true, isolation: true, tasks }, null, 2));
  } finally { await l.finish(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
