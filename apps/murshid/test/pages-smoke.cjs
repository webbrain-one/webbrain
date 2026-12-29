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
  await w.closeTab(fixture);
  settings.load('http://127.0.0.1:1/');
  await loaded('murshid://error/');
  await click('new-tab');
  await loaded(ctx.newTabUrl());
  await w.closeTab(settings);
  assert.equal(w.activeTab, original);
  console.log('Settings, Easel capture and error page recovery passed');
};
