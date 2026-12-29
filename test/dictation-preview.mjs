import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

// Keep the UI, capture lifecycle, WAV encoding and transcription client real.
// Supply deterministic worklet frames and manually release each HTTP response.
async function installFixture({ language, prepare, detectLanguage, spoofStatus }) {
  const { installDictation } = await import('/ui/dictation.js');
  const mic = document.querySelector('#mic');
  const input = document.querySelector('textarea');
  const settings = {
    dictationEngine: 'companion',
    companionDictationLanguage: language,
    providers: { webbrain_companion: { baseUrl: 'http://localhost:9889/v1' } },
    transcriptionModel: { baseUrl: 'https://custom.invalid', model: 'custom', apiKey: 'never-send' },
  };
  const errors = window.errors = [];
  const uploads = window.uploads = [];
  const warmups = window.warmups = [];
  const startup = window.startup = [];
  window.reports = [];
  window.edits = [];
  let track, port, recorded, pending;
  navigator.mediaDevices.getUserMedia = async () => {
    startup.push('granted');
    recorded = [];
    track = { stopped: false, stop() { this.stopped = true; } };
    window.track = track;
    return { getTracks: () => [track], getAudioTracks: () => [track] };
  };
  window.AudioContext = class {
    constructor() { startup.push('capture'); }
    audioWorklet = { addModule: async () => {} };
    async resume() {}
    async close() {}
    createMediaStreamSource() { return { connect() {} }; }
  };
  window.AudioWorkletNode = class {
    constructor(_context, name, options) {
      if (name !== 'webbrain-dictation' || options.processorOptions.rate !== 16000) errors.push('wrong worklet');
      this.port = port = {
        close() {},
        postMessage(message) {
          if (message !== 'flush') throw Error('unexpected worklet message');
          if (pending?.kind === 'preview' && !pending.signal.aborted) errors.push('preview still running when the microphone flush begins');
          // Include a short last frame that was never available to a preview.
          window.emit(1, 0, 147);
          this.onmessage({ data: null });
        },
      };
    }
  };
  window.emit = (voiced, quiet = 0, size = 1600) => {
    for (let frame = 0; frame < voiced + quiet; frame++) {
      const data = new Int16Array(size);
      if (frame < voiced) {
        const amplitude = 4000 + recorded.length % 3000;
        for (let i = 0; i < size; i++) data[i] = i % 80 < 40 ? amplitude : -amplitude;
      }
      recorded.push(...data);
      port.onmessage({ data });
    }
  };
  window.WebSocket = class { constructor(url) { errors.push('socket: ' + url); } };
  window.fetch = async (url, { method = 'GET', headers, body, signal, credentials, redirect, cache }) => {
    const origin = 'http://127.0.0.1:9889/v1/audio/';
    const sent = new Headers(headers);
    if (credentials !== 'omit' || redirect !== 'error' || cache !== 'no-store'
        || sent.get('X-WebBrain-Client') !== 'extension') {
      errors.push('unexpected credentials or headers');
    }
    if (url === origin + 'status' && method === 'GET') {
      if ([...sent].length !== 1) errors.push('extra header on model check');
      startup.push('status');
      const status = { ready: true, model: 'whisper-large-v3-turbo', prepare, detectLanguage };
      if (spoofStatus) return Response.json({ ...status, fastPreview: true, backend: 'cuda' },
        { headers: { 'X-WebBrain-Preview': 'cuda' } });
      return Response.json(status);
    }
    if (url === origin + 'prepare' && method === 'POST') {
      startup.push('prepare');
      warmups.push(signal);
      if (prepare !== true || !track || track.stopped || !signal || signal.aborted
          || [...sent].length !== 1 || body != null) errors.push('unexpected warmup');
      if (window.warmupFailure === 'network') throw new TypeError('offline');
      if (window.warmupFailure === 'busy') return new Response(null, { status: 503 });
      return new Promise((resolve, reject) => {
        window.warmupReply = resolve;
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
    }
    if (url !== origin + 'transcriptions' || method !== 'POST') {
      errors.push('unexpected destination: ' + url);
      throw Error('offline only');
    }
    const final = track.stopped;
    const header = sent.get('X-WebBrain-Dictation');
    const [, kind, id] = /^(detect|preview|final) ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.exec(header) || [];
    if ([...sent].length !== 2 || !kind || final !== (kind === 'final')) {
      errors.push('invalid dictation priority header');
    }
    if (pending && !pending.signal.aborted && !(pending.kind === 'detect' && final && pending.id === id)) {
      errors.push('overlapping live transcriptions');
    }
    pending = { signal, kind, id };
    const bytes = await body.get('file').arrayBuffer();
    const view = new DataView(bytes);
    const pcm = new Int16Array(bytes, 44);
    if (!pcm.length || view.getUint32(0) !== 0x52494646 || view.getUint32(8) !== 0x57415645
        || view.getUint32(24, true) !== 16000 || view.getUint16(22, true) !== 1
        || view.getUint16(34, true) !== 16 || view.getUint32(40, true) !== pcm.byteLength) {
      errors.push('invalid mono PCM WAV');
    }
    if (final && (pcm.length !== recorded.length || !pcm.every((sample, i) => sample === recorded[i]))) {
      errors.push('final WAV did not include the exact recording');
    }
    if (kind === 'detect') {
      // The generated tone has no zero samples, and all silence is zero.
      const speech = recorded.filter(Boolean);
      if (detectLanguage !== true || body.has('language') || pcm.length !== 20000
          || !pcm.every((sample, i) => sample === speech[i])) errors.push('invalid language sample');
    }
    // A transport may still deliver an answer after cancellation.
    const language = body.get('language');
    if (body.get('model') !== 'whisper-large-v3-turbo'
        || [...body.keys()].sort().join(',') !== (language ? 'file,language,model' : 'file,model')) {
      errors.push('unexpected multipart fields');
    }
    const result = await new Promise(resolve => uploads.push({ final, signal, resolve, language, id, kind, samples: pcm.length }));
    if (pending?.signal === signal) pending = undefined;
    return result;
  };
  const unexpected = () => errors.push('unexpected side effect');
  let changed;
  const api = {
    storage: {
      local: { get: async keys => Object.fromEntries([].concat(keys).map(key => [key, settings[key]])), set: unexpected },
      onChanged: { addListener(listener) { changed = listener; } },
    },
    runtime: { sendMessage: unexpected },
  };
  window.changeLanguage = newValue => {
    const oldValue = settings.companionDictationLanguage;
    settings.companionDictationLanguage = newValue;
    changed({ companionDictationLanguage: { oldValue, newValue } }, 'local');
  };
  window.activeTab = 7;
  const controller = installDictation({
    api, mic, input, tabId: () => window.activeTab, t: key => key, device: unexpected,
    onInput: () => edits.push(input.value), report: message => reports.push(message),
  });
  mic.onclick = controller.toggle;
}

async function recording(t, browser, build, { language, prepare, detectLanguage, spoofStatus, startImmediately = true, expectedReports = [] } = {}) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const unexpected = [];
  page.on('pageerror', error => unexpected.push(error.message));
  const origin = 'https://dictation.example.test';
  const modules = [
    '/ui/dictation.js', '/ui/dictation-audio.js', '/ui/dictation-live.js', '/ui/dictation-preview.js',
    '/providers/provider-compatibility.js', '/providers/deepseek-config.js',
  ];
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (url === origin + '/') return route.fulfill({
      contentType: 'text/html',
      body: '<button id="mic">Record</button><div id="input-wrapper"><textarea>Draft</textarea></div>',
    });
    const path = url.slice(origin.length);
    if (url.startsWith(origin + '/') && modules.includes(path)) {
      return route.fulfill({ contentType: 'text/javascript', body: await readFile('src/' + build + '/src' + path) });
    }
    unexpected.push(url);
    return route.abort();
  });
  await page.goto(origin);
  await page.evaluate(installFixture, { language, prepare, detectLanguage, spoofStatus });
  t.after(async () => {
    const { errors, reports } = await page.evaluate(() => ({ errors, reports }));
    await page.close();
    assert.deepEqual([...unexpected, ...errors], []);
    assert.deepEqual(reports, expectedReports);
  });
  const mic = page.locator('#mic');
  const draft = page.locator('textarea');
  const output = page.locator('output');
  const start = async () => {
    await mic.click();
    await page.locator('#mic.listening').waitFor();
  };
  const reply = (text, status = 200, index = -1, accelerator) => page.evaluate(async ([text, status, index, accelerator]) => {
    const headers = accelerator ? { 'X-WebBrain-Preview': accelerator } : {};
    const resolve = index === 'prepare' ? window.warmupReply : uploads.at(index).resolve;
    resolve(status === 204 ? new Response(null, { status, headers }) : Response.json({ text }, { status, headers }));
    await new Promise(requestAnimationFrame);
  }, [text, status, index, accelerator]);
  const waitForUpload = count => page.waitForFunction(n => uploads.length === n, count);
  if (startImmediately) await start();
  return {
    page, mic, draft, output, start, waitForUpload, reply,
    warmup: (accelerator, status = 204) => reply('', status, 'prepare', accelerator),
    samples: () => page.evaluate(() => uploads.map(u => u.samples)),
    kinds: () => page.evaluate(() => uploads.map(u => u.kind)),
    languages: () => page.evaluate(() => uploads.map(u => u.language)),
    ids: () => page.evaluate(() => uploads.map(u => u.id)),
    speak: (voice, quiet) => page.evaluate(([v, q]) => emit(v, q), [voice, quiet]),
    async finish(expectedDraft, interim, attempts = 1) {
      await waitForUpload(interim + attempts);
      assert.deepEqual(await page.evaluate(() => uploads.map(u => u.final)),
        [...Array(interim).fill(false), ...Array(attempts).fill(true)]);
      assert.deepEqual(await page.evaluate(() => edits), []);
      await reply('Finished transcript');
      await output.waitFor({ state: 'hidden' });
      assert.deepEqual(await page.evaluate(() => edits), [expectedDraft + ' Finished transcript']);
      assert.equal(await draft.inputValue(), expectedDraft + ' Finished transcript');
    },
  };
}

for (const [build, engine] of Object.entries({ chrome: chromium, firefox })) {
  test(build + ' direct Companion calls, custom endpoints and Cloud never receive dictation priority', async t => {
    const { transcribe, speechDestination } = await import(`../src/${build}/src/ui/dictation-audio.js`);
    const sent = [];
    t.mock.method(globalThis, 'fetch', async (_url, { headers }) => {
      sent.push(new Headers(headers).has('X-WebBrain-Dictation'));
      return Response.json({ text: 'test' });
    });
    const chunks = [new Int16Array(2400)];
    const { signal } = new AbortController();
    await transcribe({ local: true, rate: 16000 }, chunks, signal);
    const priority = 'final ' + crypto.randomUUID();
    await transcribe({ ...speechDestination(null), device: 'test' }, chunks, signal, priority);
    await transcribe(speechDestination({ baseUrl: 'http://localhost:8327/v1', model: 'custom' }), chunks, signal, priority);
    assert.deepEqual(sent, [false, false, false]);
  });

  test(build + ' offline Companion dictation', async t => {
    const browser = await engine.launch({ headless: true });
    t.after(() => browser.close());

    await t.test('an advertised warmup starts once after microphone access and never blocks capture', async t => {
      const r = await recording(t, browser, build, { prepare: true, startImmediately: false });
      await r.page.evaluate(async () => {
        const { localSpeech } = await import('/ui/dictation-audio.js');
        await localSpeech('http://localhost:9889/v1', new AbortController().signal);
      });
      assert.deepEqual(await r.page.evaluate(() => startup), ['status'], 'a status check alone cannot launch the worker');
      await r.start();
      assert.deepEqual(await r.page.evaluate(() => startup), ['status', 'status', 'granted', 'prepare', 'capture']);
      await r.speak(27);
      await r.waitForUpload(1);
      await r.reply('preview');
      await r.output.filter({ hasText: 'preview' }).waitFor();
      assert.equal(await r.page.evaluate(() => warmups[0].aborted), false);
      await r.mic.click();
      await r.waitForUpload(2);
      assert.equal(await r.page.evaluate(() => warmups[0].aborted), true);
      await r.finish('Draft', 1);
      await r.start();
      await r.page.keyboard.press('Escape');
      assert.deepEqual(await r.page.evaluate(() => warmups.map(signal => signal.aborted)), [true, true]);
    });

    await t.test('denying microphone access never prepares Companion', async t => {
      const r = await recording(t, browser, build, {
        prepare: true, startImmediately: false, expectedReports: ['sp.mic.permission_denied'],
      });
      await r.page.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('denied', 'NotAllowedError'); };
      });
      await r.mic.click();
      await r.page.waitForFunction(() => reports.length === 1);
      assert.deepEqual(await r.page.evaluate(() => startup), ['status']);
    });

    await t.test('a microphone grant arriving after Escape cannot start a warmup', async t => {
      const r = await recording(t, browser, build, { prepare: true, startImmediately: false });
      await r.page.evaluate(() => {
        const grant = navigator.mediaDevices.getUserMedia;
        navigator.mediaDevices.getUserMedia = () => new Promise(resolve => {
          window.allowMic = () => resolve(grant());
        });
      });
      await r.mic.click();
      await r.page.waitForFunction(() => !!window.allowMic);
      await r.page.keyboard.press('Escape');
      await r.page.evaluate(() => allowMic());
      await r.page.waitForFunction(() => track.stopped);
      assert.deepEqual(await r.page.evaluate(() => startup), ['status', 'granted']);
    });

    for (const prepare of [false, 'true']) {
      await t.test('disabled or malformed warmup support is ignored (' + JSON.stringify(prepare) + ')', async t => {
        const r = await recording(t, browser, build, { prepare });
        assert.deepEqual(await r.page.evaluate(() => startup), ['status', 'granted', 'capture']);
        await r.page.keyboard.press('Escape');
      });
    }

    for (const failure of ['network', 'busy']) {
      await t.test('a ' + failure + ' warmup error never interrupts dictation', async t => {
        const r = await recording(t, browser, build, { prepare: true, startImmediately: false });
        await r.page.evaluate(mode => { window.warmupFailure = mode; }, failure);
        await r.start();
        await r.speak(3);
        await r.mic.click();
        await r.finish('Draft', 0);
        assert.equal(await r.page.evaluate(() => warmups.length), 1);
      });
    }

    await t.test('CUDA prepare accelerates just this recording and Stop can preempt its first preview', async t => {
      const r = await recording(t, browser, build, { language: 'tr', prepare: true });
      await r.warmup('cuda');
      await r.speak(13);
      await r.waitForUpload(1);
      await r.mic.click();
      await r.finish('Draft', 1);
      assert.equal(await r.page.evaluate(() => uploads[0].signal.aborted), true);
      await r.reply('late guess', 200, 0);
      await r.start();
      // This recording's warmup has not replied yet.
      await r.speak(25);
      await r.waitForUpload(3);
      assert.deepEqual(await r.samples(), [13 * 1600, 13 * 1600 + 147, 25 * 1600]);
      await r.reply('normal preview');
      await r.warmup('cuda');
      await r.speak(25);
      await r.waitForUpload(4);
      assert.equal((await r.samples())[3], 50 * 1600, 'a late prepare cannot accelerate a revision');
      await r.page.keyboard.press('Escape');
    });

    await t.test('a late CUDA prepare before the first regular preview accelerates the next frame', async t => {
      const r = await recording(t, browser, build, { language: 'en', prepare: true });
      await r.speak(17);
      await r.warmup('cuda');
      await r.speak(1);
      await r.waitForUpload(1);
      assert.deepEqual(await r.samples(), [18 * 1600]);
      await r.reply('first');
      await r.speak(7);
      await r.waitForUpload(2);
      assert.equal((await r.samples())[1], 25 * 1600);
      await r.page.keyboard.press('Escape');
    });

    await t.test('status cannot enable fast previews and a failed prepare cannot confirm CUDA', async t => {
      const r = await recording(t, browser, build, { language: 'en', prepare: true, spoofStatus: true });
      await r.speak(13);
      await r.warmup('cuda', 503);
      await r.speak(12);
      await r.waitForUpload(1);
      assert.deepEqual(await r.samples(), [25 * 1600]);
      await r.page.keyboard.press('Escape');
    });

    await t.test('an explicit language keeps the ordinary cadence on CPU or without a warmup capability', async t => {
      const r = await recording(t, browser, build, { language: 'tr', prepare: true });
      await r.warmup('cpu');
      await r.speak(25);
      await r.waitForUpload(1);
      await r.page.keyboard.press('Escape');
      await r.start();
      await r.warmup(undefined);
      await r.speak(25);
      await r.waitForUpload(2);
      assert.deepEqual(await r.samples(), [25 * 1600, 25 * 1600]);
      await r.page.keyboard.press('Escape');
    });

    await t.test('CUDA detection can accelerate Auto after CPU preparation', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true, prepare: true });
      await r.warmup('cpu');
      await r.speak(13);
      await r.waitForUpload(1);
      await r.reply('', 204, 0, 'cuda');
      await r.waitForUpload(2);
      assert.deepEqual(await r.kinds(), ['detect', 'preview']);
      assert.deepEqual(await r.samples(), [20000, 13 * 1600]);
      await r.reply('early guess');
      await r.mic.click();
      await r.finish('Draft', 2);
    });

    await t.test('a late CUDA prepare cannot override a settled CPU detector', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true, prepare: true });
      await r.speak(13);
      await r.waitForUpload(1);
      await r.reply('', 204, 0, 'cpu');
      await r.warmup('cuda');
      await r.speak(12);
      await r.waitForUpload(2);
      assert.deepEqual(await r.samples(), [20000, 25 * 1600]);
      await r.page.keyboard.press('Escape');
    });

    await t.test('Auto falls back to the regular schedule if detection fails after CUDA preparation', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true, prepare: true });
      await r.warmup('cuda');
      await r.speak(16);
      await r.waitForUpload(1);
      await r.reply('', 503, 0, 'cuda');
      await r.speak(9);
      await r.waitForUpload(2);
      assert.deepEqual(await r.samples(), [20000, 25 * 1600]);
      await r.page.keyboard.press('Escape');
    });

    await t.test('Auto detects once from voiced audio and immediately resumes a due preview after 204', async t => {
      const r = await recording(t, browser, build, { language: 'auto', detectLanguage: true, prepare: true });
      const listening = await r.output.textContent();
      await r.speak(0, 20);
      await r.speak(8, 2);
      await r.speak(4);
      assert.deepEqual(await r.kinds(), [], 'silence cannot complete the sample');
      await r.speak(1);
      await r.waitForUpload(1);
      await r.speak(20);
      assert.deepEqual(await r.kinds(), ['detect'], 'the microphone keeps recording without sending overlapping previews');
      await r.reply('', 204);
      await r.waitForUpload(2);
      assert.equal(await r.output.textContent(), listening);
      await r.reply('partial');
      await r.output.filter({ hasText: 'partial' }).waitFor();
      assert.equal(await r.draft.inputValue(), 'Draft');
      await r.speak(25);
      await r.waitForUpload(3);
      await r.reply('revised');
      await r.mic.click();
      await r.finish('Draft', 3);
      assert.deepEqual(await r.kinds(), ['detect', 'preview', 'preview', 'final']);
      assert.equal(new Set(await r.ids()).size, 1);
      assert.deepEqual(await r.languages(), [null, null, null, null]);
    });

    await t.test('a failed detector releases the waiting pause preview without another frame', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true });
      await r.speak(14, 5);
      await r.waitForUpload(1);
      await r.reply('unavailable', 503);
      await r.waitForUpload(2);
      assert.deepEqual(await r.kinds(), ['detect', 'preview']);
      await r.reply('regular preview');
      await r.output.filter({ hasText: 'regular preview' }).waitFor();
      await r.mic.click();
      await r.finish('Draft', 2);
    });

    await t.test('Stop sends the full recording without waiting for or aborting language detection', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true });
      await r.speak(30);
      await r.waitForUpload(1);
      await r.mic.click();
      await r.waitForUpload(2);
      assert.deepEqual(await r.kinds(), ['detect', 'final']);
      assert.equal(new Set(await r.ids()).size, 1);
      assert.equal(await r.page.evaluate(() => track.stopped && !uploads[0].signal.aborted), true);
      await r.finish('Draft', 1);
      assert.equal(await r.page.evaluate(() => uploads[0].signal.aborted), true, 'release late work after the final succeeds');
      await r.reply('ignore detector body', 200, 0);
      assert.deepEqual(await r.kinds(), ['detect', 'final']);
      assert.deepEqual(await r.page.evaluate(() => edits), ['Draft Finished transcript']);
    });

    await t.test('Escape cancels detection and discards any waiting preview', async t => {
      const r = await recording(t, browser, build, { detectLanguage: true });
      await r.speak(30);
      await r.waitForUpload(1);
      await r.page.keyboard.press('Escape');
      assert.equal(await r.page.evaluate(() => track.stopped && uploads[0].signal.aborted), true);
      await r.reply('', 204);
      assert.deepEqual(await r.kinds(), ['detect']);
      assert.equal(await r.draft.inputValue(), 'Draft');
    });

    await t.test('continuous speech in an explicit language bypasses detection and appends just the final text', async t => {
      const r = await recording(t, browser, build, { language: 'tr', detectLanguage: true });
      await r.speak(27);
      await r.waitForUpload(1);
      await r.reply('first guess');
      await r.output.filter({ hasText: 'first guess' }).waitFor();
      assert.equal(await r.draft.inputValue(), 'Draft');
      await r.draft.fill('My changes');
      // A setting changed mid-recording applies to the next microphone session.
      await r.page.evaluate(() => changeLanguage('en'));
      await r.speak(30);
      await r.waitForUpload(2);
      await r.reply('corrected guess');
      await r.output.filter({ hasText: 'corrected guess' }).waitFor();
      assert.doesNotMatch(await r.output.textContent(), /first guess/);
      assert.equal(await r.draft.inputValue(), 'My changes');
      await r.mic.click();
      await r.finish('My changes', 2);
      assert.deepEqual(await r.kinds(), ['preview', 'preview', 'final']);
      assert.deepEqual(await r.languages(), ['tr', 'tr', 'tr']);
      assert.equal(new Set(await r.ids()).size, 1, 'all previews and the final share a recording ID');
    });

    await t.test('Stop sends the flushed recording even if a pause preview ignores the abort', async t => {
      const r = await recording(t, browser, build, { language: 'auto' });
      await r.speak(8, 6);
      await r.waitForUpload(1);
      await r.speak(30);
      await r.mic.click();
      await r.waitForUpload(2);
      assert.equal(await r.page.evaluate(() => track.stopped && uploads[0].signal.aborted && !uploads[1].signal.aborted), true);
      await r.finish('Draft', 1);
      await r.reply('too late', 200, 0);
      assert.equal(await r.output.textContent(), '');
      assert.deepEqual(await r.page.evaluate(() => edits), ['Draft Finished transcript']);
      assert.deepEqual(await r.languages(), [null, null], 'automatic detection omits language on both WAVs');
      assert.equal(new Set(await r.ids()).size, 1);
    });

    await t.test('Escape during a preview cannot overwrite a fresh recording or trigger a final upload', async t => {
      const r = await recording(t, browser, build, { language: 'tr' });
      await r.speak(27);
      await r.waitForUpload(1);
      await r.page.keyboard.press('Escape');
      await r.output.waitFor({ state: 'hidden' });
      assert.equal(await r.page.evaluate(() => track.stopped && uploads[0].signal.aborted), true);
      await r.page.evaluate(() => changeLanguage('en'));
      await r.start();
      const listening = await r.output.textContent();
      await r.reply('stale result');
      assert.equal(await r.output.textContent(), listening);
      assert.equal(await r.draft.inputValue(), 'Draft');
      await r.speak(27);
      await r.waitForUpload(2);
      await r.reply('fresh guess');
      await r.output.filter({ hasText: 'fresh guess' }).waitFor();
      await r.mic.click();
      await r.finish('Draft', 2);
      assert.deepEqual(await r.languages(), ['tr', 'en', 'en']);
      const [cancelled, preview, final] = await r.ids();
      assert.notEqual(cancelled, preview, 'a new recording gets a fresh ID');
      assert.equal(preview, final);
    });

    await t.test('a tab change suppresses late previews and the final transcript in the other tab', async t => {
      const r = await recording(t, browser, build);
      const listening = await r.output.textContent();
      await r.speak(27);
      await r.waitForUpload(1);
      await r.page.evaluate(() => { window.activeTab = 8; });
      await r.reply('other tab preview');
      assert.equal(await r.output.textContent(), listening);
      await r.mic.click();
      await r.waitForUpload(2);
      await r.reply('other tab transcript');
      await r.output.waitFor({ state: 'hidden' });
      assert.deepEqual(await r.page.evaluate(() => edits), []);
      assert.equal(await r.draft.inputValue(), 'Draft');
    });

    await t.test('closing the panel aborts an in-flight preview without sending a final WAV', async t => {
      const r = await recording(t, browser, build);
      await r.speak(27);
      await r.waitForUpload(1);
      await r.page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      await r.output.waitFor({ state: 'hidden' });
      assert.equal(await r.page.evaluate(() => track.stopped && uploads[0].signal.aborted), true);
      await r.reply('after close');
      assert.equal(await r.output.textContent(), '');
      assert.equal(await r.page.evaluate(() => uploads.length), 1);
      assert.equal(await r.draft.inputValue(), 'Draft');
    });

    await t.test('Escape while the final WAV is pending discards both the preview and a late final reply', async t => {
      const r = await recording(t, browser, build);
      await r.speak(27);
      await r.waitForUpload(1);
      await r.reply('temporary');
      await r.output.filter({ hasText: 'temporary' }).waitFor();
      await r.draft.fill('Keep my edits');
      await r.mic.click();
      await r.waitForUpload(2);
      await r.page.keyboard.press('Escape');
      await r.output.waitFor({ state: 'hidden' });
      assert.equal(await r.page.evaluate(() => track.stopped && uploads[1].final && uploads[1].signal.aborted), true);
      await r.reply('late final reply');
      assert.deepEqual(await r.page.evaluate(() => edits), []);
      assert.equal(await r.draft.inputValue(), 'Keep my edits');
      assert.deepEqual(await r.languages(), [null, null]);
    });

    await t.test('a failed preview still permits the full local transcription on stop', async t => {
      const r = await recording(t, browser, build);
      await r.speak(27);
      await r.waitForUpload(1);
      await r.reply('unavailable', 503);
      assert.equal(await r.page.evaluate(() => track.stopped), false);
      await r.speak(2);
      await r.mic.click();
      await r.finish('Draft', 1);
    });

    await t.test('a busy Companion retries a short final recording without an interim edit', async t => {
      const r = await recording(t, browser, build);
      await r.speak(3);
      await r.mic.click();
      await r.waitForUpload(1);
      await r.reply('busy', 409);
      await r.finish('Draft', 0, 2);
      assert.equal(new Set(await r.ids()).size, 1);
    });

    await t.test('legacy Companion busy retries keep the recording ID and language after Stop', async t => {
      const r = await recording(t, browser, build, { language: 'en' });
      await r.speak(27);
      await r.waitForUpload(1);
      await r.mic.click();
      await r.waitForUpload(2);
      await r.reply('late guess', 200, 0);
      assert.doesNotMatch(await r.output.textContent(), /late guess/);
      assert.equal(await r.page.evaluate(() => uploads[1].signal.aborted), false);
      await r.reply('busy', 409);
      await r.finish('Draft', 1, 2);
      assert.deepEqual(await r.languages(), ['en', 'en', 'en']);
      assert.equal(new Set(await r.ids()).size, 1);
    });

    await t.test('a failed final transcription never promotes provisional text to the draft', async t => {
      const r = await recording(t, browser, build, { expectedReports: ['sp.record.transcribe_failed'] });
      await r.speak(27);
      await r.waitForUpload(1);
      await r.reply('provisional');
      await r.output.filter({ hasText: 'provisional' }).waitFor();
      await r.mic.click();
      await r.waitForUpload(2);
      await r.reply('failed', 503);
      await r.output.waitFor({ state: 'hidden' });
      assert.deepEqual(await r.page.evaluate(() => edits), []);
      assert.equal(await r.draft.inputValue(), 'Draft');
    });
  });
}
