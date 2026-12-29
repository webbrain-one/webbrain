import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

const url = 'https://example.org/deep-dive-article';
const info = { url, title: 'Deep dive article' };
const local = { get: async () => ({}), set: async () => {}, remove: async () => {} };
const api = {
  storage: { local, session: local },
  runtime: { getURL: path => 'extension://wb/' + path },
  tabs: { get: async id => ({ id, url }), query: async () => [], sendMessage: async () => ({}) },
};
globalThis.chrome = globalThis.browser = api;

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  const root = '../src/' + build + '/';
  const read = path => readFile(new URL(root + path, import.meta.url), 'utf8');
  const { buildRecommendedActions } = await import(root + 'src/ui/recommended-actions.js');
  const action = buildRecommendedActions(info, { max: 4 }).find(item => item.id === 'share-page');

  test(build + ' Share this split dropdown renders X, Bluesky, Reddit, LinkedIn and guards Act/stale pages', async t => {
    assert.ok(action, 'Share this action should be present on shareable pages');
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 320, height: 480 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<div id="recommendations" class="recommended-actions-list"></div>');
    await page.addStyleTag({ content: await read('styles/sidepanel.css') });
    const panel = await read('src/ui/sidepanel.js');
    const { isResearchAction } = await import(root + 'src/ui/research-sources.js');
    const source = isResearchAction.toString() + '\n'
      + panel.slice(panel.indexOf('function videoDownloadControl('), panel.indexOf('// After restoring innerHTML the copy buttons'));
    await page.evaluate(({ info, action, source }) => {
      const panelApi = { tabs: { get: async () => ({ url: window.activeUrl }) } };
      window.chrome = window.browser = panelApi;
      Object.assign(window, { action, info, activeUrl: info.url, granted: true, calls: [], approvals: 0, pickerOpened: 0 });
      (0, eval)([
        'const currentTabId = 1, isProcessing = false, inputEl = {}, recommendedActionsEl = document.body;',
        'const recommendedActionsListEl = document.getElementById("recommendations");',
        'const t = (key) => key === "sp.recommended.share.options" ? "Share options" : key;',
        'const buildRecommendedActions = () => [window.action], shouldShowRecommendedActions = () => true;',
        'let recommendationsRequestId = 0;',
        'function autoResizeInput() {} function conversationHasUserMessages() { return false; }',
        'function isDocumentTabUrl() { return false; } function hideRecommendedActions() { recommendedActionsListEl.replaceChildren(); }',
        'function recommendedActionLimit() { return 4; } function appendRecommendations(container, actions, render) { for (const action of actions) container.append(render(action)); }',
        'async function sendToBackground(name) { return name === "get_page_info" ? info : false; }',
        'async function ensureActMode() { approvals++; if (window.changeDuringApproval) activeUrl += "/changed"; return granted; }',
        'function sendMessage(params) { calls.push(params); }',
        source,
        'window.refresh = refreshRecommendedActions;',
      ].join('\n'));
      return window.refresh().then(() => {
        const select = document.querySelector('.recommended-share-page select');
        if (select) {
          select.showPicker = () => { window.pickerOpened++; };
        }
      });
    }, { info, action, source });

    const chip = page.locator('.recommended-share-page [data-action-id="share-page"]');
    const select = page.getByRole('combobox', { name: 'Share options' });
    assert.equal(await chip.isVisible(), true);
    assert.equal(await chip.textContent(), 'Share this…');
    assert.equal(await select.isVisible(), true);
    assert.deepEqual(
      await select.locator('option').allTextContents(),
      ['Share options', 'X', 'Bluesky', 'Reddit', 'LinkedIn'],
    );

    // Clicking the left label opens the outlet picker instead of silently posting/sharing.
    await chip.click();
    assert.equal(await page.evaluate(() => calls.length), 0);
    assert.equal(await page.evaluate(() => pickerOpened), 1);

    await select.click();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => calls.length), 0);

    for (const [index, option] of action.shareOptions.entries()) {
      await select.selectOption(String(index));
      const params = await page.evaluate(() => calls.at(-1));
      assert.equal(params.__mode, 'act');
      assert.equal(params.__agentDisplayText, option.label);
      assert.equal(params.__agentPrompt, option.prompt);
      assert.deepEqual(params.recommendedAction, option.runOptions);
      assert.equal(await select.inputValue(), '');
    }
    assert.equal(await page.evaluate(() => calls.length), 4);

    // Denying Act mode cancels without sending a run.
    await page.evaluate(() => { granted = false; });
    await select.selectOption('0');
    assert.equal(await page.evaluate(() => calls.length), 4);

    // Stale page URL cancels and clears the recommendation list.
    await page.evaluate(() => { granted = true; activeUrl += '/other'; });
    await select.selectOption('1');
    assert.equal(await page.evaluate(() => calls.length), 4);
    assert.equal(await select.count(), 0);

    // URL changing mid-approval also cancels safely.
    await page.evaluate(async () => { activeUrl = info.url; changeDuringApproval = true; await refresh(); });
    await select.selectOption('2');
    assert.equal(await page.evaluate(() => calls.length), 4);
    assert.equal(await select.count(), 0);

    assert.deepEqual(errors, []);
  });
}
