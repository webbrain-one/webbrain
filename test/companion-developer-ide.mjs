import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:8327/companion/';
const assets = 'apps/webbrain-systray/internal/panel/assets/';

// Run the actual embedded settings panel with a synthetic state stream. No
// packages are installed and no IDE is launched by these tests.
async function settings(t, language = 'en', available = true) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url === base) return route.fulfill({ path: assets + 'index.html' });
    if (url.startsWith(base + 'static/')) return route.fulfill({ path: assets + url.slice((base + 'static/').length) });
    errors.push(url);
    return route.abort();
  });
  await page.addInitScript(({ language, available }) => {
    const snapshot = {
      language, welcomed: true, os: 'darwin', local: { phase: 'running' }, decision: {}, speech: {}, update: { dev: true },
      developer_ide: { available, enabled: false, phase: 'off', version: '1.2.3' },
    };
    window.posts = [];
    window.EventSource = class extends EventTarget {
      constructor() {
        super();
        window.patchIDE = patch => {
          Object.assign(snapshot.developer_ide, patch);
          this.dispatchEvent(new MessageEvent('state', { data: JSON.stringify(snapshot) }));
        };
      }
    };
    window.fetch = async (path, { method, headers, body }) => {
      if (headers['X-Companion-Key'] !== 'fixture') throw Error('missing panel key');
      if (path === '/companion/api/state' && method === 'GET') return Response.json(snapshot);
      if (method !== 'POST' || body !== undefined || !path.startsWith('/companion/api/developer-ide/')) throw Error('unexpected request');
      posts.push(path.split('/').at(-1));
      if (window.failure) return Response.json({ error: failure }, { status: 409 });
      return Response.json({ ok: true });
    };
  }, { language, available });
  await page.goto(base + '#k=fixture&view=settings');
  await page.getByRole('dialog').waitFor();
  t.after(() => assert.deepEqual(errors, []));
  const region = page.getByRole('region', { name: 'Developer IDE' });
  return {
    page, region, toggle: region.getByRole('checkbox'),
    button: name => region.getByRole('button', { name, exact: true }),
    update: patch => page.evaluate(patch => patchIDE(patch), patch),
    posts: () => page.evaluate(() => posts),
  };
}

test('Companion installs Pi Web only on opt-in and waits for an explicit open request', async t => {
  const { page, region, toggle, button, update, posts } = await settings(t);
  assert.equal(await toggle.isChecked(), false);
  const text = await region.innerText();
  assert.match(text, /for your account \(about 600 MB\)/);
  assert.match(text, /downloads a private copy of Node\.js and npm/);
  assert.match(text, /Models sync automatically under the WebBrain Companion provider/);
  assert.match(text, /New chats use Compass by default when available/);
  assert.match(text, /separate profile keeps your personal Pi settings and sessions unchanged/);
  assert.match(text, /read and edit files and run commands/);
  assert.match(text, /Other apps on this computer can reach Pi Web/);
  assert.match(text, /tray menu/);
  assert.deepEqual(await posts(), []);
  await toggle.click();
  await update({ enabled: true, phase: 'installing' });
  assert.ok(await toggle.isChecked());
  assert.ok(await button('Cancel').isEnabled());
  assert.equal(await button('Open in browser').count(), 0);
  await update({ phase: 'ready' });
  assert.match(await region.innerText(), /keeps Pi Web installed and preserves its profile and sessions/);
  assert.match(await region.getByRole('status').innerText(), /Ready · 1\.2\.3/);
  assert.deepEqual(await posts(), ['enable']);
  await button('Open in browser').click();
  await update({ phase: 'starting' });
  assert.equal(await button('Open in browser').count(), 0);
  await update({ phase: 'running' });
  assert.ok(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth));
  await button('Open in browser').click();
  await button('Stop').click();
  await update({ phase: 'stopping' });
  assert.ok(await toggle.isDisabled());
  await update({ phase: 'ready' });
  assert.ok(await toggle.isChecked());
  await toggle.click();
  await update({ enabled: false, phase: 'off' });
  assert.equal(await region.getByRole('button').count(), 0);
  assert.deepEqual(await posts(), ['enable', 'open', 'open', 'stop', 'disable']);
});

test('Companion translates IDE errors, retries and cancels setup in Turkish', async t => {
  const { page, region, toggle, button, update, posts } = await settings(t, 'tr');
  const text = await region.innerText();
  assert.match(text, /WebBrain Companion sağlayıcısı altında otomatik olarak eşitlenir/);
  assert.match(text, /Compass kullanılabiliyorsa yeni sohbetlerde varsayılan model olur/);
  assert.match(text, /Kişisel Pi ayarların ve oturumların değişmez/);
  await page.evaluate(() => { window.failure = 'Developer IDE is busy'; });
  await toggle.click();
  await page.locator('#toast').waitFor();
  assert.equal(await page.locator('#toast').innerText(), 'Developer IDE meşgul.');
  assert.equal(await toggle.isChecked(), false);
  await page.evaluate(() => { window.failure = ''; });
  await update({ enabled: true, phase: 'error', error: 'Could not install Pi Web' });
  assert.equal(await region.getByRole('alert').innerText(), 'Pi Web kurulamadı.');
  await update({ error: 'Could not sync Companion models with Pi Web' });
  assert.equal(await region.getByRole('alert').innerText(), 'Companion modelleri Pi Web ile eşitlenemedi.');
  await update({ error: '<img src=x> failed' });
  assert.equal(await region.getByRole('alert').innerText(), '<img src=x> failed');
  assert.equal(await region.locator('img').count(), 0);
  await button('Tekrar dene').click();
  await update({ phase: 'installing', error: '' });
  await button('Vazgeç').click();
  assert.deepEqual(await posts(), ['enable', 'enable', 'disable']);
});

test('Companion hides the Developer IDE controls when unavailable', async t => {
  const { region, posts } = await settings(t, 'en', false);
  assert.equal(await region.count(), 0);
  assert.deepEqual(await posts(), []);
});
