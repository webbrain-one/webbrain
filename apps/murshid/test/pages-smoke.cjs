'use strict';

// Called by workspace-smoke after choosing the Arc layout in a fresh profile.
const assert = require('node:assert/strict');

module.exports = async function checkPages({ ctx, w, base, waitFor }) {
  const original = w.activeTab;
  const settings = w.addTab({ url: 'murshid://settings' });
  const run = (expr) => settings.wc.executeJavaScript(expr, true);
  const click = (id) => run(`document.getElementById('${id}').click()`);
  const loaded = (url) => waitFor(() => settings.wc.getURL().startsWith(url) && !settings.wc.isLoading(), url);
  await loaded('murshid://settings/');
  await waitFor(() => run("document.getElementById('language').options.length > 0"), 'settings loaded');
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
  assert.equal(ctx.settings.get('adblockCustomRules'), '||fixture.example^', 'keep edits on immediate navigation');
  ctx.settings.set('adblockCustomRules', '');

  await waitFor(() => run("document.getElementById('easel-select').value"), 'easel loaded');
  const board = ctx.easels.get(await run("document.getElementById('easel-select').value"));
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
  await waitFor(() => run("document.getElementById('easel-select').options.length === 2"), 'second board loaded');
  assert.equal(board.items.length, 3, 'new board preserves earlier unsaved changes');
  await w.closeTab(fixture);
  settings.load('http://127.0.0.1:1/');
  await loaded('murshid://error/');
  await click('new-tab');
  await loaded(ctx.newTabUrl());
  await w.closeTab(settings);
  assert.equal(w.activeTab, original);
  console.log('Settings, Easel capture and error page recovery passed');
};
