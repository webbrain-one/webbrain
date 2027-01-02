// Run with Node and Playwright from the worktree. No login or extension download.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function check(browser, language, mode) {
  const page = await browser.newPage({ viewport: { width: 440, height: 760 } });
  const origin = 'http://127.0.0.1:8327';
  const errors = [], requests = [];
  page.setDefaultTimeout(4000);
  page.on('pageerror', err => errors.push(err.message));
  await page.addInitScript(() => { window.EventSource = class extends EventTarget {}; });
  await page.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    assert.equal(url.origin, origin);
    if (url.pathname === '/companion/api/state') {
      return route.fulfill({ json: { language, os: 'linux', gnome_tray: mode !== 'kde',
        welcomed: true, running: true, version: 'dev', base_url: origin, api_key: 'fixture',
        accounts: [], providers: [], models: [], local: { plan: {}, system: {} },
        voice: {}, decision: {}, speech: {}, update: {}, compass: {} } });
    }
    if (url.pathname.startsWith('/companion/api/')) {
      assert.equal(req.headers()['x-companion-key'], 'fixture');
      if (req.method() === 'GET') {
        assert.equal(url.pathname, '/companion/api/tray/gnome');
        assert.notEqual(mode, 'kde');
        return route.fulfill({ json: { state: mode } });
      }
      requests.push([url.pathname, req.postData()]);
      return route.fulfill({ json: { state: 'ready' } });
    }
    const file = url.pathname === '/companion/' ? 'index.html' : url.pathname.slice('/companion/static/'.length);
    return route.fulfill({ path: path.resolve(__dirname, '../internal/panel/assets', file) });
  });
  await page.goto(origin + '/companion/#k=fixture');
  await page.locator('h1').waitFor();
  const setup = page.locator('[data-act="tray-setup"]');
  if (mode === 'kde' || mode === 'ready') {
    assert.equal(await setup.count(), 0);
  } else {
    await setup.waitFor();
    assert.match(await setup.innerText(), /AppIndicator/);
    if (mode === 'unzip') assert.match(await page.locator('.notice').innerText(), /unzip/);
    await setup.click();
    await setup.waitFor({state: 'hidden'});
    assert.deepEqual(requests.shift(), ['/companion/api/tray/gnome/' + (mode === 'enable' ? 'enable' : 'install'), null]);
  }
  await page.evaluate(() => { location.hash = 'view=hermes-create'; });
  await page.locator('#agent-name').fill('--clone');
  await page.keyboard.press('Enter');
  await page.locator('.error-box').waitFor();
  assert.equal(requests.length, 0);
  await page.locator('#agent-name').fill('denemeci');
  await page.locator('[data-act="agent-create"]').click();
  await page.locator('#agent-name').waitFor({ state: 'hidden' });
  assert.deepEqual(requests, [['/companion/api/hermes/create', '{"name":"denemeci"}']]);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const language of ['en', 'tr']) {
      for (const mode of ['install', 'enable', 'unzip', 'ready', 'kde']) await check(browser, language, mode);
    }
    console.log('PASS Linux tray setup and agent creation EN/TR');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
