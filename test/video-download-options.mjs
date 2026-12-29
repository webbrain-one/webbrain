import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

const url = 'https://www.youtube.com/watch?v=example';
const info = { url, media: { videoCount: 1 } };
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
  const { Agent } = await import(root + 'src/agent/agent.js');
  const { normalizeCustomSkills } = await import(root + 'src/agent/skills.js');
  const skill = {
    id: 'freeskillz-xyz', name: 'FreeSkillz.xyz', sourceType: 'built-in',
    sourceUrl: 'skills/freeskillz-xyz.md', content: await read('skills/freeskillz-xyz.md'),
  };
  const recommended = page => buildRecommendedActions(page, { max: 12 }).find(action => action.id === 'download-media');
  const action = recommended(info);

  test(build + ' only direct public videos get format choices', () => {
    for (const [page, expected] of [
      [info, true], [{ url: 'https://www.instagram.com/reel/xyz/', title: 'Reel' }, true],
      [{ url: 'https://www.instagram.com/', media: { videoCount: 1 } }, false],
      [{ url: 'https://www.youtube.com/@channel', media: { videoCount: 1 } }, false],
      [{ url: 'https://x.com/alice/status/123/photo/1', media: { imageCount: 1, videoCount: 1 } }, false],
      [{ url: 'https://www.instagram.com/p/picture', title: 'My video camera', media: { imageCount: 1 } }, false],
      [{ url: 'https://x.com/alice/status/123', media: { videoCount: 1, videos: [{ tag: 'a' }] } }, false],
      [{ url: 'https://x.com/alice/status/123', media: { videoCount: 1, videos: [{ tag: 'video' }] } }, true],
      [{ url: 'https://www.facebook.com/photo.php?fbid=123', media: { videoCount: 1 } }, false],
      [{ url: 'https://example.org/video/123', media: { videoCount: 1 } }, false],
    ]) assert.equal(!!recommended(page)?.videoOptions, expected, page.url);
    assert.equal(action.runOptions.mediaChoice, undefined);
    assert.match(action.prompt, /download_social_media/);
    for (const option of action.videoOptions) {
      assert.equal(option.mode, 'act');
      assert.equal(option.sourceUrl, url);
      assert.equal(option.runOptions.autoExecute, undefined);
      assert.doesNotMatch(option.prompt, /download_social_media/);
    }
  });

  test(build + ' download options preserve the normal chip, dismiss, check Act and reject stale pages', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 300, height: 480 } });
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
      Object.assign(window, { action, info, activeUrl: info.url, granted: true, installed: true, calls: [], approvals: 0 });
      // Exercise the actual panel handlers, supplying only their surrounding browser/runtime services.
      (0, eval)([
        'const currentTabId = 1, isProcessing = false, inputEl = {}, recommendedActionsEl = document.body;',
        'const recommendedActionsListEl = document.getElementById("recommendations"), WEBBRAIN_PROMOTION_ACTION_IDS = new Set();',
        'const t = () => "Download options", buildRecommendedActions = () => [window.action], shouldShowRecommendedActions = () => true;',
        'let recommendationsRequestId = 0;',
        'function animateWebbrainPromotionOnce() {} function autoResizeInput() {} function conversationHasUserMessages() { return false; }',
        'function isDocumentTabUrl() { return false; } function hideRecommendedActions() { recommendedActionsListEl.replaceChildren(); }',
        'function recommendedActionLimit() { return 4; } function appendRecommendations(container, actions, render) { for (const action of actions) container.append(render(action)); }',
        'async function sendToBackground(name) { return name === "get_page_info" ? info : installed; }',
        'async function ensureActMode() { approvals++; if(window.changeDuringApproval) activeUrl += "/changed"; return granted; }',
        'function sendMessage(params) { calls.push(params); }',
        source,
        'window.refresh = refreshRecommendedActions;',
      ].join('\n'));
      return window.refresh();
    }, { info, action, source });
    const select = page.getByRole('combobox', { name: 'Download options' });
    const chip = page.locator('[data-action-id="download-media"]');
    assert.equal(await select.isVisible(), true);
    assert.deepEqual(await select.locator('option').allTextContents(), ['Download options', 'Video up to 360p', 'Video up to 720p', 'Audio only']);
    await select.click();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => calls.length), 0);
    await chip.click();
    assert.deepEqual(await page.evaluate(() => calls[0].recommendedAction), action.runOptions);
    for (const [index, option] of action.videoOptions.entries()) {
      await select.selectOption(String(index));
      const params = await page.evaluate(() => calls.at(-1));
      assert.equal(params.__mode, 'act');
      assert.equal(params.__agentDisplayText, option.label);
      assert.deepEqual(params.recommendedAction, option.runOptions);
      assert.equal(await select.inputValue(), '');
    }
    await page.evaluate(() => { granted = false; });
    await select.selectOption('2');
    assert.equal(await page.evaluate(() => calls.length), 4);
    await page.evaluate(() => { granted = true; activeUrl += '/other'; });
    await select.selectOption('0');
    assert.equal(await page.evaluate(() => approvals), 5);
    assert.equal(await select.count(), 0);
    await page.evaluate(async () => { activeUrl = info.url; changeDuringApproval = true; await refresh(); });
    await select.selectOption('1');
    assert.equal(await page.evaluate(() => calls.length), 4);
    assert.equal(await select.count(), 0);
    await page.evaluate(async () => { activeUrl = info.url; installed = false; await refresh(); });
    assert.equal(await select.count(), 0);
    assert.equal(await chip.isVisible(), true);
    assert.deepEqual(errors, []);
  });

  test(build + ' user choices reach the gated skill, overriding mismatched model arguments', async () => {
    const provider = { name: 'test', model: 'test', promptTier: 'full', contextWindow: 128000, supportsTools: true };
    const agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
    agent.customSkills = normalizeCustomSkills([skill]);
    const tab = 16;
    agent.conversationModes.set(tab, 'act');
    assert.equal(agent.canOfferVideoDownloadOptions(tab), true);
    provider.promptTier = 'compact';
    assert.equal(agent.canOfferVideoDownloadOptions(tab), false);
    provider.promptTier = 'full';
    agent._preactivateRecommendedActionSkill(tab, { recommendedAction: action.runOptions }, 'act');
    const tools = ['done', 'download_public_media', 'download_social_media', 'download_files'].map(name => ({ function: { name } }));
    assert.deepEqual(agent._videoDownloadTools(tab, tools, { recommendedAction: action.runOptions }), tools);
    const dispatched = [];
    agent._currentUrl = async () => url;
    agent._ensureGateSetting = async () => false;
    agent._skipPermissionGate = false;
    agent._persist = () => {};
    agent._executeToolWithLifecycleInner = async (tabId, name, args) => {
      dispatched.push({ name, args });
      return { success: true, downloadId: 1 };
    };
    const prompts = [];
    let answer = 'once';
    function update(event, data) {
      if (event !== 'clarify') return;
      prompts.push(data.permission);
      agent.submitClarifyResponse(tab, data.clarifyId, answer, 'option');
    }
    for (const option of [...action.videoOptions, action.videoOptions[0]]) {
      const runOptions = { recommendedAction: option.runOptions };
      const names = agent._videoDownloadTools(tab, tools, runOptions).map(tool => tool.function.name);
      assert.deepEqual(names, ['done', 'download_public_media']);
      const calls = [{ id: 'choice', type: 'function', function: {
        name: 'download_public_media', arguments: '{"url":"https://x.com/other/status/1","kind":"image","max_height":999}',
      } }];
      if (dispatched.length === 3) answer = 'deny';
      agent.permissions.beginTurn(tab);
      const messages = [];
      await agent._executeToolBatch(tab, calls, messages, update, provider, null, new Set(names), 1, runOptions);
      assert.ok(messages.some(message => message.role === 'tool'));
    }
    assert.deepEqual(dispatched.map(call => call.args), [
      { kind: 'video', max_height: 360, url }, { kind: 'video', max_height: 720, url }, { kind: 'audio', url },
    ]);
    assert.equal(prompts.length, 4);
    for (const prompt of prompts) {
      assert.equal(prompt.capability, 'download');
      assert.match(prompt.host, /youtube\.com$/);
    }
    agent.customSkills = [];
    assert.equal(agent.canOfferVideoDownloadOptions(tab), false);
    assert.deepEqual(agent._videoDownloadTools(tab, tools, { recommendedAction: action.videoOptions[0].runOptions }), [tools[0]]);
  });
}
