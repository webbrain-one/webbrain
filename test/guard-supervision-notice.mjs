import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';
const read = (build, file) => fs.readFileSync(new URL(`../src/${build}/${file}`, import.meta.url), 'utf8');

function extract(source, name) {
  const start = source.search(new RegExp('^(?:async )?function ' + name + '\\(', 'm'));
  assert.ok(start >= 0, name);
  return source.slice(start, source.indexOf('\n}', start) + 2);
}

// Run the panel's actual message router, snapshot replay and background
// transport. Browser replies are controlled to exercise races with replay.
async function choicePanel(build, browser) {
  const page = await browser.newPage({ viewport: { width: 300, height: 700 } });
  await page.setContent('<main id="messages"></main>');
  await page.addStyleTag({ content: read(build, 'styles/sidepanel.css') });
  const source = read(build, 'src/ui/sidepanel.js');
  const strings = (await import(`../src/${build}/src/ui/locales/en.js`)).default;
  const functions = ['handleAgentUpdateMessage', 'ensureCurrentRunAssistant', 'localRunRequestIdForTab',
    'applyActiveRunState', 'isTerminalRunUiStatus', 'isFinishedRunUiStatus', 'renderAssistantTextUpdate',
    'renderGuardSupervisionNotice', 'resolveGuardSupervisionChoice', 'expireGuardSupervisionChoices',
    'rebindRestoredMessageControls', 'sendToBackground']
    .map(name => extract(source, name)).join('\n');
  await page.evaluate(({ functions, strings }) => {
    const noop = () => {};
    const runtime = {
      getURL: path => 'https://extension.test/' + path,
      sendMessage(message, callback) {
        if (message.action === 'agent_run_ack') {
          callback?.({ ok: true });
          return Promise.resolve({ ok: true });
        }
        window.sent.push(message);
        return new Promise(resolve => {
          window.reply = response => { callback?.(response); resolve(response); };
        });
      },
    };
    Object.assign(window, {
      browser: { runtime }, sent: [], messagesEl: document.querySelector('#messages'),
      currentTabId: 7, renderedTabId: 7, currentAssistantEl: null, localRunRequestIds: new Map(),
      clearedConversationRunRequestIds: new Set(), cancelledRunRecoveryRequestIds: new Set(),
      sameTabId: (a, b) => Number(a) === Number(b), isTabAbortRequested: () => false,
      addMessage() {
        const node = document.createElement('div');
        node.className = 'message assistant';
        node.innerHTML = '<div class="message-content"><div class="message-text"></div></div>';
        window.messagesEl.appendChild(node);
        return node;
      },
      resetChatNavigation: noop, schedulePersist: noop, scrollToBottom: noop, t: key => strings[key],
      isConversationClearInProgress: () => false, runUiUnavailableBeforeSeq: () => 0,
      reconcileRunMessageAttachmentState: noop, reconcilePersistedStagedScreenshots: noop,
      restorePendingCurrentClarification: noop, invalidatePlanReviewCards: noop, invalidateUnresolvedClarifyCards: noop,
      setTabProcessing: noop, hideRecommendedActions: noop, setTabAbortRequested: noop, setPlanReviewAwaiting: noop,
      showActivity: noop, hideActivity: noop, startThinkingActivity: noop, syncSendButtonState: noop,
      setMessageCreatedAt: noop, finalizeSteps: noop, clearPlanReviewActiveRun: noop,
      parseCostAllowanceError: () => null, renderSubscribeError: () => false, isStoppedByUserStatus: () => false,
      getStreamedAssistantText: () => '', hasStreamedAssistantText: () => false, streamedAssistantTextByEl: new WeakMap(),
      clearStreamedAssistantText: noop, formatMarkdown: text => text, addMessageCopyButton: noop,
      enhanceFlashcards: noop, restoreGeneratedMedia: noop, restoreStagedScreenshotAttachments: noop,
      rebindCopyButtons: noop, rebindMessageInfoToggles: noop, rebindCompactStepDetailsToggles: noop,
      rebindScreenshotSaveButtons: noop, rebindRetryButtons: noop, rebindPlanReviewRetryButtons: noop,
      rebindPlannerRequestFailureControls: noop, rebindFailureRecoveryCards: noop, rebindContinueButtons: noop,
      rebindClarifyCards: noop, rebindPlanReviewCards: noop, rebindScheduleComposers: noop,
      bindSavedWorkflowManager: noop, bindSavedWorkflowParameterForm: noop, rebindSubscribeButtons: noop,
      rebindCostAllowanceButtons: noop, syncProgressDisplayMode: noop,
    });
    window.chrome ??= {};
    window.chrome.runtime = runtime;
    (0, eval)(functions);
    window.offer = (requestId, choiceId, seq = 1) => window.handleAgentUpdateMessage({
      type: 'guard_supervision_notice', tabId: 7, requestId, seq, data: { reason: 'action_guard_refusal', choiceId },
    });
    window.restore = (requestId, choiceId, events = [], running = true) => window.applyActiveRunState(7, {
      guardChoiceId: choiceId, running,
      runUi: { requestId, seq: 5, ackedSeq: 5, status: running ? 'running' : 'completed', events },
    });
  }, { functions, strings });
  return page;
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: only the first action guard refusal in each guarded run emits a notice`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const agent = new Agent({});
    const events = [];
    const notify = () => agent._notifyActionGuardBlock(1, (type, data) => events.push({ type, data }));
    agent.currentRunId.set(1, 'first');
    notify();
    notify();
    assert.deepEqual(events, [{ type: 'guard_supervision_notice', data: { reason: 'action_guard_refusal' } }]);
    agent.currentRunId.set(1, 'second');
    agent.enforceActionGuards = false;
    notify();
    assert.equal(events.length, 1);
    agent.currentRunId.set(1, 'third');
    agent.enforceActionGuards = true;
    notify();
    assert.equal(events.length, 2);
  });
  test(`${build}: guard notice opens the exact advanced toggle without retrying or changing settings`, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const locale = (await import(`../src/${build}/src/ui/locales/en.js`)).default;
      await page.context().route('**/*', route => route.fulfill({ body: '<html></html>', contentType: 'text/html' }));
      await page.goto('https://extension.test/sidepanel');
      await page.setContent('<main class="message-content"></main>');
      await page.addStyleTag({ content: read(build, 'styles/sidepanel.css') });
      const source = read(build, 'src/ui/sidepanel.js');
      const start = source.indexOf('function renderGuardSupervisionNotice(');
      const fn = source.slice(start, source.indexOf('\n}', start) + 2);
      await page.addScriptTag({ content: `
        var persisted = 0;
        var browser = { runtime: { getURL: path => 'https://extension.test/' + path } };
        var chrome = browser;
        const strings = ${JSON.stringify(locale)};
        function t(key) { return strings[key]; }
        function schedulePersist() { persisted++; }
        function scrollToBottom() {}
        ${fn}
        renderGuardSupervisionNotice(document.body);
        renderGuardSupervisionNotice(document.body);
        renderGuardSupervisionNotice(null);
      ` });
      assert.equal(await page.locator('.guard-supervision-notice').count(), 1);
      assert.equal(await page.locator('.guard-supervision-notice').getAttribute('role'), 'note');
      const link = page.getByRole('link', { name: 'Review action guards' });
      assert.equal(await link.getAttribute('href'), 'https://extension.test/src/ui/settings.html#action-guards');
      assert.match(await page.locator('.guard-supervision-notice').innerText(), /future runs only/);
      assert.equal(await page.getByRole('button').count(), 0, 'no choice id means a settings link only');
      assert.equal(await page.evaluate(() => persisted), 1);
      assert.match(source, /case 'guard_supervision_notice':\s*renderGuardSupervisionNotice/);
      await page.evaluate(() => localStorage.setItem('webbrainSettingsTab', 'permissions'));
      const [settings] = await Promise.all([page.waitForEvent('popup'), link.click()]);
      await settings.waitForLoadState();
      await settings.setContent(read(build, 'src/ui/settings.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''));
      await settings.addStyleTag({ content: read(build, 'src/ui/settings.css') });
      await settings.addScriptTag({ content: read(build, 'src/ui/settings-tabs.js') });
      assert.equal(await settings.locator('[data-tab="advanced"]').getAttribute('aria-current'), 'page');
      assert.equal(await settings.evaluate(() => document.activeElement.id), 'toggle-enforce-action-guards');
      assert.equal(await settings.locator('#toggle-enforce-action-guards').isChecked(), true);
      assert.equal(await settings.locator('#toggle-enforce-action-guards + .toggle-slider').isVisible(), true);
      // Existing links to the preset must continue to work.
      await settings.evaluate(() => { location.hash = 'supervision'; });
      await settings.addScriptTag({ content: read(build, 'src/ui/settings-tabs.js') });
      assert.equal(await settings.locator('[data-tab="display"]').getAttribute('aria-current'), 'page');
      assert.equal(await settings.evaluate(() => document.activeElement.id), 'select-preset-supervision');
    } finally { await browser.close(); }
  });

  test(`${build}: trusted one-click guard decisions are scoped to a single run and survive panel restoration`, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      const page = await choicePanel(build, browser);
      const disable = page.getByRole('button', { name: 'Turn off guards and continue this run' });
      const keep = page.getByRole('button', { name: 'Keep guards on' });
      const card = page.locator('.guard-supervision-notice');
      await page.evaluate(() => {
        window.offer('run-a', 'one');
        window.offer('run-a', 'one', 2);
        window.renderAssistantTextUpdate(window.currentAssistantEl, 'New assistant content', { replace: true });
        for (const button of document.querySelectorAll('button')) button.click();
      });
      assert.equal(await card.count(), 1);
      assert.match(await card.innerText(), /this run.*recipient, deletion and publishing checks/);
      assert.equal(await disable.count(), 1);
      assert.deepEqual(await page.evaluate(() => window.sent), [], 'synthetic clicks are inert');
      assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth));
      await disable.click();
      assert.ok(await disable.isDisabled() && await keep.isDisabled());
      await page.evaluate(() => window.offer('run-a', 'one', 3));
      assert.deepEqual(await page.evaluate(() => window.sent), [{ target: 'background', action: 'guard_supervision_response',
        tabId: 7, requestId: 'run-a', choiceId: 'one', decision: 'disable' }]);
      await page.evaluate(() => window.reply({ accepted: true, disabled: true }));
      assert.match(await card.innerText(), /off for this run only/);
      assert.equal(await card.locator('button').count(), 0);
      assert.equal(await card.getByRole('link').getAttribute('href'), 'https://extension.test/src/ui/settings.html#action-guards');

      // A saved transcript can lose listeners or the entire active card.
      // The acknowledged journal has no offer left to replay.
      await page.evaluate(async () => {
        window.messagesEl.replaceChildren();
        window.currentAssistantEl = null;
        await window.restore('run-b', 'two');
        window.messagesEl.innerHTML = window.messagesEl.innerHTML;
        window.rebindRestoredMessageControls();
      });
      assert.equal(await keep.count(), 0, 'saved controls cannot authorize a choice');
      await page.evaluate(async () => {
        await window.restore('run-b', 'two');
        await window.restore('run-b', 'two');
      });
      assert.equal(await keep.count(), 1);
      await keep.click();
      assert.deepEqual(await page.evaluate(() => window.sent[1]), { target: 'background', action: 'guard_supervision_response',
        tabId: 7, requestId: 'run-b', choiceId: 'two', decision: 'keep' });
      await page.evaluate(() => {
        window.handleAgentUpdateMessage({ type: 'guard_supervision_resolved', tabId: 7, requestId: 'run-b',
          seq: 6, data: { choiceId: 'two', decision: 'keep' } });
        window.reply({ accepted: false });
      });
      assert.match(await card.innerText(), /Keep guards on/);
      assert.equal(await keep.count(), 0);

      await page.evaluate(async () => {
        await window.restore('run-c', '', [{ type: 'guard_supervision_notice', seq: 2, data: { choiceId: 'three' } }], false);
      });
      assert.equal(await disable.count(), 0, 'a terminal replay cannot reopen a choice');
      await page.evaluate(async () => {
        window.offer('run-d', 'four', 6);
        await window.restore('run-d', '');
      });
      assert.equal(await disable.count(), 1, 'an older snapshot cannot close a newer live choice');
      await page.evaluate(() => window.localRunRequestIds.set(7, 'newer-request'));
      await disable.click();
      assert.equal(await page.evaluate(() => window.sent.length), 2, 'a superseded request cannot answer');
      assert.match(await card.last().innerText(), /no longer active/);
      await page.evaluate(() => {
        window.localRunRequestIds.clear();
        window.offer('run-e', 'five');
        window.handleAgentUpdateMessage({ type: 'run_complete', tabId: 7, requestId: 'run-e', seq: 2, data: { status: 'completed' } });
      });
      assert.equal(await disable.count(), 0, 'run completion closes pending choices');
      await page.evaluate(() => {
        window.offer('run-f', 'six');
        window.restoreActiveRunState = () => window.restore('run-f', 'six');
      });
      await disable.click();
      await page.evaluate(() => window.reply(null));
      assert.equal(await disable.isEnabled(), true, 'a lost response allows another explicit choice while still pending');
      assert.equal(await page.evaluate(() => window.sent.length), 3, 'a lost response never resends automatically');
      await disable.click();
      await page.evaluate(() => window.reply({ accepted: false }));
      assert.match(await card.last().innerText(), /no longer active/);
      assert.equal(await page.evaluate(() => window.sent.length), 4);
    } finally { await browser.close(); }
  });
}
