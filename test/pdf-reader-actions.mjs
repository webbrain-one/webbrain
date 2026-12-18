import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';
import { registerPdfReader } from '../src/chrome/src/ui/pdf-reader-actions.js';

function buildPdf(count) {
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Annot /Subtype /Link /Rect [20 180 160 200] /A << /S /URI /URI (https://www.example.org/article) >> >>',
    '<< /Type /Annot /Subtype /Link /Rect [0 0 20 20] /A << /S /URI /URI (mailto:someone@example.org) >> >>'];
  const pages = [];
  for (let n = 1; n <= count; n++) {
    const id = objects.length + 1;
    pages.push(`${id} 0 R`);
    const data = `BT /F1 12 Tf 20 240 Td (Document heading ${n}.) Tj 0 -20 Td (A second line.) Tj ET\n`;
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 300] /Resources << /Font << /F1 3 0 R >> >> /Annots [4 0 R 5 0 R] /Contents ${id + 1} 0 R >>`,
      `<< /Length ${data.length} >>\nstream\n${data}endstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${pages.join(' ')}] /Count ${count} >>`;
  let pdf = '%PDF-1.4\n';
  const entries = ['0000000000 65535 f '];
  objects.forEach((object, index) => {
    entries.push(`${String(pdf.length).padStart(10, '0')} 00000 n `);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  return Buffer.from(`${pdf}xref\n0 ${entries.length}\n${entries.join('\n')}\ntrailer\n<< /Size ${entries.length} /Root 1 0 R >>\nstartxref\n${pdf.length}\n%%EOF\n`);
}

const url = 'https://viewer.invalid/sample.pdf';
const sender = { id: 'extension', url: 'https://viewer.invalid/src/ui/sidepanel.html?standalone=1' };
const request = { type: 'WB_PDF_READER', tabId: 37, url, token: 'view' };

test('incomplete scans never report globally unique matches', async () => {
  let reader, reads = 0;
  const api = { runtime: { id: sender.id, getURL: path => new URL(path, url).href,
    onMessage: { addListener(callback) { reader = callback; } } } };
  const pageText = async () => { reads++; return 'x'.repeat(550); };
  registerPdfReader({ api, streamInfo: { tabId: 37, originalUrl: url }, pdf: { numPages: 101 }, pageText });
  const run = op => new Promise(resolve => reader({ ...request, op, passages: ['x'] }, sender, resolve));
  assert.deepEqual(await run('match'), { ok: false, matches: [], truncated: true });
  assert.equal(reads, 0);
  const guide = await run('guide');
  assert.equal(guide.truncated, true);
  assert.equal(guide.steps.length, 100);
  assert.equal(guide.steps[0].text.length, 500);
  assert.equal(reads, 100);
  registerPdfReader({ api, streamInfo: { tabId: 37, originalUrl: url }, pdf: { numPages: 1 }, pageText });
  assert.deepEqual((await run('match')).matches, []);
});

for (const [build, engine, api] of [['chrome', chromium, 'chrome'], ['firefox', firefox, 'browser']]) {
  test(`${build} PDF viewer jumps to a unique quote across lines on a virtualized page`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const pdf = buildPdf(24);
    await page.route('**/*', async route => {
      const { hostname, pathname } = new URL(route.request().url());
      if (hostname !== 'viewer.invalid') return route.abort();
      if (pathname === '/sample.pdf') return route.fulfill({ contentType: 'application/pdf', body: pdf });
      if (pathname === '/favicon.ico') return route.fulfill({ status: 404, body: '' });
      const body = await readFile(new URL(`../src/${build}${pathname}`, import.meta.url));
      const contentType = pathname.endsWith('.html') ? 'text/html'
        : pathname.endsWith('.css') ? 'text/css' : 'text/javascript';
      await route.fulfill({ body, contentType });
    });
    await page.addInitScript(({ api, request, sender }) => {
      window[api] ??= {};
      Object.assign(window[api], {
        tabs: { getCurrent: async () => ({ id: request.tabId }) },
        runtime: {
          id: sender.id, getURL: path => new URL(path, request.url).href,
          onMessage: { addListener(fn) { window.reader = fn; } },
          sendMessage: async () => ({ ok: true, bytes: await (await fetch(request.url)).arrayBuffer() }),
        },
      });
      window.ask = (data, origin) => new Promise(resolve => {
        const claimed = window.reader({ ...request, ...data }, { ...sender, ...origin }, resolve);
        if (claimed !== true) resolve('ignored');
      });
    }, { api, request, sender });
    const viewer = `https://viewer.invalid/src/ui/pdf-handler.html?url=${encodeURIComponent(url)}&tabId=37`;
    await page.goto(viewer);
    await page.waitForFunction(() => !!window.reader);
    const send = (args, from) => page.evaluate(([args, from]) => ask(args, from), [args, from]);
    assert.equal(await send({ op: 'guide' }, { url: 'https://example.org/' }), 'ignored');
    assert.equal(await send({ op: 'guide' }, { id: 'other-extension' }), 'ignored');
    assert.equal(await send({ op: 'guide', tabId: 21 }), 'ignored');
    assert.equal(await send({ op: 'guide', url: url + '?other' }), 'ignored');
    assert.equal(await send({ op: 'guide', type: 'unrelated' }), 'ignored');
    const links = await send({ op: 'links' });
    assert.deepEqual(links.links.map(link => link.url), ['https://www.example.org/article']);
    const guide = await send({ op: 'guide', url: viewer });
    assert.equal(guide.steps.length, 24);
    assert.deepEqual(guide.steps.at(-1), { index: 23, title: 'Page 24', text: 'Document heading 24. A second line.' });
    const quote = 'heading   24.\n A second';
    const { matches } = await send({ op: 'match', passages: [quote, 'Document heading', 'A second line.', 'HEADING 24.', 'no such quote'] });
    assert.deepEqual(matches, [{ index: 23, quote }]);
    assert.equal(await page.locator('[data-page-number="24"] canvas').count(), 0);
    assert.ok((await send({ op: 'show', ...matches[0] })).ok);
    const marker = page.locator('[data-page-number="24"] .pdf-reader-highlight span');
    assert.ok(await marker.count() >= 2);
    const box = await marker.first().boundingBox();
    assert.ok(box.y >= 0 && box.y < 600 && box.width > 0);
    await send({ op: 'clear', token: 'different' });
    assert.ok(await marker.count());
    await send({ op: 'clear' });
    assert.equal(await marker.count(), 0);
    assert.ok((await send({ op: 'show', index: 22 })).ok);
    assert.ok(await page.locator('[data-page-number="23"] .pdf-reader-highlight span').count());
    assert.equal((await send({ op: 'show', index: 22, quote: 'absent' })).ok, false);
    assert.equal((await send({ op: 'show', index: 25 })).ok, false);
    assert.deepEqual(errors, []);
  });
}
