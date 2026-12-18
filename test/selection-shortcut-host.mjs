import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

const hostId = 'webbrain-selection-shortcut-host';

async function selectText(page) {
  await page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('p'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    window.__webbrainSelectionShortcut.refreshFromSelection();
  });
  await page.waitForFunction(() => window.__webbrainSelectionShortcut.getState().shortcutVisible);
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' selection shortcut detaches its closed shadow host only while idle', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    await page.route('**/*', route => route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><p style="margin:200px">Selected words</p><button>Help</button>',
    }));
    await page.goto('https://shortcut.example.test/');
    await page.evaluate(() => {
      // Model the extension-only API, including roots hidden from page JS.
      const roots = new WeakMap();
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (options) {
        const root = attach.call(this, options);
        roots.set(this, root);
        return root;
      };
      window.browser = {
        dom: { openOrClosedShadowRoot: el => roots.get(el) },
        storage: { local: { get: async defaults => defaults } },
        runtime: {
          onMessage: { addListener: callback => { window.message = type => callback({ type }); } },
          sendMessage: async ({ type }) => type === 'WB_SELECTION_SHORTCUT_SUBMIT'
            ? { ok: true, requiresManualOpen: true } : { ok: true, text: 'Explanation' },
        },
      };
      window.releases = [];
      document.addEventListener('keyup', event => window.releases.push(event.key));
    });
    await page.addScriptTag({ path: 'src/' + build + '/src/content/selection-shortcut.js' });
    const { scanVisualViewport } = await import('../src/' + build + '/src/agent/visual-training-scan.js');
    const scan = () => page.evaluate(scanVisualViewport);
    const host = page.locator('#' + hostId);
    assert.ok(await scan());
    await selectText(page);
    assert.equal(await host.count(), 1);
    // WebBrain's own popup is ordinary pixels now. It stays out of the
    // candidate list because its controls live in a closed shadow tree that
    // the scan inspects for credentials but never names.
    const shown = await scan();
    assert.ok(shown);
    assert.deepEqual(shown.controls.map(c => c.name), ['Help']);
    await page.evaluate(() => window.__webbrainSelectionShortcut.openPopup());
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), hostId);
    await page.keyboard.press('Escape');
    assert.equal(await host.count(), 0);
    assert.deepEqual(await page.evaluate(() => window.releases), []);
    assert.ok(await scan());

    await selectText(page);
    await page.evaluate(() => window.__webbrainSelectionShortcut.openInline('explain'));
    assert.ok(await page.evaluate(() => window.__webbrainSelectionShortcut.getState().cardVisible));
    await page.evaluate(() => {
      window.__webbrainSelectionShortcut.refreshFromSelection();
      window.message('WB_HIDE_FOR_TOOL_USE');
      window.message('WB_SHOW_AFTER_TOOL_USE');
    });
    await page.clock.fastForward(100);
    assert.equal(await host.count(), 0);
    assert.ok(await scan());
    await selectText(page);
    await page.evaluate(() => window.__webbrainSelectionShortcut.submitPreset('summarize'));
    assert.ok(await page.evaluate(() => window.__webbrainSelectionShortcut.getState().toastVisible));
    assert.equal(await host.count(), 1);
    await page.clock.fastForward(4000);
    assert.equal(await host.count(), 0);
    assert.ok(await scan());

    // An older toast expiring must leave a newer selection alone.
    await selectText(page);
    await page.evaluate(() => window.__webbrainSelectionShortcut.submitPreset('summarize'));
    await selectText(page);
    await page.clock.fastForward(4000);
    assert.ok(await page.evaluate(() => window.__webbrainSelectionShortcut.getState().shortcutVisible));
    assert.equal(await host.count(), 1);
    await page.mouse.click(10, 10);
    assert.equal(await host.count(), 0);

    // Page content can imitate the ID, but must never be removed or accepted.
    await page.evaluate(id => {
      const foreign = document.body.appendChild(document.createElement('div'));
      foreign.id = id;
      foreign.attachShadow({ mode: 'closed' }).innerHTML = '<input type="password">';
    }, hostId);
    await selectText(page);
    assert.equal(await host.count(), 2);
    await page.mouse.click(10, 10);
    assert.equal(await host.count(), 1);
    assert.equal(await page.evaluate(id => document.getElementById(id).parentNode === document.body, hostId), true);
    assert.equal(await scan(), null);
    assert.deepEqual(errors, []);
  });
}
