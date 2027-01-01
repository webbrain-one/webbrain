// Smoke test installed extension origins, CSP/AudioWorklet and the exact
// loopback headers, without asking for a real microphone or a cloud key.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { BidiSession } from '../src/firefox-companion/session.mjs';
import { firefoxBinary } from './firefox-binary.mjs';

const realPort = Number(process.env.TEST_SPEECH_PORT || 0);
const sample = realPort ? (await readFile(process.env.TEST_SPEECH_WAV)).toString('base64') : '';
const requests = [];
const secret = randomBytes(32).toString('hex');
const mac = input => createHmac('sha256', secret).update(input).digest('hex');
const server = createServer(async (req, res) => {
  if (req.url === '/v1/voice/commands') {
    const nonce = req.headers['x-webbrain-voice-nonce'];
    assert.match(nonce, /^[a-f0-9]{32}$/);
    assert.equal(req.headers['x-webbrain-voice-mac'], mac('poll:' + nonce));
    const body = JSON.stringify({ type: 'ask', text: 'Özetle' });
    res.setHeader('X-WebBrain-Voice-MAC', mac('reply:' + nonce + ':' + body));
    res.end(body);
    return;
  }
  const chunks = [];
  for await (const data of req) chunks.push(data);
  requests.push({ url: req.url, client: req.headers['x-webbrain-client'],
    site: req.headers['sec-fetch-site'], origin: req.headers.origin, size: Buffer.concat(chunks).length });
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(req.method === 'GET'
    ? { ready: true, model: 'whisper-large-v3-turbo' } : { text: 'fixture' }));
});
if (!realPort) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = 'http://127.0.0.1:' + (realPort || server.address().port);

// This function runs in the actual extension page.
async function probe({ address, sample, secret }) {
  const { capture, localSpeech, transcribe } = await import('/src/ui/dictation-audio.js');
  const signal = AbortSignal.timeout(120000);
  const target = await localSpeech(address, signal);
  const start = performance.now();
  let chunks = [];
  if (sample) {
    const wav = Uint8Array.from(atob(sample), c => c.charCodeAt(0));
    chunks = [new Int16Array(wav.buffer, 44)];
  } else {
    const ctx = new AudioContext();
    const out = ctx.createMediaStreamDestination();
    const oscillator = ctx.createOscillator();
    oscillator.connect(out);
    oscillator.start();
    await ctx.resume();
    const source = capture(out.stream, target.rate, chunk => chunks.push(chunk), () => {});
    await source.ready;
    await new Promise(resolve => setTimeout(resolve, 450));
    await source.flush();
    source.close();
    await ctx.close();
    if (!chunks.some(chunk => chunk.some(value => value !== 0))) throw Error('missing samples');
  }
  const transcript = await transcribe(target, chunks, signal);
  if (sample ? !/country/i.test(transcript) : transcript !== 'fixture') throw Error('wrong transcript');
  if (!sample) {
    const { pollCommand } = await import('/src/voice-commands.js');
    const { installVoiceReview } = await import('/src/ui/voice-review.js');
    const command = await pollCommand(address, secret, signal);
    let receive, approved, activate, changed, available = true, canAct = true;
    let approve = (...args) => { approved = args.join(' '); };
    const api = {
      runtime: { id: 'fixture', onMessage: { addListener: fn => { receive = fn; } } },
      storage: { onChanged: { addListener: fn => { changed = fn; } } },
      tabs: {
        onActivated: { addListener: fn => { activate = fn; } },
        onUpdated: { addListener() {} },
        query: async () => [{ id: 42 }],
      },
    };
    installVoiceReview({ api, t: key => key, tabId: () => 42, available: () => available,
      canAct: async () => canAct, approve: (...args) => approve(...args) });
    const msg = { type: 'voice_review', text: command.text, mode: command.type, tabId: 42 };
    const dialog = () => document.querySelector('dialog.voice-review');
    receive(msg, { id: 'fixture', tab: {} });
    if (dialog()) throw Error('unexpected review from content script');
    if (receive(msg, { id: 'fixture' }) !== undefined) throw Error('legacy review claimed response channel');
    if (!dialog()?.open || approved) throw Error('missing voice review');
    const closed = new Promise(resolve => dialog().addEventListener('close', resolve, { once: true }));
    activate();
    await closed;
    if (dialog() || approved) throw Error('stale review');
    receive(msg, { id: 'fixture' });
    const draft = dialog().querySelector('textarea');
    if (draft.value !== 'Özetle') throw Error('wrong review text');
    const send = dialog().querySelector('button:last-child');
    const query = api.tabs.query;
    let finishQuery;
    api.tabs.query = () => new Promise(resolve => { finishQuery = resolve; });
    const original = send.onclick();
    draft.value += ' lütfen';
    draft.dispatchEvent(new Event('input'));
    finishQuery([{ id: 42 }]);
    await original;
    if (approved || !dialog()?.open || send.disabled) throw Error('sent superseded voice request');
    api.tabs.query = query;
    const legacyClosed = new Promise(resolve => dialog().addEventListener('close', resolve, { once: true }));
    await dialog().querySelector('button:last-child').onclick();
    await legacyClosed;
    if (approved !== '42 ask Özetle lütfen') throw Error('wrong approved request');

    const live = { ...msg, waitForReview: true };
    const sender = { id: 'fixture' };
    const ignore = (message, source = sender) => {
      let replied = false;
      if (receive(message, source, () => { replied = true; }) !== undefined || replied || dialog()) {
        throw Error('ineligible panel claimed a voice review');
      }
    };
    ignore(live, { ...sender, tab: {} });
    ignore({ ...live, text: '/dev' });
    ignore({ ...live, tabId: 43 });
    available = false;
    ignore(live);
    available = true;
    const open = (mode = 'ask') => {
      const replies = [];
      let finish;
      const result = new Promise(resolve => { finish = resolve; });
      const waiting = receive({ ...live, mode }, sender, reply => {
        replies.push(reply);
        finish(dialog() ? undefined : reply.reviewed);
      });
      const review = dialog();
      if (waiting !== true || !review?.open) throw Error('missing live voice review');
      const closed = new Promise(resolve => review.addEventListener('close', resolve, { once: true }));
      return {
        replies, closed, send: () => review.querySelector('button:last-child').onclick(),
        cancel: () => review.querySelector('button').click(),
        async expect(expected) {
          const timeout = new Promise(resolve => setTimeout(resolve, 3000));
          if (await Promise.race([result, timeout]) !== expected || replies.length !== 1
              || replies[0].reviewed !== expected || dialog()) throw Error('incorrect voice review response');
        },
      };
    };

    // The native close event can come before or after the submit promise.
    let accept, calls = 0;
    approve = () => { ++calls; return new Promise(resolve => { accept = resolve; }); };
    const first = open();
    first.send();
    first.send();
    await first.closed;
    if (calls !== 1 || first.replies.length) throw Error('duplicate submission or early review receipt');
    ignore(live);
    accept(true);
    await first.expect(true);
    approve = () => true;
    const second = open('act');
    await second.send();
    if (second.replies.length) throw Error('replied before native close');
    await second.expect(true);

    const cancelled = open();
    cancelled.cancel();
    await cancelled.expect(false);
    canAct = false;
    const denied = open('act');
    await denied.send();
    await denied.expect(false);
    canAct = true;

    // An expired review cannot submit when its pending tab lookup resumes.
    let expire, expired;
    const timer = window.setTimeout;
    try {
      window.setTimeout = (fn, ms) => {
        if (ms !== 60000) return timer(fn, ms);
        expire = fn;
        return 0;
      };
      expired = open();
    } finally { window.setTimeout = timer; }
    api.tabs.query = () => new Promise(resolve => { finishQuery = resolve; });
    approve = () => { ++calls; return true; };
    const delayed = expired.send();
    expire();
    await expired.expect(false);
    finishQuery([{ id: 42 }]);
    await delayed;
    if (calls !== 1) throw Error('expired review was submitted');
    api.tabs.query = query;

    approve = () => false;
    const rejected = open();
    await rejected.send();
    await rejected.expect(false);
    approve = () => { throw Error('submission failed'); };
    const failed = open();
    await failed.send();
    await failed.expect(false);
    for (const invalidate of [activate, () => changed({ voicePairingKey: {} }),
      () => { available = false; }, () => { api.tabs.query = async () => [{ id: 43 }]; }]) {
      approve = () => new Promise(resolve => { accept = resolve; });
      const stale = open();
      stale.send();
      await stale.closed;
      invalidate();
      accept(true);
      await stale.expect(false);
      available = true;
      api.tabs.query = query;
    }
  }
  return Math.round(performance.now() - start);
}

async function chromeCheck() {
  const path = resolve('src/chrome');
  const context = await chromium.launchPersistentContext('', { headless: true, channel: 'chromium',
    args: ['--autoplay-policy=no-user-gesture-required', '--disable-extensions-except=' + path, '--load-extension=' + path] });
  try {
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    await page.goto(new URL('/src/ui/settings.html', worker.url()).href);
    console.log('Chromium extension, ms', await page.evaluate(probe, { address, sample, secret }));
  } finally { await context.close(); }
}

async function firefoxCheck() {
  const profile = await mkdtemp(join(tmpdir(), 'wb-voice-fx-'));
  const firefox = spawn((await firefoxBinary()).binary, ['--headless', '--remote-allow-system-access',
    '--no-remote', '--profile', profile, '--remote-debugging-port', '0'], { env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' }, stdio: ['ignore', 'ignore', 'pipe'] });
  const session = new BidiSession();
  try {
    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Firefox BiDi timeout')), 20000);
      firefox.stderr.on('data', data => {
        const match = data.toString().match(/WebDriver BiDi listening on ws:..127.0.0.1:(\d+)/);
        if (match) { clearTimeout(timer); resolve(Number(match[1])); }
      });
      firefox.on('error', reject);
    });
    await session.connect(port);
    await session.send('webExtension.install', { extensionData: { type: 'path', path: resolve('src/firefox') } });
    let tab;
    for (let i = 0; i < 80 && !tab; ++i) {
      const tree = await session.send('browsingContext.getTree', {});
      tab = tree.contexts.find(item => item.url.startsWith('moz-extension://'));
      if (!tab) await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.ok(tab);
    const result = await session.send('script.evaluate', { target: { context: tab.context },
      expression: '(' + probe.toString() + ')(' + JSON.stringify({ address, sample, secret }) + ')', awaitPromise: true });
    if (result.type === 'exception') throw Error(result.exceptionDetails.text.slice(0, 400));
    console.log('Firefox extension, ms', result.result.value);
  } finally {
    await session.close().catch(() => {});
    if (firefox.exitCode === null && !firefox.signalCode) {
      await new Promise(resolve => { firefox.once('exit', resolve); firefox.kill(); });
    }
    await rm(profile, { recursive: true, force: true });
  }
}

try {
  await chromeCheck();
  await firefoxCheck();
  if (!realPort) {
    assert.equal(requests.length, 4);
    for (const r of requests) {
      assert.equal(r.client, 'extension');
      if (r.url.endsWith('transcriptions')) {
        assert.ok(r.size > 3200);
        assert.match(r.origin || '', /^(chrome|moz)-extension:/);
      }
    }
  }
} finally {
  if (!realPort) server.close();
}
