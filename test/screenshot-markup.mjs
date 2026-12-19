import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// Render the extension's editor, CSS and locale dictionaries against a local
// screenshot card. No extension permissions, API credentials or live site.
const html = `<!doctype html>
<meta charset="utf-8">
<link rel="stylesheet" href="/styles/sidepanel.css">
<link rel="stylesheet" href="/src/ui/screenshot-markup.css">
<div class="screenshot-result" data-screenshot-attachment-id="original" data-staged-screenshot="keep-me">
  <img class="screenshot-result-image" alt="Screenshot">
  <div class="screenshot-result-actions"><button class="screenshot-save-btn">Save as…</button></div>
</div>
<script type="module">
  import { bindScreenshotMarkup } from '/src/ui/screenshot-markup.js';
  window.bind = () => bindScreenshotMarkup(document);
  window.fixture = (width, height) => {
    const original = document.createElement('canvas');
    original.width = width;
    original.height = height;
    const ctx = original.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(0, 0, 10, 10);
    document.querySelector('.screenshot-result-image').src = original.toDataURL();
    window.bind();
  };
  window.fixture(200, 140);
</script>`;

async function drag(page, x1, y1, x2, y2) {
  const box = await page.locator('.markup-preview').boundingBox();
  await page.mouse.move(box.x + box.width * x1, box.y + box.height * y1);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * x2, box.y + box.height * y2, { steps: 4 });
  await page.mouse.up();
}

async function savePng(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Save PNG copy' }).click(),
  ]);
  assert.equal(download.suggestedFilename(), 'webbrain-screenshot-marked.png');
  const bytes = await readFile(await download.path());
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  await page.locator('dialog').waitFor({ state: 'detached' });
  return bytes;
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: mark up a local screenshot and download a separate PNG`, async t => {
    const base = new URL(`../src/${build}/`, import.meta.url);
    const panel = await readFile(new URL('src/ui/sidepanel.js', base), 'utf8');
    assert.match(panel, /function rebindScreenshotSaveButtons\([^)]*\) \{[^}]*bindScreenshotMarkup\(root\)/);
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: 360, height: 680 } });
    page.setDefaultTimeout(20_000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === 'https://fixture.test') {
        if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
        if (/^\/(?:styles\/sidepanel\.css|src\/ui\/(?:locales\/)?[\w-]+\.(?:m?js|css))$/.test(url.pathname)) {
          const body = await readFile(new URL(url.pathname.slice(1), base));
          return route.fulfill({ contentType: url.pathname.endsWith('.css') ? 'text/css' : 'text/javascript', body });
        }
      }
      errors.push(url.href);
      return route.abort();
    });
    await page.goto('https://fixture.test/');
    const button = name => page.getByRole('button', { name, exact: true });
    const editor = page.getByRole('dialog', { name: 'Mark up' });
    const preview = page.locator('.markup-preview');
    const card = page.locator('.screenshot-result');
    const before = await card.innerHTML();
    await button('Mark up').click();
    await preview.waitFor();
    assert.match(await editor.innerText(), /original and any screenshot attached to chat stay unchanged/);
    assert.ok(await button('Save PNG copy').isDisabled());
    await preview.focus();
    for (const key of ['Enter', 'ArrowRight', 'ArrowDown', 'Enter']) await page.keyboard.press(key);
    assert.ok(await button('Save PNG copy').isEnabled());
    await page.keyboard.press('Control+z');
    assert.ok(await button('Save PNG copy').isDisabled());
    await drag(page, 0.25, 0.2, 0.8, 0.2);
    await button('Clear').click();
    assert.ok(await button('Undo').isDisabled());
    await button('Cancel').click();
    await editor.waitFor({ state: 'detached' });
    assert.equal(await card.innerHTML(), before);

    // Restored HTML has no event listeners. Rebinding repeatedly must keep
    // exactly one functional action and preserve the staged attachment.
    await card.evaluate(el => { el.outerHTML = el.outerHTML; window.bind(); window.bind(); });
    assert.equal(await button('Mark up').count(), 1);
    await button('Mark up').click();
    await preview.waitFor();
    await drag(page, 0.2, 0.2, 0.8, 0.2);
    await button('Highlight').click();
    await drag(page, 0.8, 0.6, 0.2, 0.4);
    await button('Cover').click();
    await drag(page, 0.2, 0.7, 0.8, 0.9);
    await drag(page, 0.01, 0.01, 0.18, 0.96);
    await button('Undo').click();
    const png = await savePng(page);
    const pixels = await page.evaluate(async data => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      const copy = document.createElement('canvas');
      copy.width = img.naturalWidth;
      copy.height = img.naturalHeight;
      const ctx = copy.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const pixel = (x, y) => [...ctx.getImageData(x, y, 1, 1).data];
      return {
        dimensions: [copy.width, copy.height], corner: pixel(5, 5),
        arrow: pixel(100, 27), highlight: pixel(100, 70), cover: pixel(100, 112),
      };
    }, png.toString('base64'));
    assert.deepEqual(pixels.dimensions, [200, 140]);
    assert.deepEqual(pixels.corner, [0, 255, 0, 255]);
    assert.ok(pixels.arrow[0] > 200 && pixels.arrow[1] < 100 && pixels.arrow[2] < 100);
    assert.ok(pixels.highlight[0] === 255 && pixels.highlight[1] > 210 &&
      pixels.highlight[2] > 100 && pixels.highlight[2] < 200);
    assert.deepEqual(pixels.cover, [17, 24, 39, 255]);
    assert.equal(await card.innerHTML(), before);
    assert.equal(await card.getAttribute('data-screenshot-attachment-id'), 'original');
    assert.equal(await card.getAttribute('data-staged-screenshot'), 'keep-me');

    await page.evaluate(() => window.fixture(160, 18000));
    await page.locator('.screenshot-result-image').evaluate(img => { img.style.maxHeight = '240px'; });
    await button('Mark up').click();
    await preview.waitFor();
    assert.equal(await page.locator('.markup-size').textContent(), '160 × 18000 → 145 × 16384');
    await drag(page, 0.1, 0.001, 0.8, 0.001);
    const resized = await savePng(page);
    assert.deepEqual([resized.readUInt32BE(16), resized.readUInt32BE(20)], [145, 16384]);
    await button('Mark up').click();
    await preview.waitFor();
    await page.keyboard.press('Escape');
    await editor.waitFor({ state: 'detached' });
    // Unavailable or malformed local screenshots must not start an export.
    await page.evaluate(() => {
      const img = document.querySelector('.screenshot-result-image');
      img.src = 'data:image/png;base64,broken';
      window.bind();
    });
    await button('Mark up').click();
    await page.getByRole('alert').waitFor();
    assert.ok(await button('Save PNG copy').isDisabled());
    await button('Cancel').click();
    await page.evaluate(() => {
      document.querySelector('.screenshot-result-image').removeAttribute('src');
      window.bind();
    });
    assert.equal(await button('Mark up').count(), 0);
    assert.deepEqual(errors, []);
  });
}
