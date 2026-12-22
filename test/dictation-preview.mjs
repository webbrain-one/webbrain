import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

// Keep the UI, capture lifecycle, WAV encoding and transcription client real.
// Supply deterministic worklet frames and manually release each HTTP response.
async function installFixture(language) {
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
  window.reports = [];
  window.edits = [];
  let track, port, recorded, busy = false;
  navigator.mediaDevices.getUserMedia = async () => {
    recorded = [];
    track = { stopped: false, stop() { this.stopped = true; } };
    window.track = track;
    return { getTracks: () => [track], getAudioTracks: () => [track] };
  };
  window.AudioContext = class {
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
        || sent.get('X-WebBrain-Client') !== 'extension' || [...sent].length !== 1) {
      errors.push('unexpected credentials or headers');
    }
    if (url === origin + 'status' && method === 'GET') {
      return Response.json({ ready: true, model: 'whisper-large-v3-turbo' });
    }
    if (url !== origin + 'transcriptions' || method !== 'POST') {
      errors.push('unexpected destination: ' + url);
      throw Error('offline only');
    }
    if (busy) errors.push('overlapping transcriptions');
    busy = true;
    const final = track.stopped;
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
    // A transport may still deliver an answer after cancellation.
    const language = body.get('language');
    if ([...body.keys()].sort().join(',') !== (language ? 'file,language' : 'file')) {
      errors.push('unexpected multipart fields');
    }
    const result = await new Promise(resolve => uploads.push({ final, signal, resolve, language }));
    busy = false;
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

async function recording(t, browser, build, { language, expectedReports = [] } = {}) {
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
  await page.evaluate(installFixture, language);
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
  const reply = (text, status = 200) => page.evaluate(async ([text, status]) => {
    uploads.at(-1).resolve(Response.json({ text }, { status }));
    await new Promise(requestAnimationFrame);
  }, [text, status]);
  const waitForUpload = count => page.waitForFunction(n => uploads.length === n, count);
  await start();
  return {
    page, mic, draft, output, start, waitForUpload, reply,
    languages: () => page.evaluate(() => uploads.map(u => u.language)),
    speak: (voice, quiet) => page.evaluate(([v, q]) => emit(v, q), [voice, quiet]),
    async finish(expectedDraft, previews, attempts = 1) {
      await waitForUpload(previews + attempts);
      assert.deepEqual(await page.evaluate(() => uploads.map(u => u.final)),
        [...Array(previews).fill(false), ...Array(attempts).fill(true)]);
      assert.deepEqual(await page.evaluate(() => edits), []);
      await reply('Finished transcript');
      await output.waitFor({ state: 'hidden' });
      assert.deepEqual(await page.evaluate(() => edits), [expectedDraft + ' Finished transcript']);
      assert.equal(await draft.inputValue(), expectedDraft + ' Finished transcript');
    },
  };
}

for (const [build, engine] of Object.entries({ chrome: chromium, firefox })) {
  test(build + ' offline Companion dictation', async t => {
    const browser = await engine.launch({ headless: true });
    t.after(() => browser.close());

    await t.test('continuous speech replaces previews and appends just the final text to the edited draft', async t => {
      const r = await recording(t, browser, build, { language: 'tr' });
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
      assert.deepEqual(await r.languages(), ['tr', 'tr', 'tr']);
    });

    await t.test('a pause triggers a preview, and stopping releases the microphone before waiting for it', async t => {
      const r = await recording(t, browser, build, { language: 'auto' });
      await r.speak(8, 6);
      await r.waitForUpload(1);
      await r.speak(30);
      await r.mic.click();
      await r.page.waitForFunction(() => track.stopped);
      assert.equal(await r.page.evaluate(() => uploads.length), 1);
      await r.reply('too late');
      await r.waitForUpload(2);
      assert.doesNotMatch(await r.output.textContent(), /too late/);
      await r.finish('Draft', 1);
      assert.deepEqual(await r.languages(), [null, null], 'automatic detection omits language on both WAVs');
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
    });

    await t.test('Stop aborts a slow preview and keeps the selected language through a busy worker retry', async t => {
      const r = await recording(t, browser, build, { language: 'en' });
      await r.speak(27);
      await r.waitForUpload(1);
      await r.mic.click();
      // Let the scheduler's grace period expire before delivering a stale response.
      await r.page.waitForFunction(() => track.stopped && uploads[0].signal.aborted);
      await r.reply('late guess');
      await r.waitForUpload(2);
      assert.doesNotMatch(await r.output.textContent(), /late guess/);
      assert.equal(await r.page.evaluate(() => uploads[1].signal.aborted), false);
      await r.reply('busy', 409);
      await r.finish('Draft', 1, 2);
      assert.deepEqual(await r.languages(), ['en', 'en', 'en']);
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
