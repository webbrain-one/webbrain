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
    tabs: { get: async id => ({ id, incognito: id === 2 }) },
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
  for (const path of ['ui/saved-selections.js', 'content/selection-shortcut.js', 'selection-shortcut-i18n.js']) {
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
  const options = { page: 5, originalUrl: 'https://example.org/study.pdf?token=secret', tabId: 1 };
  assert.equal((await send('save', options, { id: 'wb', url: viewer + '?tabId=2' })).ok, false);
  assert.equal((await send('save', { ...options, tabId: 2 }, { id: 'wb', url: viewer })).reason, 'private');
  assert.equal((await send('save', options, { id: 'wb', url: viewer })).ok, true);
  const [row] = await selections.loadSelections();
  assert.equal(row.title, 'study.pdf');
  assert.equal(row.url, 'https://example.org/study.pdf#page=5');
  assert.equal(row.page, 5);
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
