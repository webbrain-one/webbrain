import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dispatchVoiceCommand, installVoiceCommands, pollCommand, validVoiceCommand } from '../src/chrome/src/voice-commands.js';

test('voice routes and review UI stay identical between builds', async () => {
  for (const file of ['voice-commands.js', 'ui/voice-review.js', 'ui/dictation-audio.js', 'ui/dictation.js']) {
    const source = browser => readFile('src/' + browser + '/src/' + file, 'utf8');
    assert.equal(await source('chrome'), await source('firefox'));
  }
});

test('poll authenticates both directions and rejects a stale response or unknown command', async t => {
  const key = randomBytes(32).toString('hex');
  const mac = message => createHmac('sha256', key).update(message).digest('hex');
  const origin = 'http://127.0.0.1:8327';
  const real = globalThis.fetch;
  let mode = 'normal', signature;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, origin + '/v1/voice/commands');
    assert.equal(options.redirect, 'error');
    assert.ok(!JSON.stringify(options).includes(key));
    const nonce = options.headers['X-WebBrain-Voice-Nonce'];
    assert.match(nonce, /^[0-9a-f]{32}$/);
    assert.equal(options.headers['X-WebBrain-Voice-MAC'], mac('poll:' + nonce));
    if (mode === 'none') return new Response(null, { status: 204 });
    const raw = JSON.stringify({ type: mode === 'unknown' ? 'shell' : 'ask', text: 'Fiyat nedir?' });
    if (mode !== 'replay') signature = mac('reply:' + nonce + ':' + raw);
    return new Response(raw, { headers: { 'X-WebBrain-Voice-MAC': signature } });
  };
  t.after(() => { globalThis.fetch = real; });
  const poll = () => pollCommand(origin, key, AbortSignal.timeout(1000));
  assert.equal((await poll()).text, 'Fiyat nedir?');
  mode = 'replay';
  await assert.rejects(poll(), /invalid response/);
  mode = 'unknown';
  await assert.rejects(poll(), /unsupported/);
  mode = 'none';
  assert.equal(await poll(), null);
  await assert.rejects(pollCommand('https://not-local.example', key));
});

test('only bounded fixed actions can run immediately, never in private or unfocused windows', async () => {
  const win = { id: 5, focused: true, type: 'normal' };
  const calls = [];
  const api = {
    windows: { getLastFocused: async () => win },
    tabs: {
      query: async () => [{ id: 2, active: true, url: 'https://example.com' }, { id: 3, hidden: true }, { id: 4 }],
      update: (...args) => calls.push(args),
    },
    scripting: { executeScript: options => calls.push([options.target.tabId, ...options.args]) },
    runtime: { sendMessage: options => calls.push(options) },
  };
  const controller = new AbortController();
  const run = (type, text = '') => dispatchVoiceCommand(api, { type, text }, controller.signal);
  await run('prev_tab');
  await run('scroll_up');
  await run('act', 'summarize this page');
  assert.deepEqual(calls, [[4, { active: true }], [2, -1],
    { type: 'voice_review', mode: 'act', tabId: 2, text: 'summarize this page' }]);
  calls.length = 0;
  for (const text of [' /allow-api', '/dev', 'x\ny', 'x'.repeat(4001), '']) {
    assert.equal(validVoiceCommand({ type: 'act', text }), false);
  }
  await run('click');
  await run('scroll_down', 'injected');
  win.incognito = true;
  await run('next_tab');
  win.incognito = false;
  win.focused = false;
  await run('scroll_up');
  win.focused = true;
  controller.abort();
  await run('next_tab');
  assert.deepEqual(calls, []);
});

test('Live Ask and Act hold the next authenticated poll until the panel finishes review', { timeout: 4000 }, async t => {
  const key = randomBytes(32).toString('hex');
  const mac = message => createHmac('sha256', key).update(message).digest('hex');
  const original = globalThis.fetch;
  const polls = [], reviews = [];
  let configure, enabled = true;
  const api = {
    windows: { getLastFocused: async () => ({ id: 1, focused: true, type: 'normal' }) },
    tabs: { query: async () => [{ id: 42, active: true }] },
    runtime: {
      sendMessage: message => new Promise(resolve => reviews.push({ message, resolve })),
    },
    storage: {
      local: { get: async () => ({ voicePairingKey: key, voiceInputEnabled: enabled }) },
      onChanged: { addListener: handler => { configure = handler; } },
    },
    alarms: { onAlarm: { addListener() {} }, create() {}, clear() {} },
  };
  t.after(() => {
    enabled = false;
    configure({ voiceInputEnabled: {} }, 'local');
    globalThis.fetch = original;
  });
  globalThis.fetch = async (url, { headers, signal }) => {
    const nonce = headers['X-WebBrain-Voice-Nonce'];
    const receipt = headers['X-WebBrain-Voice-Review'];
    polls.push({ nonce, receipt, signature: headers['X-WebBrain-Voice-MAC'] });
    if (polls.length > 2) return new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
    const raw = JSON.stringify({ type: polls.length === 1 ? 'ask' : 'act', text: 'test', review: nonce });
    return new Response(raw, { headers: { 'X-WebBrain-Voice-MAC': mac('reply:' + nonce + ':' + raw) } });
  };
  const wait = async check => {
    for (let i = 0; i < 150 && !check(); ++i) await new Promise(resolve => setTimeout(resolve, 5));
    assert.ok(check());
  };
  installVoiceCommands(api);
  await wait(() => reviews.length === 1);
  assert.equal(reviews[0].message.waitForReview, true);
  assert.equal(reviews[0].message.mode, 'ask');
  assert.equal(polls.length, 1);
  reviews[0].resolve({ reviewed: true });
  await wait(() => reviews.length === 2);
  assert.equal(reviews[1].message.mode, 'act');
  assert.equal(polls.length, 2);
  reviews[1].resolve({ reviewed: false });
  await wait(() => polls.length === 3);
  assert.equal(polls[0].receipt, undefined);
  for (const [i, outcome] of [[1, 'ready'], [2, 'stopped']]) {
    const { nonce, receipt, signature } = polls[i];
    assert.equal(receipt, polls[i - 1].nonce + ':' + outcome);
    assert.equal(signature, mac('poll:' + nonce + ':' + receipt));
  }
});
