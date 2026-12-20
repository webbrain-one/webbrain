import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
import { readFile } from 'node:fs/promises';
import * as selections from '../src/chrome/src/ui/saved-selections.js';
import { getSelectionShortcutLocalization } from '../src/chrome/src/selection-shortcut-i18n.js';

const pageUrl = 'https://example.org/paper?session=123#secret';
const viewer = 'chrome-extension://wb/src/ui/pdf-handler.html';
const fromTab = { id: 'wb', tab: { id: 1, incognito: false }, url: pageUrl, frameId: 0 };
const fromPanel = { id: 'wb', url: 'chrome-extension://wb/src/ui/sidepanel.html?mode=ask' };
const metadata = {
  title: 'Fresh evidence', authors: ['Ada Lovelace', 'Turing, Alan'],
  date: '2026-12-01', journal: 'Studies', doi: '10.2345/research',
};

function background(t) {
  const data = {};
  let receive;
  const send = (message, sender = fromTab) => new Promise((resolve, reject) => {
    if (!receive(message, sender, resolve)) reject(new Error('No handler for ' + message.type));
  });
  globalThis.browser = {
    runtime: {
      id: 'wb',
      getURL: path => 'chrome-extension://wb/' + path,
      onMessage: { addListener: listener => { receive = listener; } },
      sendMessage: msg => send(msg, fromPanel),
    },
    tabs: {
      query: async () => [{ id: 1, incognito: false }],
      get: async id => ({ id, incognito: id === 2 }),
    },
    storage: { local: {
      get: async key => ({ [key]: structuredClone(data[key]) }),
      set: async patch => { Object.assign(data, structuredClone(patch)); },
      remove: async key => { delete data[key]; },
    } },
  };
  t.after(() => { delete globalThis.browser; });
  selections.registerSelectionSaving();
  return (action, payload = {}, sender = fromTab) => send({
    type: 'WB_SELECTION_LOCAL', text: 'A quote', meta: metadata, action, ...payload,
  }, sender);
}

test('the two selection builds stay identical', async () => {
  for (const path of ['ui/saved-selections.js', 'ui/paper-links.js', 'content/selection-shortcut.js', 'selection-shortcut-i18n.js']) {
    assert.equal(await readFile('src/chrome/src/' + path, 'utf8'), await readFile('src/firefox/src/' + path, 'utf8'));
  }
});

test('source links omit credentials, sensitive paths, non-public hosts and tracking parameters', () => {
  for (const value of [
    'file:///home/private.pdf', 'data:text/html,test', 'https://example.org/token/abc',
    'https://192.168.1.4/notes', 'https://[::1]/', 'http://localhost:8000',
    'https://wiki.internal/notes', 'https://example.org/ab%40example.com', 'chrome-extension://id',
  ]) assert.equal(selections.selectionSourceUrl(value), '');
  assert.equal(selections.selectionSourceUrl('https://me:secret@site.org/study?token=abc#secret'), 'https://site.org/study');
  assert.equal(selections.selectionSourceUrl('https://openreview.net/forum?id=abcd&utm=test'), 'https://openreview.net/forum?id=abcd');
  assert.equal(selections.selectionSourceUrl(pageUrl, 4), 'https://example.org/paper#page=4');
});

test('saved research links keep validated article identifiers and drop other query data', () => {
  const safe = selections.selectionSourceUrl;
  const plos = 'https://journals.plos.org/plosone/article';
  const doi = '10.1371%2Fjournal.pone.0089172';
  assert.equal(safe(plos + '?token=secret&id=10.1371/journal.pone.0089172#text'), plos + '?id=' + doi);
  assert.equal(safe(plos + '/file?id=' + doi + '&type=printable&token=secret'), plos + '/file?id=' + doi + '&type=printable');
  assert.equal(safe(plos + '?id=' + doi + '%26token=secret'), plos);
  assert.equal(safe('https://openreview.net/pdf?id=fp6t3F669F&token=secret'), 'https://openreview.net/pdf?id=fp6t3F669F');
  assert.equal(safe('https://openreview.net/profile?id=fp6t3F669F'), 'https://openreview.net/profile');
  const scielo = 'https://ve.scielo.org/scielo.php?script=sci_arttext&pid=S0798-97922005000100003';
  assert.equal(safe(scielo + '&session=secret'), scielo);
  const ssrn = 'https://papers.ssrn.com/sol3/papers.cfm';
  assert.equal(safe(ssrn + '?abstract_id=3116417&token=secret'), ssrn + '?abstract_id=3116417');
  assert.equal(safe(ssrn + '?abstract_id=secret'), ssrn);
  const cell = 'https://www.cell.com/action/showPdf?pii=S1525-0016%2821%2900462-7';
  assert.equal(safe(cell + '&token=secret'), cell);
});

test('clipboard formats handle untrusted text literally and only use available metadata', async t => {
  const send = background(t);
  assert.equal((await send('copy')).value, 'A quote\n\nFresh evidence\nhttps://example.org/paper');
  assert.equal((await send('markdown', { text: 'A\n[link](x) <img>' })).value,
    '> A\n> \\[link\\](x) \\<img\\>\n\n[Fresh evidence](<https://example.org/paper>)');
  assert.equal((await send('apa')).value, 'Lovelace, A., & Turing, A. (2026). Fresh evidence. Studies. https://doi.org/10.2345/research');
  assert.equal((await send('mla')).value, 'Lovelace, Ada, and Alan Turing. “Fresh evidence.” Studies, 2026, https://doi.org/10.2345/research.');
  const details = { meta: { ...metadata, volume: '12', issue: '1', firstPage: '17', lastPage: '23' } };
  assert.match((await send('apa', details)).value, /Studies, 12\(1\), 17–23\./);
  assert.match((await send('mla', details)).value, /Studies, vol\. 12, no\. 1, 2026, pp\. 17–23,/);
  const untrusted = { meta: { ...metadata, title: 'Probe \\% & {raw} \\input{draft} #_$' } };
  const bib = (await send('bibtex', untrusted)).value;
  assert.ok(bib.includes('title = {Probe \\% \\& raw inputdraft \\#\\_\\$}'));
  assert.match((await send('bibtex', details)).value, /pages = \{17--23\}/);
  assert.match((await send('bibtex')).value, /^@article\{Lovelace2026,[\s\S]*author = \{Ada Lovelace and Turing, Alan\},[\s\S]*doi = \{10\.2345\/research\}/);
  assert.equal((await send('apa', { meta: { title: 'No author' } })).ok, false);
  assert.deepEqual(await selections.loadSelections(), []);
});

test('saved passages are deduplicated, limited and changed only by the appropriate UI', async t => {
  const send = background(t);
  assert.equal((await send('save', {}, { ...fromTab, id: 'other' })).ok, false);
  assert.equal((await send('save', {}, { ...fromTab, frameId: 1 })).ok, false);
  assert.equal((await send('save', {}, { ...fromTab, tab: { id: 1, incognito: true } })).reason, 'private');
  assert.equal((await send('save', { text: 'a'.repeat(8001) })).reason, 'long');
  await Promise.all([send('save'), send('save', { text: 'Second' }), send('save')]);
  const rows = await selections.loadSelections();
  assert.deepEqual(rows.map(row => row.text), ['A quote', 'Second']);
  assert.equal(rows[0].url, 'https://example.org/paper');
  assert.equal((await send('clear')).ok, false);
  assert.equal((await send('remove', { id: rows[0].id })).ok, false);
  await selections.removeSelection(rows[1].id);
  assert.deepEqual(await selections.loadSelections(), [rows[0]]);
  await Promise.all(Array.from({ length: 99 }, (_, i) => send('save', { text: String(i) })));
  assert.equal((await send('save', { text: 'overflow' })).reason, 'full');
  assert.equal((await send('save')).ok, true);
  assert.equal((await selections.loadSelections()).length, 100);
  await selections.clearSelections();
  assert.deepEqual(await selections.loadSelections(), []);
  await send('save', {}, { ...fromTab, url: 'file:///private.pdf' });
  assert.equal((await selections.loadSelections())[0].url, '');
});

test('PDF selections use the original source, tab privacy and first page', async t => {
  const send = background(t);
  const options = { page: 5, meta: {}, originalUrl: 'https://example.org/study.pdf?token=secret', tabId: 1 };
  assert.equal((await send('save', options, { id: 'wb', url: viewer + '?tabId=2' })).ok, false);
  assert.equal((await send('save', { ...options, tabId: 2 }, { id: 'wb', url: viewer })).reason, 'private');
  assert.equal((await send('save', options, { id: 'wb', url: viewer })).ok, true);
  const [row] = await selections.loadSelections();
  assert.equal(row.title, 'study.pdf');
  assert.equal(row.url, 'https://example.org/study.pdf#page=5');
  assert.equal(row.page, 5);
  await send('save', { ...options, meta: metadata }, { id: 'wb', url: viewer });
  const [paper] = await selections.loadSelections();
  assert.equal(paper.title, metadata.title);
  assert.equal(selections.inlineCitation('apa', paper), '(Lovelace & Turing, 2026, p. 5)');
});

test('saved metadata is bounded, sanitized on load and optional for existing rows', async t => {
  const send = background(t);
  await send('save', { meta: {
    ...metadata, doi: 'https://doi.org/10.2345/research', site: 'Journal\u202ehttps://example.org/?secret=1',
    authors: ['Ada Lovelace', 'https://example.org/', ...Array(30).fill('L'.repeat(500))],
    volume: '1', issue: '2', firstPage: '8', lastPage: '19', unrelated: 'not needed',
  } });
  const [row] = await selections.loadSelections();
  assert.deepEqual(row.meta, {
    authors: ['Ada Lovelace', ...Array(18).fill('L'.repeat(128))],
    site: 'Journal', journal: 'Studies', date: '2026-12-01', doi: '10.2345/research',
    volume: '1', issue: '2', firstPage: '8', lastPage: '19',
  });
  assert.equal(row.title, 'Fresh evidence');
  await browser.storage.local.set({ wbSavedSelections: [
    { ...row, meta: { authors: ['Ada Lovelace'], doi: '10.1000/no?secret=1', custom: 'drop me' } },
    { ...row, id: crypto.randomUUID(), meta: undefined },
  ] });
  const [loaded, legacy] = await selections.loadSelections();
  assert.deepEqual(loaded.meta, { authors: ['Ada Lovelace'] });
  assert.equal(Object.hasOwn(legacy, 'meta'), false);
  assert.equal(selections.formatBibliography('apa', [loaded, legacy]), '');
  assert.equal(selections.formatBibliography('markdown', [legacy]), '- [Fresh evidence](<https://example.org/paper>)');
});

test('only the panel in a non-private window can write saved links', async t => {
  const send = background(t);
  const payload = { tabId: 1, items: [{ url: 'https://example.org/page' }] };
  for (const action of ['saveLinks', 'removeLink', 'clearLinks']) {
    for (const sender of [fromTab, { ...fromPanel, id: 'other' }, { ...fromPanel, frameId: 1 }, { id: 'wb', url: viewer }]) {
      assert.equal((await send(action, payload, sender)).ok, false);
    }
    assert.equal((await send(action, { ...payload, tabId: 2 }, fromPanel)).reason, 'private');
    assert.equal((await send(action, payload, { ...fromPanel, tab: { incognito: true } })).reason, 'private');
  }
  browser.tabs.query = async () => [{ id: 2, incognito: true }];
  await assert.rejects(selections.saveLinks(payload.items), { code: 'private' });
  await assert.rejects(selections.removeLink('anything'), { code: 'private' });
  await assert.rejects(selections.clearLinks(), { code: 'private' });
  assert.deepEqual(await selections.loadLinks(), []);
});

test('saved links are local, distinct from selections and deduplicated across concurrent writes', async t => {
  const send = background(t);
  await send('save');
  const link = { title: '[Title]\nhttps://example.org/?secret=1', url: 'https://Example.org:443/a#part', context: 'omit' };
  const other = { url: 'https://example.org/b' };
  const unsafe = [
    'http://localhost/notes', 'https://example.org/share/123', 'https://user:secret@example.org/',
    'https://example.org/signed?token=abc', 'javascript:alert(1)', 'file:///secret',
  ].map(url => ({ url }));
  assert.deepEqual(await Promise.all([
    selections.saveLinks([link, ...unsafe, link]),
    selections.saveLinks([{ url: 'https://example.org/a' }, other]),
  ]), [1, 1]);
  const [b, a] = await selections.loadLinks();
  assert.equal(b.title, 'example.org');
  assert.deepEqual(a, { title: '[Title]', url: 'https://example.org/a', id: a.id, savedAt: a.savedAt });
  assert.ok(a.id && a.savedAt > 0);
  assert.equal(selections.formatBibliography('markdown', [a]), '- [\\[Title\\]](<https://example.org/a>)');
  assert.equal(selections.isSelectionChange({ wbSavedSelections: {} }), true);
  assert.equal(selections.isSelectionChange({ wbSavedLinks: {} }), true);
  assert.equal(selections.isSelectionChange({ unrelated: {} }), false);
  await selections.removeLink(b.id);
  assert.deepEqual(await selections.loadLinks(), [a]);
  await selections.clearLinks();
  assert.deepEqual(await selections.loadLinks(), []);
  assert.equal((await selections.loadSelections()).length, 1);
});

test('link limits apply atomically and storage quota failures are reported', async t => {
  background(t);
  const links = Array.from({ length: 101 }, (_, i) => ({ url: 'https://example.org/' + i }));
  assert.equal(await selections.saveLinks(links.slice(0, 99)), 99);
  await assert.rejects(selections.saveLinks(links.slice(99)), { code: 'full' });
  assert.equal((await selections.loadLinks()).length, 99);
  assert.equal(await selections.saveLinks(links.slice(0, 100)), 1);
  assert.equal(await selections.saveLinks(links.slice(0, 100)), 0);
  await assert.rejects(selections.saveLinks([links.at(-1)]), { code: 'full' });
  await selections.clearLinks();
  browser.storage.local.set = async () => { throw new Error('QUOTA_BYTES exceeded'); };
  await assert.rejects(selections.saveLinks([links[0]]), { code: 'full' });
});

test('bibliographies deduplicate sources and skip incomplete citations without losing richer records', async t => {
  const send = background(t);
  await send('save');
  const [row] = await selections.loadSelections();
  const link = { title: 'Link', url: row.url };
  const page = { ...row, page: 2, url: row.url + '#page=2' };
  const mirror = { ...row, url: 'https://site.org/paper', meta: { ...row.meta, doi: '10.2345/RESEARCH' } };
  for (const style of ['apa', 'mla', 'bibtex']) {
    assert.equal(selections.formatBibliography(style, [link, row, page, mirror]), (await send(style)).value);
    assert.equal(selections.formatBibliography(style, [link, { ...row, title: '' }]), '');
  }
  const second = { ...row, title: 'Other', url: 'https://site.org/other', meta: { ...row.meta, doi: '' } };
  assert.match(selections.formatBibliography('bibtex', [row, second]), /Lovelace2026,[\s\S]+\n\n@article\{Lovelace2026-2,/);
  assert.equal(selections.formatBibliography('markdown', [page, row, link, mirror, second]),
    '- [Fresh evidence](<https://example.org/paper>)\n- [Other](<https://site.org/other>)');
  assert.equal(selections.formatBibliography('unknown', [row]), '');
});

test('inline citations use the known author, publication year and quote page only', () => {
  const row = { meta: { ...metadata, firstPage: '10', lastPage: '21' }, page: 15 };
  assert.equal(selections.inlineCitation('apa', row), '(Lovelace & Turing, 2026, p. 15)');
  assert.equal(selections.inlineCitation('mla', row), '(Lovelace and Turing 15)');
  delete row.page;
  row.meta.authors = ['Ada Lovelace', 'Alan Turing', 'Person'];
  assert.equal(selections.inlineCitation('apa', row), '(Lovelace et al., 2026)');
  assert.equal(selections.inlineCitation('mla', row), '(Lovelace et al.)');
  row.meta = { authors: ['Turing, Alan'] };
  assert.equal(selections.inlineCitation('apa', row), '');
  assert.equal(selections.inlineCitation('mla', row), '(Turing)');
  assert.equal(selections.inlineCitation('mla', {}), '');
  assert.equal(selections.inlineCitation('bibtex', row), '');
});

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' Copy & save uses trusted local actions and leaves the selection ready for follow-ups', async t => {
    const send = background(t);
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 590 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: `<!doctype html>
      <title>Paper</title>
      <meta name="citation_title" content="Fresh evidence">
      <meta name="citation_author" content="Ada Lovelace">
      <meta name="citation_publication_date" content="2026-12-01">
      <p style="margin-top: 180px">A quote</p>` }));
    await page.goto(pageUrl);
    const calls = [];
    await page.exposeFunction('send', msg => {
      if (msg.type === 'WB_SELECTION_SHORTCUT_LOCALIZATION') return { ok: true, ...getSelectionShortcutLocalization('en') };
      calls.push(msg.type);
      assert.equal(msg.type, 'WB_SELECTION_LOCAL');
      return send(msg.action, msg);
    });
    await page.evaluate(() => {
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        window.root = attach.call(this, options);
        return window.root;
      };
      window.browser = {
        storage: { local: { get: async defaults => defaults } },
        runtime: { onMessage: { addListener() {} }, sendMessage: window.send },
      };
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async value => { window.lastCopy = value; } },
      });
    });
    await page.addScriptTag({ path: 'src/' + build + '/src/content/selection-shortcut.js' });
    await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('p'));
      getSelection().addRange(range);
      window.__webbrainSelectionShortcut.refreshFromSelection();
    });
    await page.waitForFunction(() => window.__webbrainSelectionShortcut.getState().shortcutVisible);
    async function click(selector) {
      const rect = await page.evaluate(selector => window.root.querySelector(selector).getBoundingClientRect().toJSON(), selector);
      assert.ok(rect.width > 0 && rect.height > 0, selector);
      await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    }
    await click('[data-more]');
    await page.waitForFunction(() => window.__webbrainSelectionShortcut.getState().popupVisible);
    assert.ok(await page.evaluate(() => window.root.querySelector('.local-actions').hidden));
    await click('.local-toggle');
    await page.evaluate(() => window.root.querySelector('[data-local="save"]').click());
    assert.deepEqual(calls, []);
    await click('[data-local="copy"]');
    await page.waitForFunction(() => window.lastCopy);
    assert.equal(await page.evaluate(() => window.lastCopy), 'A quote\n\nFresh evidence\nhttps://example.org/paper');
    await click('[data-local="apa"]');
    await page.waitForFunction(() => window.lastCopy.startsWith('Lovelace, A.'));
    await click('[data-local="save"]');
    await page.waitForFunction(() => window.root.querySelector('.toast').textContent.includes('saved'));
    assert.equal((await selections.loadSelections())[0].text, 'A quote');
    assert.deepEqual(calls, ['WB_SELECTION_LOCAL', 'WB_SELECTION_LOCAL', 'WB_SELECTION_LOCAL']);
    assert.ok(await page.evaluate(() => window.__webbrainSelectionShortcut.getState().highlightRectCount));
    await page.keyboard.press('Escape');
    assert.ok(await page.evaluate(() => window.__webbrainSelectionShortcut.getState().shortcutVisible));
    assert.deepEqual(errors, []);
  });
}
