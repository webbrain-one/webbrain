import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createOfflinePreview } from '../src/chrome/src/ui/dictation-preview.js';

test('both browsers use the same offline dictation code', async () => {
  for (const name of ['dictation', 'dictation-audio', 'dictation-preview']) {
    const source = browser => readFile(`src/${browser}/src/ui/${name}.js`, 'utf8');
    assert.equal(await source('chrome'), await source('firefox'));
  }
});

// Drive audio, worker latency and Stop independently, without wall-clock waits.
const target = { local: true, rate: 16000, url: 'http://127.0.0.1:8327/v1/audio/transcriptions' };
const tick = () => new Promise(resolve => setImmediate(resolve));
const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);

// Each 100 ms frame carries its sequence number in its first PCM sample.
// Read it back from the actual WAV. A sliding clip can have the right size
// while losing its beginning or repeating previously committed speech.
async function frameIds(request) {
  const wav = new DataView(await request.file.arrayBuffer());
  assert.equal(wav.getUint32(24, true), 16000);
  assert.ok(Number.isInteger(request.frames));
  return Array.from({ length: request.frames }, (_, i) => wav.getInt16(44 + i * 3200, true));
}

async function replyWithIds(f, first, last) {
  const ids = await frameIds(f.requests.at(-1));
  assert.ok(ids.length && ids.length <= 100);
  assert.deepEqual(ids, range(first ?? ids[0], last ?? ids.at(-1)), 'wrong WAV frame range');
  await f.reply(ids.join(' '));
  const displayed = f.shown.at(-1).split(' ').map(Number);
  assert.deepEqual(displayed, range(1, ids.at(-1)), 'the preview must cover every decoded frame exactly once');
  return ids;
}

function fixture(t, language = 'tr', { ignoreAbort = false, detectLanguage, fastPreview } = {}) {
  const session = new AbortController();
  const requests = [], shown = [], recording = [];
  let now = 0, overlap = false;
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(performance, 'now', () => now);
  t.mock.method(globalThis, 'fetch', (url, { signal, body, headers }) => new Promise((resolve, reject) => {
    const file = body.get('file');
    const last = requests.at(-1);
    if (last && !last.replied && !last.signal.aborted) overlap = true;
    const dictation = new Headers(headers).get('X-WebBrain-Dictation');
    requests.push({ url, signal, file, dictation, frames: (file.size - 44) / 3200, resolve });
    if (!ignoreAbort) signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  }));
  const preview = createOfflinePreview({ ...target, language, detectLanguage, fastPreview }, session.signal, text => shown.push(text));
  t.after(() => {
    session.abort();
    assert.equal(overlap, false, 'Companion accepts only one transcription at a time');
  });
  return {
    requests, shown, session,
    frames(n, level = 2000) {
      for (let i = 0; i < n; ++i) {
        const frame = new Int16Array(1600).fill(level);
        frame[0] = recording.length + 1;
        recording.push(frame);
        preview.send(frame);
      }
    },
    untilRequest(count, maxFrames) {
      for (let i = 0; i < maxFrames && requests.length < count; ++i) this.frames(1);
      assert.equal(requests.length, count, 'scheduler stopped advancing');
    },
    async advance(ms) {
      now += ms;
      t.mock.timers.tick(ms);
      await tick();
    },
    async reply(text, status = 200, accelerator) {
      const request = requests.at(-1);
      assert.ok(request && !request.replied && !request.signal.aborted, 'expected an outstanding request');
      request.replied = true;
      const headers = accelerator ? { 'X-WebBrain-Preview': accelerator } : {};
      request.resolve(status === 204 ? new Response(null, { status, headers }) : Response.json({ text }, { status, headers }));
      await tick();
    },
    stop: preview.stop,
    finish: () => preview.finish(recording),
  };
}

test('CUDA advances only the first preview and preserves every frame across rollover', async t => {
  const f = fixture(t, 'en', { fastPreview: true });
  let previous = 0;
  for (const end of [13, 25, 50, 75, 100, 125, 150]) {
    const before = f.requests.length;
    f.frames(end - previous - 1);
    assert.equal(f.requests.length, before, 'preview started too early before frame ' + end);
    f.frames(1);
    assert.equal(f.requests.length, before + 1);
    await replyWithIds(f, end > 100 ? 101 : 1, end);
    previous = end;
  }
  const result = f.finish();
  assert.deepEqual(await frameIds(f.requests.at(-1)), range(1, 150));
  await f.reply('Complete');
  assert.equal(await result, 'Complete');
});

test('an empty early CUDA preview still retries at frame 25 with the complete opening', async t => {
  const f = fixture(t, 'tr', { fastPreview: true });
  f.frames(13);
  await f.reply('  ');
  f.frames(11);
  assert.equal(f.requests.length, 1);
  assert.deepEqual(f.shown, []);
  f.frames(1);
  await replyWithIds(f, 1, 25);
});

test('a failed early CUDA request respects server backoff and keeps the opening', async t => {
  const f = fixture(t, 'tr', { fastPreview: true });
  f.frames(13);
  await f.reply('unavailable', 503);
  f.frames(49);
  assert.equal(f.requests.length, 1);
  f.frames(1);
  await replyWithIds(f, 1, 63);
});

test('CUDA requires 13 voiced frames, keeping small gaps in the actual WAV', async t => {
  const f = fixture(t, 'tr', { fastPreview: true });
  f.frames(6);
  f.frames(3, 0);
  f.frames(6);
  assert.equal(f.requests.length, 0);
  f.frames(1);
  await replyWithIds(f, 1, 16);
  f.frames(8);
  assert.equal(f.requests.length, 1);
  f.frames(1);
  await replyWithIds(f, 1, 25);
});

test('a short pause preview consumes the one-time CUDA acceleration', async t => {
  const f = fixture(t, 'en', { fastPreview: true });
  f.frames(6);
  f.frames(5, 0);
  await replyWithIds(f, 1, 11);
  f.frames(13);
  assert.equal(f.requests.length, 1);
  f.untilRequest(2, 12);
  await replyWithIds(f, 12);
});

test('CUDA never overlaps an early decode and still respects slow-worker cooldown', async t => {
  const f = fixture(t, 'tr', { fastPreview: true });
  f.frames(13);
  f.frames(12);
  await f.advance(1000);
  await replyWithIds(f, 1, 13);
  f.frames(7);
  assert.equal(f.requests.length, 1);
  f.frames(1);
  await replyWithIds(f, 1, 33);
});

test('Auto waits for CUDA detection and then previews without another frame', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(13);
  assert.match(f.requests[0].dictation, /^detect /);
  assert.equal(f.requests[0].frames, 12.5);
  await f.reply('', 204, 'cuda');
  assert.equal(f.requests.length, 2);
  await replyWithIds(f, 1, 13);
  f.frames(12);
  await replyWithIds(f, 1, 25);
});

test('late CUDA detection includes speech received during detection and keeps frame 25 due', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(21);
  assert.equal(f.requests.length, 1);
  await f.reply('', 204, 'cuda');
  await replyWithIds(f, 1, 21);
  f.frames(3);
  assert.equal(f.requests.length, 2);
  f.frames(1);
  await replyWithIds(f, 1, 25);
});

for (const [status, accelerator] of [[204, 'cpu'], [204, undefined], [503, 'cuda'], [200, 'cuda']]) {
  test('Auto respects detector status ' + status + ' and ' + (accelerator || 'no') + ' header over a CUDA prepare', async t => {
    const f = fixture(t, 'auto', { detectLanguage: true, fastPreview: true });
    f.frames(13);
    assert.match(f.requests[0].dictation, /^detect /);
    f.frames(3);
    await f.reply('', status, accelerator);
    f.frames(8);
    assert.equal(f.requests.length, 1);
    f.frames(1);
    await replyWithIds(f, 1, 25);
  });
}

test('early Auto detection preserves the original 25-frame preview schedule', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(12);
  assert.equal(f.requests.length, 0);
  f.frames(1);
  assert.match(f.requests[0].dictation, /^detect /);
  assert.equal(f.requests[0].frames, 12.5);
  await f.reply('not a transcript');
  assert.deepEqual(f.shown, []);
  f.frames(11);
  assert.equal(f.requests.length, 1);
  f.frames(1);
  assert.equal(f.requests[1].dictation, f.requests[0].dictation.replace('detect ', 'preview '));
  await replyWithIds(f, 1, 25);
});

test('speech resuming during an early pause preview still starts exactly one detection', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(8);
  f.frames(5, 0);
  assert.match(f.requests[0].dictation, /^preview /);
  f.frames(5);
  assert.equal(f.requests.length, 1);
  await f.reply('short');
  assert.match(f.requests[1].dictation, /^detect /);
  assert.equal(f.requests[1].frames, 12.5);
  await f.reply('', 204);
  f.frames(25);
  assert.match(f.requests[2].dictation, /^preview /);
  await f.reply('longer');
  assert.equal(f.requests.length, 3);
  assert.deepEqual(f.shown, ['short', 'short longer']);
});

test('slow Auto detection keeps the first preview in the short window without skipping pending speech', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(67);
  await f.reply('', 204);
  await replyWithIds(f, 1, 60);
  f.frames(25);
  await replyWithIds(f, 1, 92);
  f.frames(25);
  await replyWithIds(f, 93, 117);
});

test('a pause during detection remains due if the speaker starts again before the result', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true });
  f.frames(13);
  f.frames(5, 0);
  f.frames(2);
  assert.equal(f.requests.length, 1);
  await f.reply('', 204);
  assert.equal(f.requests.length, 2);
  await replyWithIds(f, 1, 20);
});

test('an unrecognized capability never starts early language detection', async t => {
  const f = fixture(t, 'auto', { detectLanguage: 'true' });
  f.frames(25);
  assert.match(f.requests[0].dictation, /^preview /);
  await replyWithIds(f, 1, 25);
});

test('a stalled detector releases the due preview on timeout even when its fetch ignores abort', async t => {
  const f = fixture(t, 'auto', { detectLanguage: true, ignoreAbort: true });
  f.frames(30);
  const detection = f.requests[0];
  await f.advance(13999);
  assert.equal(f.requests.length, 1);
  await f.advance(1);
  assert.ok(detection.signal.aborted);
  assert.equal(f.requests.length, 2);
  assert.match(f.requests[1].dictation, /^preview /);
  detection.resolve(new Response(null, { status: 204 }));
  await tick();
  assert.equal(f.requests.length, 2);
  await replyWithIds(f, 1, 30);
});

test('quiet input and short noises never generate a transcript request', t => {
  const f = fixture(t);
  f.frames(100, 20);
  f.frames(1);
  f.frames(80, 0);
  assert.equal(f.requests.length, 0);
});

test('pauses retain earlier phrases without repeating them on each revision', async t => {
  const f = fixture(t);
  f.frames(9);
  f.frames(4, 0);
  assert.equal(f.requests.length, 0);
  f.frames(1, 0);
  await f.reply('Merhaba.');
  f.frames(200, 0);
  assert.equal(f.requests.length, 1);
  f.frames(25);
  await f.reply('Bugün');
  f.frames(8);
  f.frames(5, 0);
  await f.reply('Bugün nasılsın?');
  assert.deepEqual(f.shown, ['Merhaba.', 'Merhaba. Bugün', 'Merhaba. Bugün nasılsın?']);
});

test('silence right after a periodic update keeps the phrase without another upload', async t => {
  const f = fixture(t);
  f.frames(25);
  await f.reply('İlk cümle.');
  f.frames(40, 0);
  f.frames(1);
  assert.equal(f.requests.length, 1);
  f.frames(10);
  f.frames(5, 0);
  assert.ok(f.requests.at(-1).frames < 25);
  await f.reply('İkinci cümle.');
  assert.equal(f.shown.at(-1), 'İlk cümle. İkinci cümle.');
});

test('fast and ordinary decodes revise the same phrase until its window is full', async t => {
  const f = fixture(t);
  f.frames(25);
  for (const [index, latency] of [100, 900, 400, 1000].entries()) {
    f.frames(latency / 100);
    await f.advance(latency);
    assert.equal(f.requests.length, index + 1);
    await replyWithIds(f, 1, (index + 1) * 25);
    f.untilRequest(index + 2, 25);
  }
  await replyWithIds(f, 101, 125);
});

test('a three-second decode backs off and coalesces subsequent speech', async t => {
  const f = fixture(t);
  f.frames(25);
  f.frames(30);
  assert.equal(f.requests.length, 1);
  await f.advance(3000);
  await replyWithIds(f, 1, 25);
  f.frames(20);
  assert.equal(f.requests.length, 1, 'allow time for the worker to recover');
  f.untilRequest(2, 15);
  const second = await replyWithIds(f);
  assert.ok(second.includes(26) && second.at(-1) >= 76);
  f.untilRequest(3, 25);
  await replyWithIds(f, second.at(-1) + 1);
});

test('a six-second first decode preserves frames 1–25 and every later frame across slow replies', async t => {
  const f = fixture(t);
  f.frames(25);
  f.frames(60);
  await f.advance(6000);
  assert.equal(f.requests.length, 1);
  await replyWithIds(f, 1, 25);
  // At frame 145 the old scheduler uploaded only 46–145 and erased 1–25.
  f.frames(60);
  assert.equal(f.requests.length, 2);
  assert.equal((await frameIds(f.requests[1]))[0], 26, 'the second clip must start immediately after frame 25');
  f.frames(40);
  await f.advance(6000);
  await replyWithIds(f, 26, 125);
  f.untilRequest(3, 40);
  f.frames(60);
  await f.advance(6000);
  await replyWithIds(f, 126, 225);
  f.untilRequest(4, 40);
  await replyWithIds(f, 226, 325);
  const result = f.finish();
  assert.deepEqual(await frameIds(f.requests.at(-1)), range(1, 325));
  await f.reply('Full recording');
  assert.equal(await result, 'Full recording');
});

test('a late latency spike commits exactly the last revision, without duplicating its tail', async t => {
  const f = fixture(t);
  for (const end of [25, 50]) {
    f.frames(25);
    await replyWithIds(f, 1, end);
  }
  f.frames(25);
  f.frames(40);
  await f.advance(4000);
  await replyWithIds(f, 1, 75);
  f.untilRequest(4, 45);
  await replyWithIds(f, 76, 155);
});

test('consecutive failed previews retain the oldest undecoded frames for retry', async t => {
  const f = fixture(t);
  f.frames(25);
  for (const [index, status] of [503, 409].entries()) {
    f.frames(30);
    await f.advance(3000);
    await f.reply('error', status);
    assert.deepEqual(f.shown, []);
    f.untilRequest(index + 2, 25);
  }
  await replyWithIds(f, 1, 100);
  f.untilRequest(4, 25);
  await replyWithIds(f, 101, 150);
});

test('failure at the window boundary preserves the last good text and all later speech', async t => {
  const f = fixture(t);
  for (const end of [25, 50, 75]) {
    f.frames(25);
    await replyWithIds(f, 1, end);
  }
  f.frames(25);
  f.frames(20);
  await f.advance(2000);
  await f.reply('', 200);
  assert.equal(f.shown.length, 3);
  f.untilRequest(5, 35);
  assert.ok((await replyWithIds(f)).includes(76));
});

test('continuous preview clips stay bounded while Stop transcribes the full two minutes', async t => {
  const f = fixture(t);
  for (let i = 0; i < 48; ++i) {
    f.frames(25);
    assert.equal(f.requests.at(-1).frames, (i % 4 + 1) * 25);
    await f.reply('phrase ' + i);
  }
  assert.equal(f.requests.length, 48);
  assert.equal(f.shown[4], 'phrase 3 phrase 4');
  const result = f.finish();
  assert.deepEqual(await frameIds(f.requests.at(-1)), range(1, 1200));
  await f.reply('Complete');
  assert.equal(await result, 'Complete');
});

test('automatic detection can finish its extra pass and keeps the first words after eight seconds', async t => {
  const f = fixture(t, 'auto');
  f.frames(25);
  f.frames(90);
  await f.advance(9000);
  await replyWithIds(f, 1, 25);
  f.frames(10);
  await replyWithIds(f, 26, 125);
  f.frames(100);
  await f.advance(12000);
  assert.ok(f.requests.at(-1).signal.aborted);
  const result = f.finish();
  assert.deepEqual(await frameIds(f.requests.at(-1)), range(1, 225));
  await f.reply('Complete');
  assert.equal(await result, 'Complete');
});

test('a stuck preview times out independently and leaves the final recording intact', async t => {
  const f = fixture(t);
  f.frames(25);
  await f.advance(8000);
  f.frames(100);
  assert.equal(f.requests.length, 1);
  assert.ok(f.requests[0].signal.aborted);
  const result = f.finish();
  assert.equal(f.requests[1].frames, 125);
  assert.equal(f.requests[1].signal.aborted, false);
  await f.reply('Complete');
  assert.equal(await result, 'Complete');
});

test('Stop immediately sends the full WAV even if the preview fetch ignores abort', async t => {
  const f = fixture(t, 'tr', { ignoreAbort: true });
  f.frames(40);
  const preview = f.requests[0];
  const result = f.finish();
  assert.ok(preview.signal.aborted);
  assert.equal(f.finish(), result);
  assert.equal(f.requests.length, 2);
  assert.match(preview.dictation, /^preview [0-9a-f-]{36}$/);
  assert.equal(f.requests[1].dictation, preview.dictation.replace('preview ', 'final '));
  assert.deepEqual(await frameIds(f.requests[1]), range(1, 40));
  await f.reply('Final transcript');
  assert.equal(await result, 'Final transcript');
  preview.resolve(Response.json({ text: 'late preview' }));
  await tick();
  assert.deepEqual(f.shown, []);
  assert.equal(f.requests.length, 2);
});

test('cancellation during the audio flush prevents the final upload', async t => {
  const f = fixture(t);
  f.frames(30);
  f.stop();
  assert.ok(f.requests[0].signal.aborted);
  f.frames(25);
  f.session.abort();
  await assert.rejects(f.finish(), { name: 'AbortError' });
  await f.advance(1000);
  assert.equal(f.requests.length, 1);
  assert.deepEqual(f.shown, []);
});

test('legacy busy retries remain bounded and keep the same recording ID', async t => {
  const f = fixture(t);
  f.frames(30);
  const result = f.finish().catch(error => error);
  assert.ok(f.requests[0].signal.aborted);
  assert.equal(f.requests.length, 2);
  for (const delay of [100, 200, 400, 800]) {
    await f.reply('busy', 409);
    await f.advance(delay);
  }
  await f.reply('busy', 409);
  assert.match((await result).message, /HTTP 409/);
  assert.deepEqual(f.requests.map(r => r.frames), [25, 30, 30, 30, 30, 30]);
  const final = f.requests[0].dictation.replace('preview ', 'final ');
  assert.ok(f.requests.slice(1).every(r => r.dictation === final));
  assert.ok(f.requests.every(r => r.url === target.url));
  assert.deepEqual(f.shown, []);
});

test('cancellation during a busy retry prevents all further requests', async t => {
  const f = fixture(t);
  f.frames(3);
  const result = assert.rejects(f.finish(), { name: 'AbortError' });
  await f.reply('busy', 409);
  f.session.abort();
  await f.advance(1000);
  await result;
  assert.equal(f.requests.length, 1);
});
