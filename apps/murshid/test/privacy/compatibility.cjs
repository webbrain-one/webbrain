'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { lab, delay } = require('./lab.cjs');

// No public IdP, card processor, CAPTCHA service or media device is contacted.
async function call() {
  const a = new RTCPeerConnection({ iceServers: [] });
  const b = new RTCPeerConnection({ iceServers: [] });
  const canvas = document.createElement('canvas');
  const stream = canvas.captureStream(5);
  a.addTrack(stream.getVideoTracks()[0], stream);
  const channel = a.createDataChannel('conference');
  const connected = new Promise(resolve => { channel.onopen = () => resolve(true); });
  // Send complete descriptions so no early candidate is lost before its
  // peer has a remote description. Keep all address data inside the page.
  async function gather(peer, description) {
    const done = new Promise(resolve => {
      peer.onicecandidate = ({ candidate }) => { if (!candidate) resolve(); };
    });
    await peer.setLocalDescription(description);
    await Promise.race([done, new Promise(r => setTimeout(r, 1500))]);
  }
  try {
    await gather(a, await a.createOffer());
    await b.setRemoteDescription(a.localDescription);
    await gather(b, await b.createAnswer());
    await a.setRemoteDescription(b.localDescription);
    canvas.getContext('2d').fillRect(0, 0, 64, 64);
    return { videoNegotiated: b.getReceivers().some(r => r.track.kind === 'video'),
      directDataChannel: await Promise.race([connected, new Promise(r => setTimeout(() => r(false), 3000))]) };
  } finally {
    stream.getTracks().forEach(t => t.stop());
    a.close();
    b.close();
  }
}

async function exercise(l, level) {
  const { a, b, widget } = l.sites;
  const old = level === 'old';
  const p = await l.launch(l.profile(old ? {} : { privacyLevel: level }), { old });
  const result = { level };
  const header = url => l.requests.findLast(r => r.url === url)?.headers;
  const wait = async condition => {
    for (let i = 0; i < 100; i++) {
      if (await condition()) return;
      await delay(50);
    }
    throw Error('Timed out waiting for ' + condition);
  };
  const click = (x, y) => p.main(async (_, point) => {
    const { tab, w } = globalThis.lab;
    w.selectTab(tab);
    tab.wc.focus();
    const d = tab.wc.debugger;
    d.attach();
    try {
      for (const type of ['mousePressed', 'mouseReleased'])
        await d.sendCommand('Input.dispatchMouseEvent', { ...point, type, button: 'left', clickCount: 1 });
    } finally { d.detach(); }
  }, { x, y });
  try {
    await p.go(a + '/seed');
    for (const [kind, provider] of [['googleStyle', b], ['microsoftStyle', widget]]) {
      await p.go(provider + '/seed');
      await p.go(a + '/signin');
      const entry = '/authorize/' + kind;
      const dest = '/callback/' + kind + '?state=demo';
      await p.js('location.assign(' + JSON.stringify(provider + entry) + ');true', true);
      await wait(() => p.main((_, url) => globalThis.lab.tab.wc.getURL() === url && !globalThis.lab.tab.wc.isLoading(), a + dest));
      assert.ok(header(entry).cookie.includes('account=fixture') && header(dest).cookie.includes('account=fixture'));
      result[kind] = true;
    }

    await p.go(a + '/cart');
    await p.js('location.assign(' + JSON.stringify(b + '/checkout') + ');true', true);
    await wait(() => p.main((_, url) => globalThis.lab.tab.wc.getURL() === url && !globalThis.lab.tab.wc.isLoading(), b + '/checkout'));
    await p.js('document.forms[0].requestSubmit()', true);
    await wait(() => p.main((_, url) => globalThis.lab.tab.wc.getURL() === url && !globalThis.lab.tab.wc.isLoading(), a + '/receipt'));
    assert.ok(header('/sandbox').cookie.includes('account=fixture') && header('/receipt').cookie.includes('account=fixture'));
    result.checkout = true;

    await p.js('window.sample=null;const f=document.createElement("iframe");f.style="position:fixed;inset:0;border:0";' +
      'window.onmessage=e=>{if(e.source===f.contentWindow)sample=e.data};f.src=' + JSON.stringify(widget + '/challenge') +
      ';document.body.append(f);new Promise(r=>f.onload=()=>r(true))');
    await delay(200);
    await click(28, 29);
    await wait(() => p.js('sample?.checked && sample.trusted'));
    result.embeddedCheckbox = true;
    await p.go(a + '/editor');
    await p.js('const note=document.querySelector("#note");note.value="saved";localStorage.note=note.value');
    await p.go(a + '/editor');
    assert.equal(await p.js('localStorage.note'), 'saved');
    result.editor = true;
    const file = path.join(l.root, 'sample.txt');
    fs.writeFileSync(file, 'sample-file');
    await p.main(async (_, file) => {
      const d = globalThis.lab.tab.wc.debugger;
      d.attach();
      try {
        const { root } = await d.sendCommand('DOM.getDocument');
        const { nodeId } = await d.sendCommand('DOM.querySelector', { nodeId: root.nodeId, selector: '#file' });
        await d.sendCommand('DOM.setFileInputFiles', { nodeId, files: [file] });
      } finally { d.detach(); }
    }, file);
    assert.equal(await p.js('const data=new FormData();data.append("sample",document.getElementById("file").files[0]);' +
      'fetch("/upload",{method:"POST",body:data}).then(r=>r.text())'), 'received');
    result.upload = true;
    const saved = path.join(l.root, level + '.txt');
    await p.main(async ({ app }, { url, dir, filename }) => {
      app.setPath('downloads', dir);
      const { ctx, tab } = globalThis.lab;
      await ctx.downloads.start({ url, filename }, tab.wc);
    }, { url: a + '/download', dir: l.root, filename: path.basename(saved) });
    await wait(() => fs.existsSync(saved) && fs.readFileSync(saved, 'utf8') === 'sample-file');
    result.download = true;
    result.rtc = await p.js('(' + call + ')()');
    return result;
  } finally { await p.close(); }
}

async function run() {
  const l = await lab();
  try {
    const results = [];
    if (process.env.MURSHID_013) results.push(await exercise(l, 'old'));
    for (const level of ['standard', 'enhanced', 'strict']) results.push(await exercise(l, level));
    console.log(JSON.stringify(results, null, 2));
  } finally { await l.finish(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
