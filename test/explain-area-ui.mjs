import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

// Real dialog, input events, raster crop and file encoding. The extension API is
// the boundary of this fixture so we can reproduce a tab switch mid-capture.
for (const [build, engine, api] of [['chrome', chromium, 'chrome'], ['firefox', firefox, 'browser']]) {
  test(`${build} area picker only returns the reviewed crop`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const { pathname, hostname } = new URL(route.request().url());
      if (hostname !== 'panel.invalid') return route.abort();
      if (pathname === '/') {
        return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
          <link rel="stylesheet" href="/styles/sidepanel.css">
          <link rel="stylesheet" href="/src/ui/explain-area.css">
          <button id="open">Explain an area</button>` });
      }
      const file = new URL(`../src/${build}${pathname}`, import.meta.url);
      const contentType = pathname.endsWith('.css') ? 'text/css' : 'text/javascript';
      await route.fulfill({ body: await readFile(file), contentType });
    });
    await page.goto('https://panel.invalid/');
    await page.evaluate(async api => {
      document.documentElement.dataset.theme = api === 'browser' ? 'light' : 'dark';
      const event = () => {
        const listeners = new Set();
        return {
          addListener: f => listeners.add(f), removeListener: f => listeners.delete(f),
          emit: (...args) => listeners.forEach(fn => fn(...args)), count: () => listeners.size,
        };
      };
      window.active = { id: 9, active: true, windowId: 5, url: 'https://fixture.invalid/doc.pdf' };
      window.tabs = {
        onActivated: event(), onUpdated: event(), onRemoved: event(),
        query: async opts => opts.active && opts.currentWindow ? [{ ...window.active }] : [],
      };
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'red';
      ctx.fillRect(0, 0, 800, 400);
      const dataUrl = canvas.toDataURL();
      ctx.fillStyle = 'blue';
      ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = 'lime';
      ctx.fillRect(400, 0, 400, 400);
      const modelDataUrl = canvas.toDataURL();
      window.messages = [];
      window[api] ??= {};
      Object.assign(window[api], { tabs: window.tabs, runtime: {
        async sendMessage(message) {
          window.messages.push(message);
          if (window.switchBack) {
            tabs.onActivated.emit({ tabId: 70, windowId: 5 });
            tabs.onActivated.emit({ tabId: 9, windowId: 5 });
          }
          return window.captureError ? { ok: false, error: 'Redaction failed' }
            : { ok: true, dataUrl, modelDataUrl, modelRedactionReady: true };
        },
      } });
      const { selectArea } = await import('/src/ui/explain-area.js');
      document.querySelector('button').onclick = () => {
        window.result = selectArea(9).then(async file => {
          if (!file) return null;
          const bitmap = await createImageBitmap(file);
          ctx.drawImage(bitmap, 0, 0);
          return {
            width: bitmap.width, height: bitmap.height, type: file.type, name: file.name,
            start: [...ctx.getImageData(0, 0, 1, 1).data],
            end: [...ctx.getImageData(bitmap.width - 1, bitmap.height - 1, 1, 1).data],
          };
        }, error => error.message);
      };
    }, api);

    const open = () => page.locator('#open').click();
    const result = () => page.evaluate(() => window.result);
    const stage = page.locator('.area-stage');
    const add = page.getByRole('button', { name: 'Add to draft' });
    await open();
    await stage.waitFor();
    assert.ok(await add.isDisabled());
    const { x, y, width, height } = await stage.boundingBox();
    await page.mouse.move(x + width * .75, y + height * .75);
    await page.mouse.down();
    await page.mouse.move(x + width * .25, y + height * .25, { steps: 4 });
    assert.ok(await add.isDisabled());
    await page.mouse.up();
    assert.deepEqual(await page.evaluate(() => messages), [
      { target: 'background', action: 'capture_viewport_screenshot', tabId: 9 },
    ]);
    if (process.env.AREA_UI_OUTPUT) await page.screenshot({ path: join(process.env.AREA_UI_OUTPUT, `area-${build}.png`) });
    await add.click();
    const crop = await result();
    assert.equal(crop.name, 'webbrain-area.png');
    assert.equal(crop.type, 'image/png');
    assert.ok(Math.abs(crop.width - 400) < 5 && Math.abs(crop.height - 200) < 5);
    assert.deepEqual(crop.start, [0, 0, 255, 255]);
    assert.deepEqual(crop.end, [0, 255, 0, 255]);

    await page.setViewportSize({ width: 280, height: 500 });
    await open();
    await stage.waitFor();
    assert.ok(await stage.evaluate(el => el === document.activeElement));
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    const keyboard = await result();
    assert.equal(keyboard.width, 400);
    assert.equal(keyboard.height, 204);
    await open();
    await stage.waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await result(), null);

    await open();
    await stage.waitFor();
    await page.keyboard.press('ArrowUp');
    await page.evaluate(() => { active.url += '#page=2'; });
    await add.click();
    assert.match(await result(), /changed/);
    await open();
    await stage.waitFor();
    await page.evaluate(() => tabs.onUpdated.emit(9, { status: 'loading' }));
    assert.match(await result(), /changed/);
    await page.evaluate(() => { window.switchBack = true; });
    await open();
    assert.match(await result(), /changed/);
    await page.evaluate(() => { window.switchBack = false; window.captureError = true; });
    await open();
    assert.equal(await result(), 'Redaction failed');
    assert.equal(await page.locator('dialog').count(), 0);
    assert.deepEqual(await page.evaluate(() => [
      tabs.onActivated.count(), tabs.onUpdated.count(), tabs.onRemoved.count(),
    ]), [0, 0, 0]);
    assert.deepEqual(errors, []);
  });
}
