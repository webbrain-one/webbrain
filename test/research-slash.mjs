import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const paper = { url: 'https://arxiv.org/abs/1706.03762v7?session=private-marker', title: 'private-marker' };

// Exercise the production composer all the way to the chat_start transport.
// No extension worker, public site or provider is contacted.
async function sidePanel(build) {
  const base = new URL(`../src/${build}/src/ui/`, import.meta.url);
  const source = (await readFile(new URL('sidepanel.js', base), 'utf8')).replace(/\r\n/g, '\n');
  const { createResearchAction } = await import(new URL('research-commands.js', base));
  const { RESEARCH_COMMANDS } = await import(new URL('research-catalog.js', base));
  const { isResearchAction, startResearchSources } = await import(new URL('research-sources.js', base));
  const { t } = await import(new URL('recommended-actions-i18n.js', base));
  const { isClaimVerificationPrompt, normalizeSelectionSourceGrounding } = await import(new URL('../context-menu-storage.js', base));
  function extract(name) {
    const start = source.search(new RegExp(`^(?:async )?function ${name}\\(`, 'm'));
    const end = source.indexOf('\n}', start);
    assert.ok(start >= 0 && end > start, name);
    return source.slice(start, end + 2);
  }
  const start = source.indexOf('const SLASH_COMMANDS = [');
  const end = source.indexOf('const SLASH_COMMAND_OPTION_ID_PREFIX', start);
  assert.ok(start >= 0 && end > start);
  const helpers = [
    'sameTabId', 'composerSubmissionIsCurrent', 'getSlashAutocompleteContext', 'slashCommandSelectionIsExecutable',
    'handleSlashCommandKeydown', 'isExactSlashCommandQuery',
    'buildSlashAutocompleteMatches', 'isOutOfBandSlashDraft', 'parseSlashCommands', 'researchCommandForDraft',
    'modeForMessageText', 'recommendedActionSendParams', 'recommendedActionSourceStillCurrent', 'automaticContinuationMode',
  ].map(extract).join('\n');
  const send = extract('sendMessage');
  const stop = send.indexOf('applyConversationScopeState(tabId, res);');
  const dispatch = send.indexOf("await sendRunWithReconnect('chat_start',");
  assert.ok(dispatch > 0 && stop > dispatch);
  const script = new vm.Script(`${source.slice(start, end)}
    ${helpers}
    ${send.slice(0, stop)}return res;
      } catch (error) { throw error; }
    }`);
  return (draft, getTab = async () => paper) => {
    const calls = [], messages = [], notices = [], help = [], reads = [];
    const context = vm.createContext({
      RESEARCH_COMMANDS,
      createResearchAction, isClaimVerificationPrompt, normalizeSelectionSourceGrounding,
      currentTabId: 7, renderedTabId: 7, inputEl: { value: draft }, isProcessing: false,
      isStandaloneWindow: false, isTabChat: false, agentMode: 'dev', autoModeSelection: false,
      document: { visibilityState: 'visible' }, composerDeliveryModeReady: Promise.resolve(),
      activeChatPayloadsByTab: new Map(), localRunRequestIds: new Map(), steeringRequestsByTab: new Map(),
      tabInputDrafts: new Map(), currentAssistantEl: null,
      [build === 'chrome' ? 'chrome' : 'browser']: {
        storage: { local: {} },
        tabs: { get: async id => { reads.push(id); return getTab(reads.length); } },
      },
      getLocale: () => 'en', t, systemHtml: text => text,
      escapeHtml: text => text.replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
      showComposerToast: text => notices.push(text), addPersistentSlashMessage: html => help.push(html),
      addMessage: (role, text) => { messages.push({ role, text }); return { dataset: {} }; },
      rememberRetryPayloadForAssistant: (_, retry) => { context.retry = retry; },
      sendRunWithReconnect: async (action, data) => { calls.push({ action, ...data }); return true; },
      ensureSafariRunConsent: async () => true, createRunRequestId: () => 'request-7',
      getPendingAttachmentsForTab: () => [], markStagedScreenshots: async () => true,
      isResearchAction, startResearchSources,
    });
    for (const name of [
      'dismissSelectionAskAction', 'waitForVisibleSidePanelStateRefresh', 'restoreComposerModeBeforeSend',
      'stopListening', 'isConversationClearInProgress', 'permissionSkipCommandContextForDraft', 'isAwaitingPlanReviewForTab',
      'isAttachmentReadPendingForTab', 'isSelectionGroundedForTab', 'rejectSelectionScopedMode', 'isApiMutationsAllowedForTab',
      'resetComposerHistoryNavigation', 'saveInputDraftForTab', 'hideSlashCommandAutocomplete', 'autoResizeInput',
      'syncSendButtonState', 'setTabProcessing', 'setTabAbortRequested', 'prepareChatHistoryForTurn', 'isTabAbortRequested',
      'hideRecommendedActions', 'clearPendingAttachmentsForTab', 'consumePendingAttachmentsForTab', 'renderAttachmentPreviews', 'resetChatNavigation',
      'startThinkingActivity', 'beginReadingFirstTurn', 'createActiveChatPayloadState', 'standaloneWebgpuRunPayload',
    ]) context[name] = () => false;
    script.runInContext(context);
    return { context, calls, messages, notices, help, reads };
  };
}

for (const build of ['chrome', 'firefox']) {
  const panel = await sidePanel(build);
  test(`${build}: a pasted landing example submits on the first Enter, partial options still complete`, async () => {
    const site = JSON.parse(await readFile(new URL('../web/build/landing.json', import.meta.url), 'utf8'));
    const { commands } = site.pages.find(p => p.slug === 'ai-research-assistant');
    for (const draft of [...commands.items.map(row => row.command), '/paper --verify', '/paper --ver', '/paper --compare']) {
      const { context, calls } = panel(draft);
      context.slashCommandMatches = context.buildSlashAutocompleteMatches(context.getSlashAutocompleteContext());
      context.slashCommandSelectedIndex = 0;
      context.slashCommandMenuEl = { classList: { contains: () => false } };
      context.applySlashCommandCompletion = () => true;
      const complete = context.handleSlashCommandKeydown({ key: 'Enter', preventDefault() {} });
      assert.equal(complete, ['/paper --ver', '/paper --compare'].includes(draft), draft);
      if (!complete) {
        await context.sendMessage();
        assert.equal(calls[0]?.mode, 'ask', draft);
      }
    }
  });

  test(`${build}: research commands and flags are discoverable and help never starts a run`, async () => {
    for (const [prefix, flag] of [['/pap', '/paper'], ['/lit --au', '--author'], ['/paper --v', '--verify']]) {
      const { context } = panel(prefix);
      assert.ok(context.buildSlashAutocompleteMatches(context.getSlashAutocompleteContext()).some(item => item.value === flag));
    }
    for (const [draft, expected] of [
      ['/help', /\/paper.*\/lit/], ['/paper --help', /--review.*--verify.*--compare.*--audit/],
      ['/lit --help', /--author.*--deep.*--draft/], ['/lit', /--author/],
    ]) {
      const h = panel(draft);
      await h.context.sendMessage();
      assert.match(h.help[0], expected, draft);
      assert.equal(h.calls.length + h.reads.length, 0);
    }
  });

  test(`${build}: Ask receives the expanded research task while the bubble and retry retain the typed command`, async () => {
    for (const [draft, expected, firstTool] of [
      ['/paper', /Summarize this research paper/, 'read_page'],
      ['/PAPER --VERIFY', /get_selection/, 'get_selection'],
      ['/paper --verify [7] reports 12%', /\[7\] reports 12%/, 'read_page'],
      ['/paper --review control group', /control group/, 'read_page'],
      ['/paper --compare https://openreview.net/forum?id=ABC', /forum\?id=ABC/, 'read_page'],
      ['/paper --audit', /commit or tag/, 'read_page'],
      ['/lit graph learning', /graph learning/],
      ['/lit --author Ada Lovelace', /Ada Lovelace/],
      ['/lit --deep urban heat', /evidence log/],
      ['/lit --draft ice shelves', /inline citations/],
    ]) {
      const h = panel(draft);
      assert.equal(h.context.modeForMessageText(draft), 'ask');
      await h.context.sendMessage();
      assert.equal(h.calls.length, 1, draft);
      const [run] = h.calls;
      assert.equal(run.action, 'chat_start');
      assert.equal(run.tabId, 7);
      assert.equal(run.mode, 'ask');
      assert.equal(run.standaloneChat === true, draft.startsWith('/lit '), draft);
      assert.equal(run.standaloneWebTools === true, draft.startsWith('/lit '), draft);
      assert.match(run.text, expected, draft);
      assert.doesNotMatch(run.text, /^\//);
      assert.doesNotMatch(JSON.stringify(run), /private-marker|__researchSource|__agentPrompt/);
      assert.equal(h.context.currentAssistantEl.dataset.research, 'true');
      assert.equal(run.recommendedAction?.tool, firstTool);
      if (!firstTool) assert.deepEqual(h.reads, [], 'Literature queries do not read the current tab');
      assert.equal(h.messages[0].text, draft);
      assert.equal(h.context.retry.displayText, draft);
      assert.equal(h.context.retry.text, run.text);
      assert.equal(h.context.inputEl.value, '');
    }
  });

  test(`${build}: retries and continuations keep literature searches separate from the active tab`, async () => {
    const draft = '/lit --deep crop mapping';
    const h = panel(draft);
    await h.context.sendMessage();
    h.context.messagesEl = { querySelectorAll: () => [h.context.currentAssistantEl] };
    assert.deepEqual({ ...h.context.automaticContinuationMode() }, { mode: 'ask', research: true, literatureSearch: true });
    const retry = panel(draft);
    await retry.context.sendMessage({
      __agentPrompt: h.context.retry.text, __agentDisplayText: draft, __agentTabId: 7,
      __retry: { mode: 'ask', attachments: [] },
    });
    assert.equal(retry.calls[0].standaloneChat, true);
    assert.equal(retry.calls[0].standaloneWebTools, true);
    assert.deepEqual(retry.reads, []);
    const plainWindow = panel(draft);
    plainWindow.context.isStandaloneWindow = true;
    await plainWindow.context.sendMessage();
    assert.equal(plainWindow.calls[0].standaloneChat, true);
    assert.equal(plainWindow.calls[0].standaloneWebTools, undefined);
  });

  test(`${build}: bad options and private source links preserve the draft without dispatching`, async () => {
    for (const draft of [
      '/paper --compare', '/paper --unknown', '/paper --cite --status', '/paper --review --verify',
      '/paper --compare https://example.org/paper?token=secret', '/paper --audit http://localhost/repo',
      '/lit --author', '/lit --deep --draft topic',
    ]) {
      const h = panel(draft);
      await h.context.sendMessage();
      assert.equal(h.calls.length + h.messages.length, 0, draft);
      assert.equal(h.context.inputEl.value, draft);
      assert.equal(h.notices.length, 1);
    }
  });

  test(`${build}: changed documents, switched tabs and selection-only conversations prevent dispatch`, async () => {
    const changed = panel('/paper --review', async read => read === 1 ? paper : { url: 'https://example.org/other' });
    await changed.context.sendMessage();
    assert.equal(changed.calls.length, 0);
    assert.deepEqual(changed.notices, ['sp.page.changed']);
    for (const switchAt of [1, 2]) {
      const switched = panel('/paper --verify', async read => {
        if (read === switchAt) {
          switched.context.currentTabId = switched.context.renderedTabId = 8;
          switched.context.inputEl.value = 'Other tab draft';
        }
        return paper;
      });
      await switched.context.sendMessage();
      assert.deepEqual(switched.reads, Array(switchAt).fill(7));
      assert.equal(switched.calls.length + switched.messages.length, 0);
      assert.equal(switched.context.inputEl.value, 'Other tab draft');
    }
    for (const draft of ['/paper --review', '/lit topic']) {
      const h = panel(draft);
      h.context.isSelectionGroundedForTab = () => true;
      await h.context.sendMessage();
      assert.equal(h.calls.length, 0);
      assert.deepEqual(h.notices, ['sp.selection_scope.description']);
    }
  });
}
