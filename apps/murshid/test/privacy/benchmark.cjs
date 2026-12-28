'use strict';

const assert = require('node:assert/strict');
const { lab, storage } = require('./lab.cjs');
const agent = require('./agent.cjs');

async function sample(p) {
  return p.main(({ app }) => {
    const metrics = app.getAppMetrics();
    return { cpu: metrics.reduce((n, m) => n + m.cpu.cumulativeCPUUsage, 0),
      rss: Math.round(metrics.reduce((n, m) => n + m.memory.workingSetSize, 0) / 1024) };
  });
}

async function embed(p, src) {
  return p.js('new Promise((resolve,reject)=>{ const frame = document.createElement("iframe");' +
    'addEventListener("message", e=>{if (e.source===frame.contentWindow) resolve(e.data)});' +
    'frame.src=' + JSON.stringify(src) + ';document.body.append(frame);setTimeout(()=>reject(Error("No frame")),4000) })');
}

async function probe(l, p) {
  const { a, b, widget, analytics, tracker } = l.sites;
  l.requests.length = 0;
  const header = url => l.requests.find(r => r.url === url)?.headers;
  await p.go(widget + '/seed');
  await p.js('(' + storage + ')("first")');
  await p.go(a + '/private?query=sample');
  const first = await embed(p, widget + '/frame/a');
  const get = url => p.js('fetch(' + JSON.stringify(url) +
    ', {mode:"no-cors",credentials:"include",referrerPolicy:"unsafe-url"}).then(()=>true,()=>false)');
  assert.ok(await get(widget + '/echo'));
  assert.ok(await get(a + '/same'));
  await get(analytics + '/sample');
  await get(tracker + '/ad.js');
  const rtc = await p.js('(' + (async () => {
    const pc = new RTCPeerConnection({ iceServers: [] });
    pc.createDataChannel('lab');
    const hosts = [];
    const done = new Promise(resolve => {
      pc.onicecandidate = ({ candidate }) => {
        if (!candidate) resolve();
        else if (candidate.type === 'host') hosts.push(candidate.address?.endsWith('.local') ? 'mdns' : 'numeric');
      };
    });
    await pc.setLocalDescription(await pc.createOffer());
    await Promise.race([done, new Promise(r => setTimeout(r, 1200))]);
    pc.close();
    return { hostTypes: [...new Set(hosts)], count: hosts.length };
  }) + ')()');
  rtc.policy = await p.main(() => globalThis.lab.tab.wc.getWebRTCIPHandlingPolicy?.() || 'unsupported');
  await p.main((_, site) => {
    const { ctx } = globalThis.lab;
    for (const kind of ['geolocation', 'notifications']) ctx.permissions.setDecision(site + ' ' + kind, true);
  }, a);
  const permissions = await p.js('Promise.all(["geolocation","notifications","window-management"].map(async name=>' +
    '[name,await navigator.permissions.query({name}).then(x=>x.state,()=>"unsupported")])).then(Object.fromEntries)');
  permissions.notificationRequest = await p.js('Notification.requestPermission()', true);
  await p.go(b + '/news');
  const second = await embed(p, widget + '/frame/b');
  await p.go(widget + '/return');
  const top = await p.js('(' + storage + ')()');
  const has = (url, key) => header(url)?.cookie?.includes(key + '=fixture') || false;
  const hints = url => Boolean(header(url)?.['sec-ch-ua-arch']);
  const ref = header('/echo')?.referer;
  return {
    blocked: { shipped: !header('/ad.js'), metrics: !header('/sample') },
    cookies: { sentToFrame: has('/frame/a', 'account'), sentToFetch: has('/echo', 'account'),
      receivedFromFrame: has('/return', 'embed'), retainedFirstParty: has('/return', 'account') },
    storage: { first, second, top }, rtc, permissions,
    referrer: !ref ? 'none' : ref === a + '/' ? 'origin' : 'full',
    hints: { cross: hints('/echo'), same: hints('/same') },
    gpc: header('/same')?.['sec-gpc'] === '1',
  };
}

async function trial(l, label, mode, round) {
  const baseline = ['old', 'source'].includes(label);
  const folder = l.profile(baseline ? {} : { privacyLevel: label });
  const p = await l.launch(folder, { old: label === 'old', mode });
  try {
    const before = await sample(p);
    const loads = [];
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      await p.go(l.sites.a + '/load' + i);
      loads.push(Math.round(performance.now() - start));
    }
    const exposure = await probe(l, p);
    const after = await sample(p);
    await p.go(l.sites.a + '/read');
    const task = mode === 'active' ? await agent(p, l.sites.a) : null;
    const perf = { startupMs: p.startupMs, loadMs: loads, workingSetMiB: after.rss, cpuMs: Math.round((after.cpu - before.cpu) * 1000) };
    return { label, mode, round, ...p.info, exposure, perf, task };
  } finally { await p.close(); }
}

async function run() {
  const l = await lab();
  try {
    const levels = process.argv.slice(2);
    assert.ok(levels.length);
    const modes = process.env.MODES?.split(',') || ['off', 'idle', 'active'];
    for (let i = 0; i < Number(process.env.ROUNDS || 3); i++) {
      for (const mode of modes) {
        for (let j = 0; j < levels.length; j++) {
          const label = levels[(i + j) % levels.length];
          console.error('Trial', i + 1, mode, label);
          console.log(JSON.stringify(await trial(l, label, mode, i + 1)));
        }
      }
    }
  } finally { await l.finish(); }
}

if (require.main === module) run().catch(e => { console.error(e); process.exitCode = 1; });
module.exports = { probe, embed };
