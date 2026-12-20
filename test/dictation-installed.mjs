// Smoke test installed extension origins, CSP/AudioWorklet and the exact
// loopback headers, without asking for a real microphone or a cloud key.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { BidiSession } from '../src/firefox-companion/session.mjs';
import { firefoxBinary } from './firefox-binary.mjs';

const realPort = Number(process.env.TEST_SPEECH_PORT || 0);
const sample = realPort ? (await readFile(process.env.TEST_SPEECH_WAV)).toString('base64') : '';
const requests = [];
const server = createServer(async (req, res) => {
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
async function probe({ address, sample }) {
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
    console.log('Chromium extension, ms', await page.evaluate(probe, { address, sample }));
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
      expression: '(' + probe.toString() + ')(' + JSON.stringify({ address, sample }) + ')', awaitPromise: true });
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
