import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build} native writing fields expose only selected text to the shortcut`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent(`<!doctype html><style>body{padding:200px}textarea{width:380px;height:100px}</style>
      <form><textarea id="draft" autocomplete="off">LEFT_ONLY Revise this sentence RIGHT_ONLY</textarea>
        <input id="subject" type="text" value="Short message"></form>
      <div id="test"></div><p contenteditable="true">Editable text</p><p>Regular text</p>`);
    const { getSelectionShortcutLocalization } = await import(`../src/${build}/src/selection-shortcut-i18n.js`);
    await page.evaluate(localization => {
      window.requests = [];
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (opts) {
        return attach.call(this, this.id === 'webbrain-selection-shortcut-host' ? { mode: 'open' } : opts);
      };
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text; } } });
      window.edits = [];
      for (const type of ['input', 'change', 'submit']) document.querySelector('form').addEventListener(type, event => {
        event.preventDefault();
        window.edits.push(type);
      });
      window.browser = {
        storage: { local: { get: async defaults => defaults } },
        runtime: {
          onMessage: { addListener() {} },
          sendMessage: async request => {
            if (request.type === 'WB_SELECTION_SHORTCUT_LOCALIZATION') return { ...localization, ok: true };
            window.requests.push(request);
            return { ok: true, text: request.variant ? 'Result: ' + request.variant : 'A clearer sentence.' };
          },
        },
      };
    }, getSelectionShortcutLocalization('en'));
    await page.addScriptTag({ path: `src/${build}/src/content/selection-shortcut.js` });
    await page.evaluate(() => {
      window.shortcut = window.__webbrainSelectionShortcut;
      window.state = () => shortcut.getState();
    });
    const visible = () => page.waitForFunction(() => state().shortcutVisible);
    const hidden = () => page.waitForFunction(() => !state().hasSelection);
    await page.locator('#draft').focus();
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await page.locator('#draft').evaluate(field => field.setSelectionRange(10, 30, 'backward'));
    await page.keyboard.press('Shift');
    await visible();
    assert.deepEqual(await page.evaluate(() => requests), []);
    const rect = await page.evaluate(() => state().inlineRects.proofread);
    await page.mouse.click(rect.left + rect.width / 2, rect.top + rect.height / 2);
    await page.waitForFunction(() => state().cardStatus === 'ready');
    assert.equal(await page.evaluate(() => state().highlightRectCount), 0);
    await page.evaluate(() => shortcut.submitFollowUp('Why?'));
    const messages = await page.evaluate(() => requests);
    assert.equal(messages.length, 2);
    assert.deepEqual(messages.map(msg => msg.selectionText), ['Revise this sentence', 'Revise this sentence']);
    assert.equal(messages[1].includePageContext, false);
    assert.doesNotMatch(JSON.stringify(messages), /LEFT_ONLY|RIGHT_ONLY/);
    assert.equal(await page.locator('#draft').inputValue(), 'LEFT_ONLY Revise this sentence RIGHT_ONLY');
    assert.deepEqual(await page.evaluate(() => edits), []);

    await page.locator('#subject').focus();
    await page.keyboard.press('Control+a');
    await visible();
    await page.keyboard.press('ArrowRight');
    await hidden();

    const blocked = [
      '<input type="password">', '<input type="email">', '<input type="search">',
      '<input type="text" name="otp_code">', '<input type="text" autocomplete="cc-number">',
      '<textarea autocomplete="one-time-code"></textarea>', '<input inputmode="numeric">',
      '<textarea name="apiKey"></textarea>', '<input placeholder="Card number">',
      '<input aria-label="Security code">', '<label>PIN<textarea></textarea></label>',
      '<b id="label">Recovery code</b><input aria-labelledby="label">',
      '<input autocomplete="username">', '<textarea aria-autocomplete="list"></textarea>',
      '<input readonly>', '<textarea style="opacity:0"></textarea>',
      '<form><textarea></textarea><input type="password"></form>',
      '<form action="/checkout"><input></form>', '<input value="123456">',
      '<textarea>4111 1111 1111 1111</textarea>',
    ];
    const offered = await page.evaluate(async cases => {
      const offered = [];
      for (const html of cases) {
        const container = document.getElementById('test');
        container.innerHTML = html;
        const field = container.querySelector('textarea,input');
        if (!field.value) field.value = 'protected text';
        field.focus();
        field.select();
        shortcut.refreshFromSelection();
        await new Promise(resolve => setTimeout(resolve, 12));
        if (state().hasSelection) offered.push(html);
      }
      return offered;
    }, blocked);
    assert.deepEqual(offered, []);
    for (const i of [0, 1]) {
      await page.locator('p').nth(i).evaluate(p => {
        document.activeElement.blur();
        getSelection().selectAllChildren(p);
        shortcut.refreshFromSelection();
      });
      await visible();
      await page.evaluate(() => shortcut.openPopup());
      assert.equal(await page.evaluate(() => state().includePageContextChecked), true);
      await page.mouse.click(2, 2);
      await hidden();
    }
    // Use real key events on the closed shortcut surface, including Firefox's
    // native select behaviour. Reopening the card must discard cached answers.
    const host = page.locator('#webbrain-selection-shortcut-host');
    const variant = host.locator('.card-variant');
    async function openCard(kind, text) {
      await page.locator('p').last().evaluate((p, text) => {
        document.activeElement.blur();
        p.textContent = text;
        getSelection().selectAllChildren(p);
        shortcut.refreshFromSelection();
      }, text);
      await visible();
      const pos = await page.evaluate(kind => state().inlineRects[kind], kind);
      await page.mouse.click(pos.left + pos.width / 2, pos.top + pos.height / 2);
      await page.waitForFunction(() => state().cardStatus === 'ready');
    }
    const close = async () => { await page.mouse.click(2, 2); await hidden(); };
    await openCard('translate', 'Bonjour');
    assert.deepEqual(await variant.locator('option').evaluateAll(opts => opts.map(o => o.value)),
      ['', 'alternatives', 'dictionary', 'formal', 'casual']);
    await variant.press('ArrowDown');
    await page.waitForFunction(() => requests.at(-1).variant === 'alternatives');
    await variant.press('ArrowDown');
    await page.waitForFunction(() => requests.at(-1).variant === 'dictionary');
    assert.equal(await page.evaluate(() => requests.at(-1).selectionText), 'Bonjour');
    await host.locator('.card-copy').click();
    assert.equal(await page.evaluate(() => copied), 'Result: dictionary');
    const before = await page.evaluate(() => requests.length);
    await variant.press('Home');
    await page.waitForFunction(() => state().cardStatus === 'ready');
    assert.equal(await host.locator('.card-text').textContent(), 'A clearer sentence.');
    assert.equal(await page.evaluate(() => requests.length), before);
    await close();
    await openCard('translate', 'x'.repeat(121));
    assert.equal(await variant.locator('option[value=dictionary]').count(), 0);
    assert.equal(await page.evaluate(() => requests.length), before + 1);
    await close();
    await openCard('proofread', 'Revise this sentence');
    assert.deepEqual(await variant.locator('option').evaluateAll(opts => opts.map(o => o.value)),
      ['', 'clear', 'shorter', 'formal', 'friendly']);
    await variant.press('End');
    await page.waitForFunction(() => requests.at(-1).variant === 'friendly');
    assert.equal(await page.evaluate(() => requests.at(-1).action), 'proofread');
    await close();
    await openCard('explain', 'Example');
    assert.equal(await variant.isVisible(), false);
    assert.equal(await host.locator('.card-copy').isVisible(), true);
    await close();
    assert.deepEqual(errors, []);
  });
}
