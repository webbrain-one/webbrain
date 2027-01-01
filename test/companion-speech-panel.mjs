import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:8327/companion/';
const panel = 'apps/webbrain-systray/internal/panel/assets/';
const installFailure = 'Whisper CUDA installation failed. Check your connection and available storage';

// Serve only the embedded panel assets. The API and live state are simulated,
// so no installed Companion, NVIDIA hardware or real downloads are involved.
async function openPanel(t, language = 'en') {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url === base) return route.fulfill({ path: panel + 'index.html' });
    if (url.startsWith(base + 'static/')) return route.fulfill({ path: panel + url.slice((base + 'static/').length) });
    errors.push(url);
    return route.abort();
  });
  await page.addInitScript(language => {
    window.snapshot = {
      language, os: 'windows', welcomed: true, local: { phase: 'running' }, decision: {},
      speech: { download_bytes: 583000000, cuda_available: true, cuda_bytes: 735571214 },
    };
    window.posts = [];
    window.livePosts = [];
    window.liveReads = 0;
    window.EventSource = class extends EventTarget {
      constructor() {
        super();
        window.updateSpeech = patch => {
          Object.assign(snapshot.speech, patch);
          this.dispatchEvent(new MessageEvent('state', { data: JSON.stringify(snapshot) }));
        };
      }
    };
    window.fetch = async (path, options) => {
      if (options.headers['X-Companion-Key'] !== 'fixture') throw Error('missing panel key');
      if (path === '/companion/api/state' && options.method === 'GET') return Response.json(snapshot);
      if (path === '/companion/api/voice/live/state' && options.method === 'GET') {
        liveReads++;
        return Response.json(window.live || { id: '' });
      }
      if (path.startsWith('/companion/api/voice/live/')) livePosts.push([path, JSON.parse(options.body)]);
      posts.push([options.method, path]);
      return window.failure ? Response.json({ error: failure }, { status: 409 }) : Response.json({});
    };
  }, language);
  await page.goto(base + '#k=fixture&view=speech');
  const sheet = page.getByRole('dialog');
  await sheet.waitFor();
  t.after(() => assert.deepEqual(errors, []));
  return {
    page, sheet, update: patch => page.evaluate(p => updateSpeech(p), patch),
    button: name => sheet.getByRole('button', { name, exact: true }),
    posts: () => page.evaluate(() => posts),
  };
}

test('Live Voice needs a fresh opt-in for the selected engine, language and local port on macOS', async t => {
  const { page, sheet, button, posts } = await openPanel(t, 'tr');
  const setup = button('Canlı Ses’i ayarla');
  assert.equal(await setup.count(), 0);
  await page.evaluate(() => {
    snapshot.os = 'darwin';
    snapshot.voice = { available: true, enabled: true, phase: 'ready', model: '' };
    updateSpeech({ engine: 'tinyasr' });
  });
  await setup.click();
  const start = button('Dinlemeyi başlat');
  assert.ok(await start.isDisabled());
  assert.match(await sheet.innerText(), /kısayolunu kapatın/);
  await page.evaluate(() => { snapshot.voice.enabled = false; updateSpeech({}); });
  assert.ok(await start.isDisabled());
  assert.match(await sheet.innerText(), /WebBrain Compass’ı kaydedin/);
  await page.evaluate(() => { snapshot.voice.model = 'compass'; updateSpeech({}); });
  const consent = sheet.getByRole('checkbox');
  await consent.check();
  assert.ok(await start.isEnabled());
  await sheet.getByLabel('Ses motoru').selectOption('mini');
  assert.ok(await start.isDisabled());
  assert.match(await sheet.innerText(), /127\.0\.0\.1/);
  await consent.check();
  await sheet.getByRole('spinbutton').fill('8511');
  assert.ok(await start.isDisabled());
  assert.deepEqual(await posts(), []);
  await consent.check();
  await start.click();
  assert.deepEqual(await page.evaluate(() => livePosts), [
    ['/companion/api/voice/live/start', { mode: 'mini', port: 8511, language: 'tr', consent: true }],
  ]);
  assert.ok(await start.isDisabled());
  assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('Live Voice exposes session text only in the active sheet and binds approval to a reviewed job ID', async t => {
  const { page, sheet, button } = await openPanel(t);
  await page.evaluate(() => {
    snapshot.os = 'darwin';
    snapshot.voice = { available: true, model: 'compass' };
    updateSpeech({ engine: 'tinyasr' });
  });
  await button('Set up Live Voice').click();
  assert.match(await sheet.innerText(), /up to three recent exchanges/);
  await sheet.getByRole('checkbox').check();
  await button('Start listening').click();
  await page.evaluate(() => {
    window.live = {
      id: 'session', mode: 'tiny', language: 'en', paused: false, heard: 'What time is it?', partial: '',
      points: ['<img src=x>', 'Notes'], reply: 'The clock says <b>three</b>.', current: { id: 1, text: 'First' },
      pending: [{ id: 8, text: 'Second', review: false }, { id: 9, text: 'Third', review: true }],
    };
    Object.assign(snapshot.voice, { live: true, enabled: true, phase: 'listening' });
    updateSpeech({});
  });
  await button('Approve').waitFor();
  assert.match(await sheet.innerText(), /What time is it\?/);
  assert.match(await sheet.innerText(), /<b>three<\/b>/);
  assert.match(await sheet.innerText(), /Checklist milk and eggs.*Chart March 2 and April 4/);
  assert.match(await sheet.innerText(), /Approving a task pauses the queue/);
  assert.equal(await sheet.locator('#live-points li').count(), 2);
  assert.equal(await sheet.locator('img, b').count(), 0);
  assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
  await button('Pause').click();
  await page.evaluate(() => { live.paused = true; });
  await button('Resume').click();
  await button('Move first').click();
  await button('Edit').last().click();
  const draft = sheet.getByRole('textbox');
  await draft.fill('Changed');
  await page.evaluate(() => { live.partial = 'A partial utterance'; });
  await sheet.getByText(/A partial utterance/).waitFor();
  assert.equal(await draft.inputValue(), 'Changed');
  await button('Save for review').click();
  await page.evaluate(() => { live.pending[1] = { id: 10, text: 'Changed', review: true }; });
  await sheet.getByText('Changed', { exact: true }).waitFor();
  await button('Approve').click();
  await page.evaluate(() => { live.pending[1].review = false; live.paused = true; });
  await button('Approve').waitFor({ state: 'detached' });
  assert.ok(await button('Resume').isVisible());
  assert.match(await sheet.innerText(), /Return to the target window/);
  await button('Remove').first().click();
  await button('Stop and clear').click();
  await button('End session').click();
  const calls = await page.evaluate(() => livePosts);
  assert.deepEqual(calls.shift(), ['/companion/api/voice/live/start', { mode: 'tiny', port: 8000, language: 'en', consent: true }]);
  assert.deepEqual(calls, [
    { action: 'pause' }, { action: 'resume' }, { action: 'first', job: 9 },
    { action: 'edit', job: 9, text: 'Changed' }, { action: 'approve', job: 10 },
    { action: 'drop', job: 8 }, { action: 'stop' }, { action: 'end' },
  ].map(body => ['/companion/api/voice/live/control', { id: 'session', ...body }]));
  await page.keyboard.press('Escape');
  await sheet.waitFor({ state: 'hidden' });
  const reads = await page.evaluate(() => liveReads);
  await page.waitForTimeout(450);
  assert.equal(await page.evaluate(() => liveReads), reads);
  assert.doesNotMatch(await page.locator('body').innerText(), /partial utterance|Changed|<b>three/);
  await page.locator('#row-speech').click();
  await button('End session').waitFor();
  await page.evaluate(() => {
    Object.assign(snapshot.voice, { live: false, enabled: false, phase: '' });
    updateSpeech({});
  });
  await button('Set up Live Voice').click();
  assert.ok(await button('Start listening').isDisabled());
  assert.doesNotMatch(await sheet.innerText(), /partial utterance|Changed/);
});

test('Turkish panel translates speech setup, shortcut and command errors and escapes unknown messages', async t => {
  const { page, sheet, update, button } = await openPanel(t, 'tr');
  await update({ error: 'Whisper model download or verification failed. Check your connection and storage' });
  const status = sheet.locator('.status-text');
  const row = page.locator('#row-speech .sub');
  assert.match(await status.innerText(), /Whisper modeli indirilemedi veya doğrulanamadı/);
  assert.equal(await row.innerText(), await status.innerText());
  await page.evaluate(() => { window.failure = 'speech engine is busy'; });
  await button('Tekrar dene').click();
  await page.locator('#toast').waitFor();
  assert.equal(await page.locator('#toast').innerText(), 'Konuşma motoru meşgul.');

  await page.evaluate(() => {
    snapshot.os = 'darwin';
    snapshot.voice = { available: true, error: 'desktop step limit (16) reached' };
    updateSpeech({ ready: true, error: '', cuda_available: false });
  });
  assert.match(await sheet.getByRole('alert').innerText(), /16 adım/);
  await page.evaluate(() => {
    snapshot.voice.error = 'browser disconnected';
    updateSpeech({});
  });
  assert.equal(await sheet.getByRole('alert').innerText(), 'Tarayıcı bağlantısı kesildi.');
  await update({ ready: false, error: '<img src=x> unknown error' });
  assert.equal(await status.innerText(), '<img src=x> unknown error');
  assert.equal(await page.locator('img[src=x]').count(), 0);
});

test('Companion installs CUDA only on request and keeps CPU dictation after cancellation or failure', async t => {
  const { page, sheet, update, button, posts } = await openPanel(t);
  assert.equal(await sheet.getByText(/CUDA/).count(), 0);
  await button('Install').click();
  await update({ installing: true, progress: { done: 100000000, total: 583000000 } });
  assert.match(await sheet.innerText(), /100 MB of 583 MB/);
  await update({ ready: true, has_files: true, installing: false, cuda_available: false });
  assert.equal(await sheet.getByText(/CUDA/).count(), 0);
  await update({ cuda_available: true, running: true });
  const install = button('Install CUDA support');
  assert.ok(await install.isDisabled());
  await update({ running: false });
  assert.deepEqual(await posts(), [['POST', '/companion/api/speech/install']]);
  const note = await install.getAttribute('aria-describedby');
  assert.match(await sheet.locator('#' + note).innerText(), /736 MB download.*CPU/);
  await install.press('Enter');
  await update({ ready: false, installing: true, cuda_installing: true, progress: { done: 200000000, total: 735571214 } });
  assert.match(await sheet.innerText(), /Installing CUDA support.*200 MB of 736 MB/);
  assert.equal(await sheet.locator('.bar span').evaluate(el => el.style.width), '27.2%');
  assert.equal(await sheet.locator('[data-act="ask-speech-remove"]').count(), 0);
  await button('Cancel').click();
  await update({ ready: true, installing: false, cuda_installing: false });
  await install.click();
  await update({ cuda_error: installFailure });
  assert.equal(await sheet.getByRole('alert').innerText(), installFailure);
  assert.equal(await sheet.locator('.status-text').innerText(), 'Ready');
  assert.ok(await install.isEnabled());
  assert.equal(await button('Install').count(), 0);
  assert.deepEqual(await posts(), [
    ['POST', '/companion/api/speech/install'], ['POST', '/companion/api/speech/cuda/install'],
    ['POST', '/companion/api/speech/cancel'], ['POST', '/companion/api/speech/cuda/install'],
  ]);
  await update({ cuda_error: '<img src=x> invalid package' });
  assert.equal(await sheet.getByRole('alert').innerText(), '<img src=x> invalid package');
  assert.equal(await page.locator('[role=alert] img').count(), 0);
});

test('Turkish panel distinguishes installed CUDA from active GPU use and confirms only CUDA removal', async t => {
  const { page, sheet, update, button, posts } = await openPanel(t, 'tr');
  await update({ ready: true, has_files: true, cuda_error: installFailure });
  assert.match(await sheet.getByRole('alert').innerText(), /CUDA desteği kurulamadı/);
  assert.match(await sheet.innerText(), /736 MB.*CPU/);
  await page.evaluate(() => {
    window.failure = 'Whisper CUDA requires Windows x64 and an NVIDIA driver supporting CUDA 12.4 or newer';
  });
  await button('CUDA desteğini kur').click();
  await page.locator('#toast').waitFor();
  assert.match(await page.locator('#toast').innerText(), /CUDA 12\.4 veya üstünü destekleyen/);
  await page.evaluate(() => { window.failure = ''; });
  await update({ cuda_error: '', cuda_installed: true, cuda_available: false, running: true });
  const remove = button('CUDA desteğini kaldır');
  assert.ok(await remove.isDisabled());
  await update({ running: false });
  assert.match(await sheet.getByRole('status').innerText(), /CUDA desteği kurulu.*CPU/);
  await button('Whisper dosyalarını sil').click();
  assert.match(await sheet.getByRole('group').innerText(), /Ses modeli, motoru ve CUDA/);
  await page.keyboard.press('Escape');
  await remove.click();
  assert.match(await sheet.getByRole('group').innerText(), /Yalnızca CUDA desteği.*CPU/);
  await page.keyboard.press('Escape');
  assert.deepEqual(await posts(), [['POST', '/companion/api/speech/cuda/install']]);
  await remove.click();
  assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
  await remove.click();
  await update({ cuda_installed: false, cuda_available: true });
  assert.ok(await button('CUDA desteğini kur').isEnabled());
  assert.equal(await sheet.locator('.status-text').innerText(), 'Hazır');
  assert.deepEqual(await posts(), [['POST', '/companion/api/speech/cuda/install'], ['POST', '/companion/api/speech/cuda/remove']]);
});

test('a failed voice model save keeps both draft choices for retry and shows the active sharing policy', async t => {
  const { page, sheet, button, posts } = await openPanel(t);
  await page.evaluate(() => {
    snapshot.os = 'darwin';
    snapshot.models = ['local/vision'];
    snapshot.voice = { available: true, model: 'compass', vision_model: 'compass' };
    window.failure = 'finish the current voice command first';
    updateSpeech({ ready: true, cuda_available: false });
  });
  const language = sheet.getByRole('combobox', { name: 'Language model' });
  const vision = sheet.getByRole('combobox', { name: 'Vision model' });
  const sharing = sheet.locator('#voice-sharing');
  const save = button('Save choices');
  await language.selectOption('');
  await vision.selectOption('local/vision');
  await save.click();
  assert.equal(await sheet.getByRole('alert').innerText(), 'finish the current voice command first');
  assert.match(await sharing.innerText(), /sends .* to WebBrain Compass/);
  assert.equal(await language.inputValue(), '');
  assert.equal(await vision.inputValue(), 'local/vision');
  assert.ok(await save.isEnabled());

  await page.evaluate(() => { window.failure = ''; });
  await save.click();
  await page.getByText('Model choices saved').waitFor();
  assert.equal(await sheet.getByRole('alert').count(), 0);
  assert.match(await sharing.innerText(), /^No language model/);
  assert.equal(await vision.inputValue(), 'local/vision');
  assert.ok(await save.isDisabled());
  assert.deepEqual(await posts(), [['PATCH', '/companion/api/voice/models'], ['PATCH', '/companion/api/voice/models']]);
});

test('TinyASR allows activation without Whisper and keeps cache removal separate', async t => {
  const { page, sheet, update, button, posts } = await openPanel(t);
  await page.evaluate(() => {
    snapshot.voice = { available: true, dictation_only: true };
    updateSpeech({ engine: 'tinyasr' });
  });
  const choice = sheet.getByRole('combobox', { name: 'Dictation engine' });
  assert.equal(await choice.inputValue(), 'tinyasr');
  assert.match(await sheet.innerText(), /downloads the matching pack on first use/);
  assert.ok(await button('Enable until quit').isEnabled());
  assert.ok(await button('Install').isEnabled());
  assert.deepEqual(await posts(), []);
  await page.evaluate(() => {
    snapshot.voice.enabled = true;
    snapshot.voice.phase = 'ready';
    updateSpeech({ running: true, tiny_running: true, tiny_files: true, progress: { done: 2000000, total: 8000000 } });
  });
  assert.ok(await choice.isDisabled());
  assert.ok(await button('Install').isDisabled());
  assert.match(await sheet.innerText(), /TinyASR.*2 MB of 8 MB/);
  assert.equal(await button('Delete TinyASR files').count(), 0);
  await button('Cancel').click();
  await page.evaluate(() => {
    snapshot.voice.enabled = false;
    updateSpeech({ running: false, tiny_running: false, has_files: true });
  });
  assert.ok(await button('Delete Whisper files').isEnabled());
  await button('Delete TinyASR files').click();
  assert.match(await sheet.getByRole('group').innerText(), /Delete all TinyASR files/);
  await button('Delete').click();
  await update({ tiny_files: false });
  assert.ok(await button('Delete Whisper files').isEnabled());
  await choice.selectOption('whisper');
  await update({ engine: 'whisper' });
  assert.ok(await button('Enable until quit').isDisabled());
  await update({ ready: true });
  assert.ok(await button('Enable until quit').isEnabled());
  assert.deepEqual(await posts(), [
    ['POST', '/companion/api/speech/tiny/cancel'],
    ['POST', '/companion/api/speech/tiny/remove'],
    ['PATCH', '/companion/api/speech/engine'],
  ]);
  assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('Shortcut activation and speech installs exclude each other while Stop and Cancel stay usable', async t => {
  const { page, update, button, posts } = await openPanel(t);
  await page.evaluate(() => {
    snapshot.voice = { available: true, dictation_only: true };
    updateSpeech({ engine: 'tinyasr', installing: true });
  });
  assert.ok(await button('Enable until quit').isDisabled());
  await button('Cancel').click();
  await update({ installing: false });
  assert.ok(await button('Enable until quit').isEnabled());
  await page.evaluate(() => {
    snapshot.voice.enabled = true;
    snapshot.voice.phase = 'ready';
    updateSpeech({});
  });
  assert.ok(await button('Install').isDisabled());
  await update({ ready: true });
  assert.ok(await button('Install CUDA support').isDisabled());
  await update({ cuda_installed: true });
  assert.ok(await button('Remove CUDA support').isDisabled());
  await button('Stop dictation').click();
  await page.evaluate(() => {
    snapshot.voice.enabled = false;
    updateSpeech({});
  });
  assert.ok(await button('Remove CUDA support').isEnabled());
  assert.deepEqual(await posts(), [
    ['POST', '/companion/api/speech/cancel'],
    ['POST', '/companion/api/voice/disable'],
  ]);
});

test('Turkish TinyASR errors stay actionable and a failed engine change restores the current choice', async t => {
  const { page, sheet, update, button } = await openPanel(t, 'tr');
  await page.evaluate(() => {
    snapshot.os = 'darwin';
    snapshot.voice = { available: true, model: '', vision_model: '' };
    window.failure = 'speech engine is busy';
    updateSpeech({ engine: 'tinyasr', tiny_error: 'TinyASR model download or verification failed. Check your connection and storage' });
  });
  const choice = sheet.getByRole('combobox', { name: 'Dikte motoru' });
  assert.match(await sheet.innerText(), /TinyASR dosyaları indirilemedi/);
  assert.ok(await button('Uygulama kapanana kadar aç').isEnabled());
  await choice.selectOption('whisper');
  await page.locator('#toast').waitFor();
  assert.equal(await choice.inputValue(), 'tinyasr');
  assert.ok(await choice.isEnabled());
  await update({ tiny_error: 'TinyASR could not identify the language. Try a longer recording' });
  assert.match(await sheet.innerText(), /TinyASR dili algılayamadı/);
  assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
});
