import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

function paper(publication) {
  const pages = [];
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /Metadata 55 0 R /Dests << /footnote [39 0 R /FitH 250] >> >>', '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Annot /Subtype /Link /Rect [20 225 70 242] /Dest [53 0 R /XYZ 20 225 null] >>',
    '<< /Type /Annot /Subtype /Link /Rect [90 225 148 242] /A << /S /GoTo /D (footnote) >> >>',
    '<< /Type /Annot /Subtype /Link /Rect [160 225 205 242] /A << /S /URI /URI (https://outside.invalid/) >> >>',
  ];
  const captions = {
    12: 'Figure 2: A diagram', 13: 'Table 5. Results', 16: 'Table 7. First caption',
    18: 'Table 7. Second caption', 20: '[4] A reference', 24: 'Appendix',
  };
  for (let n = 1; n <= 24; n++) {
    const id = objects.length + 1;
    pages.push(`${id} 0 R`);
    const body = n === 1
      ? '20 230 Td (Appendix) Tj 70 0 Td (Footnote) Tj 70 0 Td (External) Tj -140 -40 Td (See Figure 2, Table 5, Table 7 or [4].) Tj'
      : `20 235 Td (${captions[n] || 'Document text'}) Tj`;
    const stream = 'BT /F1 12 Tf ' + body + ' ET\n';
    const annotations = n === 1 ? '/Annots [4 0 R 5 0 R 6 0 R]' : '';
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 300] /Resources << /Font << /F1 3 0 R >> >> ${annotations} /Contents ${id + 1} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${pages.join(' ')}] /Count ${pages.length} >>`;
  const xmp = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    + '<rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:prism="http://prismstandard.org/namespaces/basic/2.0/">'
    + '<dc:title><rdf:Alt><rdf:li xml:lang="x-default">A &lt;x-study&gt;study&lt;/x-study&gt;</rdf:li></rdf:Alt></dc:title>'
    + '<dc:creator><rdf:Seq><rdf:li>Ada Short</rdf:li><rdf:li>Ben Long</rdf:li></rdf:Seq></dc:creator>'
    + '<xmp:CreateDate>2024-01-02</xmp:CreateDate><xmp:ModifyDate>2025-02-03</xmp:ModifyDate>'
    + publication + '</rdf:Description></rdf:RDF></x:xmpmeta>\n';
  objects.push('<< /Type /Metadata /Subtype /XML /Length ' + xmp.length + ' >>\nstream\n' + xmp + 'endstream');
  objects.push('<< /CreationDate (D:20240102) /ModDate (D:20250203) >>');
  let pdf = '%PDF-1.4\n';
  const refs = ['0000000000 65535 f '];
  for (const [i, obj] of objects.entries()) {
    refs.push(`${String(pdf.length).padStart(10, '0')} 00000 n `);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  }
  return Buffer.from(`${pdf}xref\n0 ${refs.length}\n${refs.join('\n')}\ntrailer\n<< /Size ${refs.length} /Root 1 0 R /Info 56 0 R >>\nstartxref\n${pdf.length}\n%%EOF\n`);
}

for (const [build, engine, api] of [['chrome', chromium, 'chrome'], ['firefox', firefox, 'browser']]) {
  test(`${build} internal PDF links and unique text references restore the reading offset`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 980, height: 630 } });
    page.setDefaultTimeout(4500);
    let publication = '<dc:date>2018</dc:date><prism:publicationDate>2019-07-29</prism:publicationDate>';
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const { hostname, pathname } = new URL(route.request().url());
      if (hostname !== 'viewer.invalid') {
        errors.push(hostname);
        return route.abort();
      }
      if (pathname === '/sample.pdf') return route.fulfill({ contentType: 'application/pdf', body: paper(publication) });
      if (pathname === '/favicon.ico') return route.fulfill({ status: 404, body: '' });
      const body = await readFile(new URL(`../src/${build}${pathname}`, import.meta.url));
      const contentType = pathname.endsWith('.html') ? 'text/html' : pathname.endsWith('.css') ? 'text/css' : 'text/javascript';
      await route.fulfill({ body, contentType });
    });
    const url = 'https://viewer.invalid/sample.pdf';
    await page.addInitScript(({ api, url }) => {
      window[api] ??= {};
      Object.assign(window[api], {
        tabs: { getCurrent: async () => ({ id: 37 }) },
        runtime: {
          id: 'fixture', getURL: path => new URL(path, url).href, onMessage: { addListener() {} },
          sendMessage: async () => ({ ok: true, bytes: await (await fetch(url)).arrayBuffer() }),
        },
      });
    }, { api, url });
    await page.goto(`https://viewer.invalid/src/ui/pdf-handler.html?url=${encodeURIComponent(url)}&tabId=37`);
    const controls = page.locator('[data-page-number="1"] .pdf-reference');
    const stage = page.locator('#pdf-stage');
    const back = page.locator('#pdf-jump-back');
    await controls.first().waitFor();
    const tags = page.locator('head meta[name^="citation_"]');
    await tags.first().waitFor({ state: 'attached' });
    assert.deepEqual(await tags.evaluateAll(nodes => nodes.map(tag => [tag.name, tag.content])), [
      ['citation_title', 'A <x-study>study</x-study>'],
      ['citation_author', 'Ada Short'], ['citation_author', 'Ben Long'],
      ['citation_publication_date', '2019-07-29'],
    ]);
    assert.equal(await page.locator('x-study').count(), 0);
    assert.equal(await controls.count(), 6, 'only internal links and numbered references');
    assert.equal(await back.isVisible(), false);
    await stage.evaluate(el => { el.scrollTop = 147; });
    const position = () => stage.evaluate(el => [el.scrollLeft, el.scrollTop]);
    const before = await position();

    for (const [id, target] of [[0, 24], [1, 17], [2, 12], [3, 13], [5, 20]]) {
      const source = controls.nth(id);
      await source.waitFor();
      if (id === 1) {
        await source.focus();
        await page.keyboard.press('Enter');
      } else {
        const box = await source.boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      }
      await back.waitFor();
      assert.match(await back.textContent(), /Back to page 1/);
      assert.equal(await page.locator('#page-number').inputValue(), String(target));
      const mark = page.locator('[data-page-number="' + target + '"] .pdf-jump-target');
      assert.equal(await mark.count(), 1);
      assert.equal(await controls.count(), 0, 'the source page is virtualized away');
      await back.click();
      await back.waitFor({ state: 'hidden' });
      assert.deepEqual(await position(), before);
    }
    await controls.nth(4).focus();
    await page.keyboard.press('Enter');
    await page.getByText(/No unique destination/).waitFor();
    assert.deepEqual(await position(), before);
    assert.equal(await back.isVisible(), false);
    // A PDF with no stated publication date must remain undated even when
    // both the document info dictionary and XMP contain file timestamps.
    publication = '';
    await page.reload();
    await tags.first().waitFor({ state: 'attached' });
    assert.equal(await page.locator('head meta[name="citation_publication_date"]').count(), 0);
    assert.deepEqual(errors, []);
  });
}
