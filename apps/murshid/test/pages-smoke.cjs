'use strict';

// Called by workspace-smoke after choosing the Arc layout in a fresh profile.
const assert = require('node:assert/strict');
const { once } = require('node:events');

module.exports = async function checkPages({ ctx, w, base, waitFor }) {
  const original = w.activeTab;
  const settings = w.addTab({ url: 'murshid://settings' });
  const run = (expr) => settings.wc.executeJavaScript(expr, true);
  const click = (id) => run(`document.getElementById('${id}').click()`);
  const loaded = (url) => waitFor(() => settings.wc.getURL().startsWith(url) && !settings.wc.isLoading(), url);
  await loaded('murshid://settings/');
  await waitFor(() => run("document.getElementById('language').options.length > 0"), 'settings loaded');
  assert.equal(await run('typeof window.murshid.easelWatchNotes'), 'undefined');
  assert.equal(await run('typeof window.murshid.easelWriteNotes'), 'undefined');
  if (ctx.blood.engine) {
    await run("document.getElementById('blood-origin').value = 'https://example.com'");
    await run("document.querySelector('#blood-form button').click()");
    await waitFor(() => run("!!document.querySelector('#blood-sites button')"), 'trusted research site');
    assert.deepEqual(ctx.blood.sites, ['https://example.com']);
    // Hold a lookup open so even a fast machine can click the toolbar stop.
    const lookup = ctx.blood.resolve;
    const indicator = "document.getElementById('research-stop')";
    try {
      ctx.blood.resolve = () => new Promise(() => {});
      const pending = ctx.blood.read('https://example.com/');
      await waitFor(() => w.ui.executeJavaScript(`${indicator}.offsetWidth > 0`), 'Blood read indicator');
      await w.ui.executeJavaScript(`${indicator}.click()`);
      assert.deepEqual(await pending, { cancelled: true });
      await waitFor(() => w.ui.executeJavaScript(`${indicator}.offsetWidth === 0`), 'Blood read stopped');
    } finally {
      ctx.blood.resolve = lookup;
    }
    if (process.env.MURSHID_TEST_BLOOD === '1') {
      await run("document.querySelector('#blood-sites button').click()");
      await waitFor(() => run("document.querySelector('#blood-sites small').textContent.includes('Example Domain')"), 'live Blood preview');
    }
    const toggle = "document.querySelector('#blood-sites input[type=checkbox]')";
    assert.equal(await run(toggle + '.checked'), false);
    await run(toggle + '.click()');
    await waitFor(() => ctx.blood.sessionSites.length === 1, 'session enabled');
    if (process.env.MURSHID_TEST_BLOOD === '1') {
      await run("document.querySelector('#blood-sites button').click()");
      await waitFor(() => run("document.querySelector('#blood-sites small').textContent.includes('Example Domain')"), 'session preview');
      await require('./blood-view.cjs')({ ctx, w, waitFor });
      w.selectTab(settings);
    }
    await run("document.querySelector('#blood-sites button:last-child').click()");
    await waitFor(() => ctx.blood.sites.length === 0, 'revoked research site');
    assert.deepEqual(ctx.settings.get('bloodSessionSites'), []);
  }
  await waitFor(() => run("!document.getElementById('from-chrome-row').hidden"), 'Chrome entry in settings');
  await click('from-chrome');
  await waitFor(() => w.activeTab !== settings && w.activeTab.wc.getURL().startsWith(
    `chrome-extension://${ctx.webBrainId}/src/ui/murshid.html?receive=`), 'settings opened the private importer');
  await w.closeTab(w.activeTab);
  assert.equal(w.activeTab, settings);
  await run("document.getElementById('custom-list-url').value = 'ftp://example.com/'");
  await click('custom-list-add');
  assert.equal(await run("document.activeElement.id"), 'custom-list-url');
  await run(`(() => {
    const rules = document.getElementById('custom-rules');
    rules.value = '||fixture.example^';
    rules.dispatchEvent(new Event('input'));
    document.querySelector('a[href="murshid://easel"]').click();
  })()`);
  await loaded('murshid://easel/');
  await waitFor(() => run("document.getElementById('easel-dialog').open"), 'empty profile asks for a board');
  assert.equal(await run("document.querySelector('#easel-notes details').open"), false);
  await click('easel-cancel');
  const newTab = w.addTab({ url: ctx.newTabUrl() });
  const source = expr => newTab.wc.executeJavaScript(expr);
  await waitFor(() => !newTab.wc.isLoading() && source('!!document.querySelector(".taskBoxInput")'), 'WebBrain new tab');
  await source("localStorage.setItem('notesEnabled', 'true'); localStorage.setItem('notesPinned', 'true')");
  const pinned = once(newTab.wc, 'did-finish-load');
  newTab.wc.reload();
  await pinned;
  await waitFor(() => !newTab.wc.isLoading() && source('!!document.querySelector(".notesContainer textarea")'), 'pinned notes');
  const typeNotes = text => source(`(() => {
    const input = document.querySelector('.notesContainer textarea');
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, ${JSON.stringify(text)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  const sample = 'İstanbul 🌍\n<b>plain text</b>';
  const readNotes = () => run("document.getElementById('easel-notes-text').value");
  const editShared = (...edits) => run(`(() => {
    const input = document.getElementById('easel-notes-text');
    input.focus();
    for (const text of ${JSON.stringify(edits)}) {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    input.setSelectionRange(1, 2);
  })()`);
  const newTabText = () => source('document.querySelector(".notesContainer textarea").value');
  w.selectTab(settings);
  await click('easel-notes-label');
  await editShared('İlk not');
  await waitFor(async () => await newTabText() === 'İlk not', 'start a note in Easel');
  await editShared('');
  await waitFor(async () => await newTabText() === '', 'Easel clears the open new tab');
  assert.equal(await run("document.activeElement.id"), 'easel-notes-text');
  w.selectTab(newTab);
  await typeNotes(sample);
  await waitFor(async () => await readNotes() === sample, 'live new tab note');
  assert.equal(await run("document.getElementById('easel-notes-text').childElementCount"), 0);
  w.selectTab(settings);
  await editShared('A', 'AB', 'ABC 東京');
  await waitFor(async () => await newTabText() === 'ABC 東京', 'rapid Easel edits reach mounted Notes');
  assert.equal(await source("localStorage.getItem('notes')"), 'ABC 東京');
  assert.deepEqual(await run("[document.activeElement.selectionStart, document.activeElement.selectionEnd]"), [1, 2]);
  const originalWrite = ctx.easelNotes.write;
  try {
    ctx.easelNotes.write = () => false;
    await editShared('Unsaved draft');
    await waitFor(() => run("!document.getElementById('easel-notes-error').hidden"), 'write failure shown');
    await typeNotes('Changed while saving');
    await waitFor(() => ctx.easelNotes.read() === 'Changed while saving', 'external change received');
    assert.equal(await readNotes(), 'Unsaved draft', 'a failed save keeps the draft');
  } finally {
    ctx.easelNotes.write = originalWrite;
  }
  await click('easel-notes-retry');
  await waitFor(async () => await newTabText() === 'Unsaved draft', 'retry saves the draft');
  await waitFor(() => run("document.getElementById('easel-notes-error').hidden"), 'retry clears the warning');
  await typeNotes(sample);
  await waitFor(async () => await readNotes() === sample, 'new tab can still edit after a round trip');
  await w.closeTab(newTab);
  w.selectTab(settings);
  const reloaded = once(settings.wc, 'did-finish-load');
  settings.wc.reload();
  await reloaded;
  await waitFor(async () => await readNotes() === sample, 'note after reload');
  assert.equal(await readNotes(), sample);
  assert.equal(await run("document.getElementById('easel-dialog').open"), false);
  assert.equal(ctx.easels.list().length, 0, 'viewing the note creates no board');
  await click('easel-copy-notes');
  await click('easel-cancel');
  await click('easel-new');
  const createBoard = async title => {
    await waitFor(() => run("document.getElementById('easel-dialog').open"), 'name prompt');
    assert.equal(await run("document.getElementById('easel-create').disabled"), true);
    await run(`(() => {
      const name = document.getElementById('easel-name');
      name.value = ${JSON.stringify(title)};
      name.dispatchEvent(new Event('input'));
    })()`);
    await click('easel-create');
  };
  await createBoard('First board');
  assert.equal(ctx.settings.get('adblockCustomRules'), '||fixture.example^', 'keep edits on immediate navigation');
  ctx.settings.set('adblockCustomRules', '');

  await waitFor(() => run("document.getElementById('easel-select').value"), 'easel loaded');
  const board = ctx.easels.get(await run("document.getElementById('easel-select').value"));
  assert.equal(board.items.length, 0, 'cancelling the copy leaves a new board empty');
  await click('easel-add-note');
  await click('easel-draw-toggle');
  const ink = await run(`(() => {
    const note = document.querySelector('.easel-card textarea');
    note.value = 'Keep this note';
    note.dispatchEvent(new Event('input'));
    const canvas = document.getElementById('easel-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(rect.width * 0.75);
    for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
      canvas.dispatchEvent(new PointerEvent(type, {
        bubbles: true, clientX: rect.left + x + (type === 'pointerdown' ? -8 : 8), clientY: rect.top + 200,
      }));
    }
    return canvas.getContext('2d').getImageData(x * canvas.width / rect.width, 200, 1, 1).data[3];
  })()`);
  assert.ok(ink, 'ink follows the pointer at the rendered canvas width');
  await click('easel-capture');
  await waitFor(() => run("!document.getElementById('easel-capture-error').hidden"), 'guidance when no web tab is open');
  assert.equal(board.items[0].text, 'Keep this note');
  assert.equal(board.strokes.length, 1);

  const fixture = w.addTab({ url: `${base}/capture`, active: false });
  await waitFor(() => fixture.wc.getURL() === `${base}/capture` && !fixture.wc.isLoading(), 'capture fixture loaded');
  assert.equal(w.activeTab, settings, 'background tab did not take focus');
  await click('easel-capture');
  await waitFor(() => run("document.querySelector('.easel-card img')?.naturalWidth > 0"), 'captured image decoded');
  assert.equal(board.items[0].text, 'Keep this note');
  assert.equal(board.items[1].url, fixture.url);
  assert.equal(w.activeTab, settings);
  assert.equal(w.win.contentView.children.includes(fixture.view), false, 'capture detached the background tab');
  await click('easel-add-note');
  await click('easel-new');
  await createBoard('Second board');
  await waitFor(() => run("document.getElementById('easel-select').options.length === 2"), 'second board loaded');
  assert.equal(board.items.length, 3, 'new board preserves earlier unsaved changes');
  await click('easel-copy-notes');
  const second = ctx.easels.get(await run("document.getElementById('easel-select').value"));
  await waitFor(() => second.items[0]?.text === sample, 'copied card saved');
  const reader = ctx.easelNotes;
  const sibling = w.addTab({ url: 'murshid://easel/', active: false });
  await waitFor(async () => !sibling.wc.isLoading() && await sibling.wc.executeJavaScript(
    "document.getElementById('easel-notes-text')?.value") === sample, 'second Easel shows the same note');
  assert.equal(reader.clients.size, 2, 'both Easels share the profile reader');
  await editShared('No new tab open');
  await waitFor(async () => await sibling.wc.executeJavaScript(
    "document.getElementById('easel-notes-text').value") === 'No new tab open', 'edits propagate between Easels');
  await w.closeTab(sibling);
  await waitFor(() => reader.clients.size === 1, 'closing one Easel keeps the other subscribed');
  const other = w.addTab({ url: ctx.newTabUrl(), active: false });
  await waitFor(() => !other.wc.isLoading() && other.wc.executeJavaScript('!!document.querySelector(".taskBoxInput")'), 'another new tab');
  assert.equal(await other.wc.executeJavaScript("localStorage.getItem('notes')"), 'No new tab open');
  await other.wc.executeJavaScript("['notes', 'notesEnabled', 'notesPinned'].forEach(key => localStorage.removeItem(key))");
  await waitFor(async () => await readNotes() === '', 'cleared note disappears');
  assert.equal(await run("document.getElementById('easel-copy-notes').hidden"), true);
  assert.equal(second.items.length, 1);
  assert.equal(second.items[0].text, sample, 'clearing the scratchpad preserves an explicit copy');
  assert.equal(board.items.length, 3);
  await w.closeTab(fixture);
  await editShared('last', 'last edit');
  settings.load('http://127.0.0.1:1/');
  await loaded('murshid://error/');
  await waitFor(() => ctx.easelNotes === null, 'leaving the last Easel releases the notes reader');
  assert.equal(await other.wc.executeJavaScript("localStorage.getItem('notes')"), 'last edit');
  await other.wc.executeJavaScript("localStorage.removeItem('notes')");
  await w.closeTab(other);
  await click('new-tab');
  await loaded(ctx.newTabUrl());
  await w.closeTab(settings);
  assert.equal(w.activeTab, original);
  console.log('Settings, Easel capture and error page recovery passed');
};
