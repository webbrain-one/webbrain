import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { dictationEngineFor, speechDestination, speechHeaders, wav } from '../src/chrome/src/ui/dictation-audio.js';

test('TinyASR is the default, separate from grants and earlier custom provider choices', () => {
  const transcriptionModel = { baseUrl: 'https://stt.example', model: 'speech' };
  assert.equal(dictationEngineFor({}), 'tinyasr');
  assert.equal(dictationEngineFor({ dictationPermission: speechDestination(null).url }), 'tinyasr');
  assert.equal(dictationEngineFor({ transcriptionModel }), 'auto');
  assert.equal(dictationEngineFor({ dictationEngine: 'invalid' }), 'tinyasr');
  for (const dictationEngine of ['companion', 'auto', 'tinyasr', 'browser']) {
    assert.equal(dictationEngineFor({ dictationEngine, transcriptionModel }), dictationEngine);
  }
});

test('speech credentials stay scoped, malformed overrides fail closed', () => {
  const target = speechDestination({ baseUrl: 'http://localhost:3030', model: 'whisper', apiKey: 'private' });
  assert.equal(target.url, 'http://localhost:3030/v1/audio/transcriptions');
  assert.deepEqual(speechHeaders(target), { Authorization: 'Bearer private' });
  for (const baseUrl of ['https://u:p@host', 'http://host', 'file:///tmp', '/x', 'https://host?api_key=x']) {
    assert.throws(() => speechDestination({ baseUrl, model: 'x' }));
  }
  const cloud = speechDestination(null);
  assert.throws(() => speechHeaders(cloud));
  assert.deepEqual(speechHeaders({ ...cloud, device: 'uuid' }), {
    'X-WebBrain-Client': 'extension', 'X-WebBrain-Device-Id': 'uuid', 'X-WebBrain-Audio-Consent': '1',
  });
});

test('WAV has an exact canonical length and sample count', async () => {
  const bytes = Buffer.from(await wav([new Int16Array([1, -3]), new Int16Array(2398)], 24000).arrayBuffer());
  assert.equal(bytes.length, 4844);
  assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
  assert.equal(bytes.readUInt32LE(24), 24000);
  assert.equal(bytes.readUInt32LE(40), 4800);
  assert.equal(bytes.readInt16LE(46), -3);
});

// Real audio graphs, generated tone only. No microphone or network upstream.
for (const [name, engine] of Object.entries({ chrome: chromium, firefox })) {
  test(name + ' records, requests consent and inserts only a finished transcript', async t => {
    const modules = new Map();
    for (const file of [
      'ui/dictation.js', 'ui/dictation-audio.js', 'ui/dictation-worklet.js',
      'ui/dictation-live.js', 'ui/dictation-preview.js',
      'providers/provider-compatibility.js', 'providers/deepseek-config.js',
      ...(name === 'chrome' ? ['offscreen/dictation-host.js', 'ui/locales/dictation-copy.mjs'] : []),
    ]) {
      const url = '/src/' + name + '/src/' + file;
      modules.set(url, await readFile('.' + url));
    }
    // Exercise real capture and routing without downloading speech models.
    modules.set('/src/' + name + '/src/tinyasr/client.js', `
      export const supportedLanguages = ['tr', 'en'];
      export async function transcribeTiny(samples, language, signal, progress) {
        if (!(samples instanceof Float32Array) || samples.length < 1600
            || !samples.some(value => value > 0.1) || samples.some(value => Math.abs(value) > 1)
            || stream.active) throw new Error('invalid capture');
        window.localLanguage = language;
        window.localSignal = signal;
        progress({ stage: 'detect' });
        progress({ stage: 'download', language: 'tr', percent: 54 });
        await new Promise(resolve => { window.ready = resolve; });
        progress({ stage: 'transcribe', language: 'tr' });
        if (window.failure) throw new Error(window.failure);
        return '  Sesli not  ';
      }
    `);
    const server = createServer((req, res) => {
      if (req.url === '/') {
        res.setHeader('Content-Type','text/html');
        return res.end('<button id="mic">mic</button><div id="input-wrapper"><textarea>Draft</textarea></div>');
      }
      if (!modules.has(req.url)) return res.writeHead(404).end();
      res.setHeader('Content-Type', 'text/javascript');
      res.end(modules.get(req.url));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    t.after(() => server.close());
    const origin = 'http://127.0.0.1:' + server.address().port;
    assert.equal((await fetch(origin + '/src/' + name + '/src/ui/settings.js')).status, 404);
    const browser = await engine.launch({ headless: true, ...(name === 'firefox' ? {
      firefoxUserPrefs: { 'media.autoplay.default': 0 },
    } : {}) });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(origin);
    await page.evaluate(async build => {
      const { installDictation } = await import('/src/' + build + '/src/ui/dictation.js');
      const context = new AudioContext();
      const tone = context.createOscillator();
      const out = context.createMediaStreamDestination();
      tone.connect(out);
      tone.start();
      window.calls = [];
      window.errors = [];
      window.data = { companionDictationLanguage: 'tr',
        transcriptionModel: { baseUrl: 'https://stt.example', model: 'speech', apiKey: 'private' } };
      window.recordings = 0;
      navigator.mediaDevices.getUserMedia = async () => {
        ++recordings;
        return window.stream = out.stream.clone();
      };
      window.fetch = async (url, { headers, body, signal }) => {
        const file = body.get('file');
        const binary = new DataView(await file.arrayBuffer());
        calls.push([url, headers.Authorization, body.get('model'), binary.getUint32(24, true), binary.byteLength, body.get('language')]);
        if (window.delay) await new Promise(resolve => { window.complete = resolve; });
        return Response.json({ text: 'Merhaba WebBrain' });
      };
      const api = {
        storage: { local: {
          get: async keys => Object.fromEntries([].concat(keys).map(key => [key, data[key]])),
          set: async obj => Object.assign(data, obj),
        },
          onChanged: { addListener(fn) { window.changed = fn; } } },
        permissions: { getAll: async () => window.grants || {} },
      };
      const input = document.querySelector('textarea');
      const controller = installDictation({
        api, mic, input, tabId: () => 7, onInput() {}, device: async () => 'device',
        t: key => key, report: message => errors.push(message),
      });
      mic.onclick = controller.toggle;
      window.review = controller.reviewConsent;
    }, name);
    const mic = page.locator('#mic');
    await mic.click();
    await page.locator('dialog button').first().click();
    await page.locator('dialog').waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => !!window.stream), false);
    await mic.click();
    await page.locator('dialog button').last().click();
    await page.locator('#mic.listening').waitFor();
    await page.evaluate(() => window.review());
    assert.equal(await page.locator('dialog').count(), 0, 'review must leave an active session alone');
    await page.locator('textarea').fill('Edited');
    await page.waitForTimeout(400);
    await mic.click();
    await page.waitForFunction(() => calls.length === 1 || errors.length);
    assert.deepEqual(await page.evaluate(() => errors), []);
    const [url, key, model, rate, length, language] = await page.evaluate(() => calls[0]);
    assert.equal(url, 'https://stt.example/v1/audio/transcriptions');
    assert.equal(key, 'Bearer private');
    assert.equal(model, 'speech');
    assert.equal(rate, 24000);
    assert.equal(language, null, 'custom endpoints never receive the Companion language');
    assert.ok(length >= 4844);
    await page.waitForFunction(() => document.querySelector('textarea').value === 'Edited Merhaba WebBrain');
    assert.equal(await page.evaluate(() => stream.active), false);
    // A remembered grant in another window cannot bypass an explicit review.
    await page.evaluate(() => { window.review(); window.review(); });
    await page.locator('dialog button').first().click();
    await page.locator('dialog').waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => recordings), 1);
    assert.equal(await page.locator('textarea').inputValue(), 'Edited Merhaba WebBrain');
    await page.evaluate(() => { window.delay = true; });
    await mic.click();
    await page.locator('#mic.listening').waitFor();
    await page.waitForTimeout(400);
    await mic.click();
    await page.waitForFunction(() => !!window.complete);
    await page.keyboard.press('Escape');
    await page.evaluate(() => complete());
    assert.equal(await page.locator('textarea').inputValue(), 'Edited Merhaba WebBrain');
    assert.equal(await page.evaluate(() => stream.active), false);
    // Switch to Compass. A new destination needs a new grant. The mock
    // checks that audio is sent *before* the second click.
    await page.evaluate(() => {
      delete data.transcriptionModel;
      data.dictationEngine = 'auto';
      window.tickets = window.sockets = window.closedSockets = 0;
      window.fetch = async (url, { headers }) => {
        tickets++;
        if (!url.endsWith('/transcriptions/live') || headers.Authorization
            || headers['X-WebBrain-Audio-Consent'] !== '1') throw new Error('wrong upstream');
        return Response.json({ ticket: 'once', max_seconds: 10 });
      };
      window.framesSent = 0;
      window.WebSocket = class {
        readyState = 1;
        constructor(url) {
          sockets++;
          if (url !== 'wss://api.webbrain.one/v1/audio/transcriptions/stream') throw new Error('unexpected');
          setTimeout(() => this.onopen());
        }
        close() { this.readyState = 3; closedSockets++; }
        emit(message) { setTimeout(() => this.onmessage({ data: JSON.stringify(message) })); }
        send(value) {
          if (typeof value === 'string') {
            if (JSON.parse(value).ticket === 'once') this.emit({ type: 'ready' });
            else if (JSON.parse(value).type === 'commit') this.emit({ type: 'completed', text: 'final' });
          } else if (++window.framesSent === 1) this.emit({ type: 'delta', delta: 'partial' });
        }
      };
    });
    await page.mouse.move(300, 60);
    await mic.hover();
    await page.waitForTimeout(240);
    assert.deepEqual(await page.evaluate(() => [tickets, sockets]), [0, 0], 'custom consent does not allow Cloud');
    await mic.click();
    await page.locator('dialog button').nth(1).click();
    await page.waitForFunction(() => document.querySelector('output').textContent.includes('partial'));
    assert.equal(await page.locator('textarea').inputValue(), 'Edited Merhaba WebBrain');
    await mic.click();
    await page.waitForFunction(() => document.querySelector('textarea').value === 'Edited Merhaba WebBrain final');
    assert.equal(await page.evaluate(() => stream.active), false);
    assert.deepEqual(await page.evaluate(() => errors), []);

    const counts = () => page.evaluate(() => [tickets, sockets, recordings, framesSent]);
    const before = await counts();
    const hover = async () => {
      await page.mouse.move(300, 60);
      await mic.hover();
      await page.waitForTimeout(250);
    };
    await hover();
    assert.deepEqual(await counts(), before, 'a one-time grant cannot preconnect');
    await page.evaluate(() => {
      data.dictationPermission = 'https://api.webbrain.one/v1/audio/transcriptions';
      window.grants = { data_collection: [] };
    });
    await hover();
    assert.deepEqual(await counts(), before, 'missing Firefox grant');
    await page.evaluate(() => { window.grants = {}; });
    for (const override of [{ dictationEngine: null }, { dictationEngine: 'tinyasr' },
      { dictationEngine: 'companion' }, { dictationEngine: 'browser' },
      { voiceInputEnabled: false }, { strictSecretMode: true }, { transcriptionModel: { model: 'custom' } }]) {
      await page.evaluate(override => Object.assign(data, override), override);
      await hover();
      assert.deepEqual(await counts(), before, JSON.stringify(override));
      await page.evaluate(key => { delete data[key]; data.dictationEngine = 'auto'; }, Object.keys(override)[0]);
    }
    await page.mouse.move(300, 60);
    await page.locator('textarea').focus();
    await page.keyboard.press('Shift+Tab');
    await page.waitForFunction(() => sockets === 2);
    assert.deepEqual(await counts(), [2, 2, before[2], before[3]], 'keyboard focus sends no audio');
    await mic.click();
    await page.locator('#mic.listening').waitFor();
    await page.waitForFunction(n => framesSent > n, before[3]);
    assert.deepEqual((await counts()).slice(0, 3), [2, 2, before[2] + 1], 'reuse the prepared session once');
    await mic.click();
    await page.waitForFunction(() => document.querySelector('textarea').value.endsWith('final final'));
    await hover();
    await page.waitForFunction(() => tickets === 3);
    assert.equal((await counts())[0], 3);
    await page.evaluate(() => changed({ dictationPermission: { newValue: undefined } }));
    assert.equal(await page.evaluate(() => closedSockets), 3, 'revocation closes the idle socket');
    assert.deepEqual(await page.evaluate(() => errors), []);

    // Exercise storage → local model check → multipart WAV with the same microphone.
    await page.evaluate(() => {
      data.dictationEngine = 'companion';
      data.providers = { webbrain_companion: { baseUrl: 'http://localhost:9889/v1' } };
      data.transcriptionModel = { baseUrl: 'https://stt.example', model: 'speech', apiKey: 'private' };
      window.localRequests = [];
      window.fetch = async (url, { headers, body }) => {
        if (url === 'http://127.0.0.1:9889/v1/audio/status') {
          return Response.json({ model: 'whisper-large-v3-turbo', ready: true });
        }
        if (url !== 'http://127.0.0.1:9889/v1/audio/transcriptions' || headers.Authorization
            || headers['X-WebBrain-Device-Id'] || headers['X-WebBrain-Client'] !== 'extension') throw new Error('unexpected destination');
        const wav = new DataView(await body.get('file').arrayBuffer());
        localRequests.push([body.get('language'), body.get('model'), [...body.keys()].sort(), wav.getUint32(24, true)]);
        return Response.json({ text: 'offline' });
      };
    });
    for (const code of [undefined, 'auto', 'tr', 'en', 'yue', 'zz', 'constructor']) {
      await page.evaluate(code => { data.companionDictationLanguage = code; }, code);
      await mic.click();
      await page.locator('#mic.listening').waitFor();
      await page.waitForTimeout(400);
      await mic.click();
      await page.waitForFunction(() => !document.querySelector('#mic.listening'));
      const expected = ['tr', 'en', 'yue'].includes(code) ? code : null;
      assert.deepEqual(await page.evaluate(() => localRequests.splice(0)), [
        [expected, 'whisper-large-v3-turbo', expected ? ['file', 'language', 'model'] : ['file', 'model'], 16000],
      ], 'offline dictation with ' + code);
    }
    assert.deepEqual(await page.evaluate(() => errors), []);

    const beforeBusy = await page.evaluate(() => {
      window.fetch = async () => Response.json({ model: 'whisper-large-v3-turbo', ready: false, busy: true });
      return recordings;
    });
    await mic.click();
    await page.waitForFunction(() => errors.length);
    assert.deepEqual(await page.evaluate(() => errors.splice(0)), ['dictation.busy']);
    assert.equal(await page.evaluate(() => recordings), beforeBusy, 'busy Companion must not open the microphone');

    // A stale consent handoff or remembered Cloud permission cannot start local
    // capture. The local run never calls a provider, even on error or cancel.
    const draft = page.locator('textarea');
    await draft.fill('Note');
    const initial = await page.evaluate(() => {
      delete data.dictationEngine;
      delete data.transcriptionModel;
      data.companionDictationLanguage = 'tr';
      window.fetch = async () => { errors.push('network'); throw new Error('remote'); };
      window.grants = { data_collection: [] };
      window.review();
      return recordings;
    });
    assert.equal(await page.evaluate(() => recordings), initial);
    async function tinyRun() {
      await mic.click();
      await page.locator('#mic.listening').waitFor();
      await page.waitForTimeout(350);
      await mic.click();
      await page.waitForFunction(() => document.querySelector('output').textContent.includes('54%'));
      assert.equal(await page.locator('output').textContent(), 'dictation.download · Türkçe · 54% · Esc');
      assert.equal(await page.locator('dialog').count(), 0);
      assert.equal(await page.evaluate(() => stream.active), false);
    }
    await tinyRun();
    assert.equal(await page.evaluate(() => localLanguage), 'auto');
    await draft.fill('Edited');
    await page.evaluate(() => ready());
    await page.waitForFunction(() => document.querySelector('textarea').value === 'Edited Sesli not');
    await page.evaluate(() => {
      data.dictationEngine = 'tinyasr';
      data.tinyasrDictationLanguage = 'en';
      data.transcriptionModel = { baseUrl: 'https://stt.example', model: 'speech' };
    });
    await tinyRun();
    assert.equal(await page.evaluate(() => localLanguage), 'en');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => localSignal.aborted), true);
    await page.evaluate(() => ready());
    assert.equal(await draft.inputValue(), 'Edited Sesli not');
    assert.equal(await page.locator('output').isVisible(), false);
    await tinyRun();
    await page.evaluate(() => { window.failure = 'tinyasr-download'; ready(); });
    await page.waitForFunction(() => errors.length);
    assert.deepEqual(await page.evaluate(() => errors), ['dictation.download_failed']);
    assert.equal(await draft.inputValue(), 'Edited Sesli not');
    assert.equal(await page.evaluate(() => sockets), 3);
    if (name === 'chrome') await checkOffscreenTiny(page);
  });
}

async function checkOffscreenTiny(page) {
  await page.evaluate(async () => {
    delete window.failure;
    window.events = [];
    window.chrome ??= {};
    chrome.runtime = {
      onMessage: { addListener(listener) {
        window.send = (action, engine = 'tinyasr') => new Promise(resolve => listener({
          target: 'offscreen-dictation', engine, action, locale: 'tr', tabId: 123,
        }, {}, resolve));
      } },
      sendMessage: async msg => events.push(msg),
    };
    await import('/src/chrome/src/offscreen/dictation-host.js');
  });
  const busy = await page.evaluate(async () => {
    const original = window.fetch;
    window.fetch = async () => Response.json({ ready: false, busy: true });
    try { return await send('start', 'companion'); }
    finally { window.fetch = original; }
  });
  assert.equal(busy.code, 'companion_busy');
  assert.match(busy.error, /meşgul/);
  for (const cancel of [true, false]) {
    assert.equal((await page.evaluate(() => { events.length = 0; return send('start'); })).label, 'TinyASR');
    await page.waitForTimeout(350);
    await page.evaluate(() => send('stop'));
    await page.waitForFunction(() => events.some(m => m.label?.includes('54%')));
    assert.equal(await page.evaluate(() => events.at(-1).label), 'Model indiriliyor… · Türkçe · 54%');
    if (cancel) await page.evaluate(() => send('cancel'));
    await page.evaluate(() => ready());
    const seen = await page.evaluate(() => events);
    assert.deepEqual(seen.map(m => m.event), [
      'recording', 'processing', 'progress', 'progress', ...(cancel ? ['cancelled'] : ['progress', 'final']),
    ]);
    if (!cancel) assert.equal(seen.at(-1).text, 'Sesli not');
    assert.equal(await page.evaluate(() => localSignal.aborted), true);
    assert.equal(await page.evaluate(() => errors.includes('network')), false);
  }
}

test('the Companion language stays local even when a custom or Cloud WAV is sent', async t => {
  const original = fetch;
  t.after(() => { globalThis.fetch = original; });
  const languages = [];
  globalThis.fetch = async (_, { body }) => {
    languages.push(body.get('language'));
    return Response.json({ text: 'test' });
  };
  for (const build of ['chrome', 'firefox']) {
    const { transcribe, speechDestination } = await import(`../src/${build}/src/ui/dictation-audio.js`);
    for (const config of [null, { baseUrl: 'http://localhost:3030', model: 'whisper' }]) {
      await transcribe({ ...speechDestination(config), device: 'test', language: 'tr' }, [new Int16Array(2400)]);
    }
  }
  assert.deepEqual(languages, [null, null, null, null]);
});

test('early stop queues audio before commit and accepts a single corrected final result', async t => {
  const { liveDictation } = await import('../src/chrome/src/ui/dictation-live.js');
  const controller = new AbortController();
  let socket;
  const sent = [];
  const original = { WebSocket, fetch };
  t.after(() => Object.assign(globalThis, original));
  globalThis.WebSocket = class {
    constructor() { socket = this; }
    readyState = 1;
    bufferedAmount = 0;
    send(value) { sent.push(typeof value === 'string' ? JSON.parse(value) : value.length); }
    close() {}
    event(message) { this.onmessage({ data: JSON.stringify(message) }); }
  };
  globalThis.fetch = async () => Response.json({ ticket: 'test', max_seconds: 1 });
  const stream = liveDictation({ cloud: true, device: 'device' }, controller.signal, {
    preview() {}, failed: assert.fail, limit: assert.fail,
  });
  stream.send(new Int16Array(2400));
  const text = stream.finish();
  await new Promise(resolve => setImmediate(resolve));
  socket.onopen();
  assert.deepEqual(sent, [{ ticket: 'test' }]);
  // A slow but successful connection can have over 10s queued before ready.
  socket.bufferedAmount = 24000 * 2 * 12;
  socket.event({ type: 'ready' });
  assert.deepEqual(sent, [{ ticket: 'test' }, 2400, { type: 'commit' }]);
  socket.event({ type: 'completed', text: 'Hello' });
  assert.equal(await text, 'Hello');
  socket.onclose();
});

test('only missing or disabled live route permits a batch request', async t => {
  const { liveDictation } = await import('../src/chrome/src/ui/dictation-live.js');
  const original = { fetch, WebSocket };
  t.after(() => Object.assign(globalThis, original));
  globalThis.WebSocket = class { close() {} };
  for (const [status, code, expected] of [[404, 'missing', true],
    [503, 'webbrain_cloud_live_unavailable', true], [429, 'limit', false], [402, 'quota', false]]) {
    let failed = false;
    const controller = new AbortController();
    globalThis.fetch = async () => Response.json({ error: { code } }, { status });
    const stream = liveDictation({ cloud: true, device: 'device' }, controller.signal, {
      failed() { failed = true; controller.abort(); },
    });
    assert.equal(await stream.finish(), null);
    assert.equal(!failed, expected);
  }
});

test('Companion mode never accepts a remote origin or redirects an offline recording', async t => {
  const { localSpeech, companionOrigin } = await import('../src/chrome/src/ui/dictation-audio.js');
  assert.equal(companionOrigin(), 'http://127.0.0.1:8327');
  for (const base of ['http://localhost.evil/', 'http://127.0.0.1@evil', 'https://provider', 'http://[::2]', 'http://127.0.0.1:8000/path']) {
    assert.throws(() => companionOrigin(base));
  }
  const original = fetch;
  t.after(() => { globalThis.fetch = original; });
  let ready = false;
  globalThis.fetch = async (url, opts) => {
    assert.equal(url, 'http://127.0.0.1:9889/v1/audio/status');
    assert.equal(opts.redirect, 'error');
    assert.deepEqual(opts.headers, { 'X-WebBrain-Client': 'extension' });
    return Response.json({ model: 'whisper-large-v3-turbo', ready });
  };
  const check = () => localSpeech('http://localhost:9889/v1', new AbortController().signal);
  await assert.rejects(check(), /offline/);
  ready = true;
  const target = await check();
  assert.equal(target.rate, 16000);
  assert.equal(target.local, true);
  assert.equal(target.url, 'http://127.0.0.1:9889/v1/audio/transcriptions');
});
