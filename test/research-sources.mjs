import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { researchSource, sourceListText } from '../src/chrome/src/ui/research-sources.js';
import { researchCopy } from '../src/chrome/src/ui/locales/research-copy.mjs';
import { LANGUAGES } from '../src/chrome/src/ui/i18n.js';

const read = (build, path) => readFile(new URL('../src/' + build + '/src/ui/' + path, import.meta.url), 'utf8');

test('research sources and complete language labels ship identically in both browsers', async () => {
  for (const path of ['research-sources.js', 'locales/research-copy.mjs']) {
    assert.equal(await read('chrome', path), await read('firefox', path));
  }
  const en = researchCopy('en');
  for (const { code } of LANGUAGES) {
    const labels = researchCopy(code);
    assert.deepEqual(Object.keys(labels), Object.keys(en));
    assert.ok(Object.values(labels).every(label => label?.trim()), code);
    if (code !== 'en') assert.notEqual(labels['sp.recommended.paper_summary'], en['sp.recommended.paper_summary'], code);
  }
});

test('successful reads preserve versioned links and filter failed, private or signed locations', () => {
  const href = 'https://arxiv.org/pdf/1705.03122v2';
  const result = { success: true, title: 'Paper https://example.org/?token=secret' };
  assert.deepEqual(researchSource(result, href), { url: href, title: 'Paper' });
  assert.equal(researchSource({ text: 'An article' }, href, 'read_page')?.url, href);
  assert.equal(researchSource({ text: 'An error', success: false }, href, 'read_page'), null);
  assert.equal(researchSource({ text: 'An error' }, href, 'fetch_url'), null);
  for (const url of [
    'https://user:password@site.org/paper', 'file:///private.pdf', 'https://site.org/secret?key=secret',
    'http://127.0.0.1:8765/', 'http://router.local/', 'https://api.openalex.org/works?search=private',
    'javascript:alert(1)', 'https://site.org/share/secret',
  ]) {
    assert.equal(researchSource({ ...result, url }, href), null, url);
  }
  for (const bad of [{ success: false }, { success: true, status: 429 }, { error: 'failed' }, {}]) {
    assert.equal(researchSource(bad, href), null);
  }
  const entry = sourceListText([{ href, title: '100% {evil} \\input{foo}' }], 'bibtex');
  assert.match(entry, /@misc\{webbrain1/);
  assert.match(entry, /1705\.03122v2/);
  assert.doesNotMatch(entry, /\\input|\{evil\}|year =|author =/);
});

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  const { compactRunUiData } = await import('../src/' + build + '/src/run-ui-journal.js');
  const { fetchUrl } = await import('../src/' + build + '/src/network/network-tools.js');
  const { ABSTRACT_FIELDS } = await import('../src/' + build + '/src/network/literature-records.js');
  const doi = 'https://doi.org/10.1109/tpami.2022.3152247';
  const refs = [
    { url: doi, title: 'A Survey on Vision Transformer', access: 'abstract-only' },
    { url: 'https://openalex.org/W102', title: 'Next work', access: 'metadata-only' },
  ];

  test(build + ' journal keeps only public references from complete OpenAlex literature records across replay', async t => {
    const url = 'https://api.openalex.org/works?search=private-query&select=' + ABSTRACT_FIELDS;
    const results = [
      { id: 'https://openalex.org/W101', title: refs[0].title, doi,
        abstract_inverted_index: { 'Private': [0], 'excerpt.': [1] },
        open_access: { oa_url: 'https://elsewhere.org/file.pdf' } },
      { id: refs[1].url, title: 'Next work https://tracker.org/?token=private', doi: 'https://doi.org.evil.org/10.1111/foo' },
    ];
    t.mock.method(globalThis, 'fetch', async () => Object.defineProperty(Response.json({ results }), 'url', { value: url }));
    const raw = await fetchUrl(url, {}, { literatureSearch: true });
    const compact = (result, name = 'fetch_url') => compactRunUiData('tool_result', { name, result });
    const event = compact(raw);
    assert.deepEqual(event.openAlex, refs);
    assert.deepEqual(compactRunUiData('tool_result', event), event);
    const saved = [...refs.map(row => ({ ...row, abstract_excerpt: 'private', oa_url: 'https://elsewhere.org/' })),
      { ...refs[0], url: doi + '?token=private' }, { ...refs[1], url: 'https://openalex.org.evil.org/W102' }];
    assert.deepEqual(compactRunUiData('tool_result', { ...event, openAlex: saved }), event);
    assert.doesNotMatch(JSON.stringify(event), /private|excerpt|elsewhere|evil\.org|tracker/i);
    assert.equal(compact(await fetchUrl(url)).openAlex, undefined, 'ordinary OpenAlex fetch');
    assert.equal(compact(raw, 'research_url').openAlex, undefined);
    for (const changed of [
      { status: 429 }, { error: 'denied' }, { success: false }, { offset: 1 }, { hasMore: true },
      { url: url.replace('api.openalex.org', 'api.openalex.org.evil.org') },
      { url: url.replace('works?', 'works/W333?') }, { url: 'https://example.org/', openAlex: refs },
    ]) assert.equal(compact({ ...raw, ...changed }).openAlex, undefined);
  });

  test(build + ' Crossref fallback keeps only complete metadata-only DOI references through replay', async t => {
    const url = 'https://api.crossref.org/works?query.bibliographic=private-query&rows=5&select=DOI,title,author,URL,published';
    const items = Array.from({ length: 5 }, (_, i) => ({
      DOI: '10.1109/Access.2022.' + i, title: ['Speech recognition ' + i],
      URL: 'https://elsewhere.org/private', published: { 'date-parts': [[2022, 8]] },
      author: [{ given: 'First', family: 'Author', affiliation: [{ name: 'Private '.repeat(300) }] },
        { name: 'Institute' }, { family: 'Third' }],
    }));
    const data = { status: 'ok', 'message-type': 'work-list', message: { 'total-results': 1234, items } };
    t.mock.method(globalThis, 'fetch', async url => Object.defineProperty(Response.json(data), 'url', { value: String(url) }));
    const load = (link = url) => fetchUrl(link, {}, { literatureSearch: true });
    const compact = result => compactRunUiData('tool_result', { name: 'fetch_url', result });
    const raw = await load();
    assert.equal(raw.hasMore, false);
    const view = JSON.parse(raw.json);
    assert.equal(view.count, 1234);
    assert.equal(view.results.length, 5);
    assert.deepEqual(view.results[0], {
      title: 'Speech recognition 0', publication_year: 2022, authors: [{ name: 'First Author' }, { name: 'Institute' }],
      more_authors: 1, doi: 'https://doi.org/' + items[0].DOI, access: 'metadata-only',
    });
    assert.doesNotMatch(raw.json, /elsewhere|private/i);
    const expected = items.map(work => ({ url: 'https://doi.org/' + work.DOI, title: work.title[0], access: 'metadata-only' }));
    const event = compact(raw);
    assert.deepEqual(event, { name: 'fetch_url', result: { success: true }, crossref: expected });
    assert.deepEqual(compactRunUiData('tool_result', event), event);
    const untrusted = [ ...expected, { ...expected[0], access: 'abstract-only' },
      { ...expected[0], url: 'https://openalex.org/W123' }, { ...expected[0], url: 'https://doi.org/10.1109/test?key=private' } ];
    assert.deepEqual(compactRunUiData('tool_result', { ...event, crossref: untrusted }), event);
    assert.deepEqual(compact(await load(url.replace('query.bibliographic', 'query.author'))), event);
    assert.equal(compact(await fetchUrl(url)).crossref, undefined);
    for (const change of [
      { status: 429 }, { error: 'denied' }, { success: false }, { truncated: true }, { hasMore: true }, { offset: 10 },
      { url: url.replace('api.crossref.org', 'api.crossref.org.invalid') }, { url: url.replace('/works?', '/other?') },
      { url: url.replace('query.bibliographic', 'unknown') }, { url: 'https://example.org/' },
    ]) assert.equal(compact({ ...raw, ...change }).crossref, undefined);
    for (const DOI of ['https://doi.org/10.1234/abc', '10.1234/../private', '10.1234/test#page=2', '10.1234/' + 'a'.repeat(257)]) {
      items[0].DOI = DOI;
      assert.deepEqual(compact(await load()).crossref, expected.slice(1));
    }
    data.status = 'failed';
    assert.equal(compact(await load()).crossref, undefined);
  });

  test(build + ' Crossref author search preserves the matching byline author and the published order', async t => {
    const url = 'https://api.crossref.org/works?query.author=Third%20Author&rows=5&select=DOI,title,author,URL,published';
    const items = [{ DOI: '10.1109/Access.2022.1', title: ['Speech recognition'],
      published: { 'date-parts': [[2022, 8]] },
      author: [{ given: 'First', family: 'Lead' }, { given: 'Second', family: 'Co' },
        { given: 'Third', family: 'Author' }, { given: 'Fourth', family: 'Last' }] }];
    const data = { status: 'ok', 'message-type': 'work-list', message: { 'total-results': 1, items } };
    t.mock.method(globalThis, 'fetch', async link => Object.defineProperty(Response.json(data), 'url', { value: String(link) }));
    const load = query => fetchUrl(url.replace('Third%20Author', encodeURIComponent(query)), {}, { literatureSearch: true });
    const row = JSON.parse((await load('Third Author')).json).results[0];
    assert.deepEqual(row.authors, [{ name: 'First Lead' }, { name: 'Second Co' }]);
    assert.equal(row.more_authors, 2);
    assert.deepEqual(row.matched_author, { name: 'Third Author' });
    assert.deepEqual(JSON.parse((await load('Author, Third')).json).results[0].matched_author, { name: 'Third Author' });
    assert.equal(JSON.parse((await load('First Lead')).json).results[0].matched_author, undefined);
    assert.equal(JSON.parse((await load('Someone Else')).json).results[0].matched_author, undefined);
  });

  test(build + ' shows actual reads in a collapsible list with working copy actions after restore', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 320, height: 600 } });
    page.setDefaultTimeout(4000);
    await page.route('https://panel.invalid/**', async route => {
      const path = new URL(route.request().url()).pathname.slice(1);
      if (path === 'agent/paper-evidence.js') {
        return route.fulfill({ contentType: 'text/javascript', body: await read(build, '../' + path) });
      }
      if (!path) return route.fulfill({ contentType: 'text/html', body:
        '<link rel="stylesheet" href="page-actions.css"><div id="thread"><div id="answer"><div class="message-content"><p class="message-text">Result</p><div class="message-actions"></div></div></div></div>' });
      if (!/^[\w-]+\.(js|css)$/.test(path)) return route.abort();
      return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript', body: await read(build, path) });
    });
    await page.goto('https://panel.invalid/');
    await page.evaluate(async refs => {
      const { startResearchSources, trackResearchRead, installResearchSourceCopy } = await import('./research-sources.js');
      const answer = document.querySelector('#answer');
      const thread = document.querySelector('#thread');
      const translate = key => key;
      window.copies = [];
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => copies.push(value) } });
      installResearchSourceCopy(thread, translate);
      startResearchSources(answer, 'chrome-extension://id/src/ui/pdf-handler.html?url=https%3A%2F%2Farxiv.org%2Fpdf%2F1706.03762v7');
      const log = (event, data) => trackResearchRead(answer, event, data, translate);
      log('tool_call', { name: 'read_page', args: {} });
      log('tool_result', { name: 'read_page', result: { text: 'An article' } });
      // Upgrade an already-listed document without duplicating it on replay.
      for (let i = 0; i < 2; i++) {
        log('tool_call', { name: 'read_page', args: {} });
        log('tool_result', { name: 'read_page', result: { success: true, totalPages: 10 },
          evidencePages: [{ page: 1, label: 'abstract' }, { page: 8, label: 'results table' },
            { page: 8, label: 'results prose' }, { page: 11, label: 'discussion' }] });
      }
      for (const id of ['1', '2', '3']) {
        log('tool_call', { name: 'read_pdf', callId: id, args: { url: 'https://arxiv.org/pdf/1705.03122v' + id } });
      }
      for (const id of ['3', '1', '2']) {
        log('tool_result', { name: 'read_pdf', callId: id, evidencePage: id === '2' ? 7 : 333,
          result: { success: id !== '1', title: '<img onerror="alert(1)">', totalPages: 15 } });
      }
      log('tool_result', { name: 'research_url', result: { success: true, url: 'https://arxiv.org/pdf/1705.03122v2' } });
      log('tool_result', { name: 'fetch_url', result: { success: true, url: 'https://site.org/?token=secret' } });
      log('tool_result', { name: 'done', result: { success: true, url: 'https://made-up.org/' } });
      answer.dataset.literatureSearch = 'true';
      for (let i = 0; i < 2; i++) log('tool_result', { name: 'fetch_url', result: { success: true }, openAlex: refs });
      log('tool_result', { name: 'fetch_url', result: { success: true }, crossref: [
        { url: 'https://doi.org/10.5220/0012396300003654', title: 'Speech recognition', access: 'metadata-only' },
      ] });
      thread.innerHTML = thread.innerHTML;
    }, refs);
    const excerpts = page.locator('.paper-excerpts');
    assert.equal(await excerpts.isVisible(), true);
    assert.match(await excerpts.innerText(), /PDF excerpts/);
    assert.deepEqual(await excerpts.locator('a').allTextContents(), ['abstract p. 1', 'results table, results prose p. 8']);
    assert.deepEqual(await excerpts.locator('a').evaluateAll(links => links.map(a => a.href)), [
      'https://arxiv.org/pdf/1706.03762v7#page=1', 'https://arxiv.org/pdf/1706.03762v7#page=8',
    ]);
    const records = page.locator('details.research-sources.openalex');
    assert.match(await records.locator('summary').innerText(), /OpenAlex \(2\)/);
    await records.locator('summary').press('Enter');
    assert.deepEqual(await records.locator('a').evaluateAll(links => links.map(a => a.href)), refs.map(r => r.url));
    assert.match(await records.innerText(), /A Survey on Vision Transformer.*abstract-only/);
    const fallback = page.locator('details.research-sources.crossref');
    assert.match(await fallback.locator('summary').innerText(), /Crossref \(1\)/);
    await fallback.locator('summary').press('Enter');
    assert.equal(await fallback.locator('a').getAttribute('href'), 'https://doi.org/10.5220/0012396300003654');
    assert.match(await fallback.innerText(), /Speech recognition.*metadata-only/);
    const details = page.locator('details.research-sources:not(.openalex,.crossref)');
    assert.match(await details.locator('summary').innerText(), /\(3\)/);
    await details.locator('summary').press('Enter');
    assert.deepEqual(await details.locator('a').allTextContents(), [
      'arxiv.org/pdf/1706.03762v7', 'arxiv.org/pdf/1705.03122v3', 'arxiv.org/pdf/1705.03122v2#page=7',
    ]);
    assert.equal(await details.locator('img').count(), 0);
    await details.locator('[data-source-copy="markdown"]').click();
    await details.locator('[data-source-copy="bibtex"]').click();
    const [md, bibtex] = await page.evaluate(() => copies);
    assert.match(md, /1705\.03122v2/);
    assert.doesNotMatch(md + bibtex, /#page=8/);
    assert.equal(bibtex.match(/@misc/g).length, 3);
    assert.doesNotMatch(md + bibtex, /secret|made-up|03122v1/);
  });
}
