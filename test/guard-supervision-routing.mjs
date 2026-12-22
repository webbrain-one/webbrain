import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const start = { action: 'chat_start', tabId: 7, requestId: 'req_7_123456_abc123', text: 'Read the page.', mode: 'act' };
const response = {
  action: 'guard_supervision_response', tabId: start.tabId, requestId: start.requestId,
  choiceId: 'choice_1', decision: 'disable',
};
const state = { action: 'agent_run_state', tabId: start.tabId, requestId: start.requestId };

// Run the actual message handler, detached chat dispatch, and owner cleanup.
// Keep the agent pending while the panel reconnects and sends its choice.
async function fixture(build) {
  const base = new URL('../src/' + build + '/src/', import.meta.url);
  const source = (await readFile(new URL('background.js', base), 'utf8')).replace(/\r\n/g, '\n');
  const { runUiSnapshotForRequest } = await import(new URL('run-ui-journal.js', base));
  const functions = [
    'isGuardChoicePanel', 'validGuardChoiceId', 'handleGuardSupervisionResponse', 'launchDetachedRun',
    'assertChatRequestInput', 'isDetachedRunStartCancelled', 'assertDetachedRunStartNotCancelled',
    'assertNoActiveTabRun', 'assertRunCanStart', 'cancelDetachedRunStart', 'handleFailureRecoveryResponse', 'handleMessage',
  ].map(name => {
    const begin = source.search(new RegExp('^(?:async )?function ' + name + '\\(', 'm'));
    const end = source.indexOf('\n}', begin);
    assert.ok(begin >= 0 && end > begin, name);
    return source.slice(begin, end + 2);
  }).join('\n');
  const api = {
    runtime: { id: 'extension-id', getURL: path => 'extension://owned/' + path },
    storage: { local: { get: async () => ({}) } },
  };
  const panel = { id: api.runtime.id, url: api.runtime.getURL('src/ui/sidepanel.html') };
  const snapshot = { requestId: start.requestId, status: 'running', kind: 'chat' };
  const starts = new Map();
  const calls = [];
  let started, done;
  let running = false;
  let pending;
  async function process(...args) {
    running = true;
    started.resolve(args.at(-1));
    await done.promise;
    running = false;
    return {};
  }
  const agent = {
    activeRunState: () => ({ running, guardChoiceId: running ? pending : '' }),
    processMessage: process, replaySavedWorkflow: process, continueProcessing: process,
    requestFailureRecovery: () => ({ ok: true, continue: true }),
    getConversationState: async () => ({}), getConversationId: async () => 'conversation',
    hasDurableSubmittedTurn: async () => true,
    respondToGuardNotice(tabId, choice) {
      calls.push({ tabId, ...choice });
      if (!pending || choice.choiceId !== pending) return { accepted: false };
      pending = '';
      return { accepted: true, disabled: choice.decision === 'disable' };
    },
  };
  const noop = () => {};
  const context = {
    agent, chrome: api, browser: api, detachedRunStarts: starts, detachedRunFailures: new Map(),
    scheduler: { isRunning: () => false }, cloudRunController: { isRunning: () => false }, recoveringHistoryTabs: new Set(),
    clearDetachedRunFailure: noop, rememberDetachedRunFailure: noop, standaloneRunProviderId: async () => null,
    providerManager: { providers: new Map([['fixture', true]]) }, EMERGENCY_DOWNLOAD_ACTION: 'emergency',
    contextMenuStorage: { reserve: async (_tab, _prompt, _claim, launch) => ({ ...launch(), reserved: true }), clear: noop },
    beginContinuationRunUiSnapshot: async (_tab, requestId, { kind }) => Object.assign(snapshot, { requestId, kind }),
    getRunUiSnapshot: async () => snapshot,
    runUiJournal: { get: () => snapshot }, runUiPersistenceFailures: new Map(), runUiSnapshotForRequest,
    acquireRunKeepalive: () => noop, sendIndicatorMessage: noop, runCaptureController: { start: async () => null },
    BROWSER_DECISION_PREFERENCE_KEYS: [], browserDecisionRunOptions: noop, standaloneRagFilterOptions: noop,
    normalizeSelectionSourceGrounding: noop, savedWorkflowStore: { get: async () => ({}) },
    clearUserMemoryTurnContext: noop, takeUserMemoryTurnExtractionPayload: () => ({}),
    runUpdatesSucceeded: () => true, enqueueUserMemoryExtractionAfterTurn: noop,
    finishRunUiSnapshot: noop, terminalRunUiStatus: noop, sendAgentRunComplete: noop, RUN_CAPTURE_START_ERROR_PREFIX: 'capture',
  };
  for (const key of ['planBeforeAct', 'planReview', 'customSkills', 'userMemory', 'imageGenConfig', 'browserBatchEnabled',
    'alwaysAllowApiMutations', 'strictSecretMode', 'visionMode', 'webMcpEnabled', 'screenshotRedaction', 'imageBudget',
    'researchEscalation', 'clarifyTimeout']) context[key + 'Ready'] = Promise.resolve();
  vm.runInNewContext(functions, context);
  const send = (msg, sender = panel) => context.handleMessage(msg, sender);
  let task;
  return {
    panel, calls, send, snapshot,
    cancel: () => context.cancelDetachedRunStart(start.tabId),
    async begin(extra = {}, sender = panel, nextChoice = response.choiceId) {
      started = Promise.withResolvers();
      done = Promise.withResolvers();
      pending = nextChoice;
      const request = send({ ...start, ...extra }, sender);
      if (!['chat', 'continue'].includes(extra.action)) assert.equal((await request).accepted, true);
      task = starts.get(start.tabId)?.promise || request;
      return Promise.race([started.promise, task]);
    },
    async finish() {
      done.resolve();
      await task;
      await new Promise(setImmediate);
      assert.equal(starts.size, 0);
    },
  };
}

for (const build of ['chrome', 'firefox']) {
  for (const decision of ['disable', 'keep']) {
    test(build + ': the owner panel can reconnect and choose ' + decision + ' once', async () => {
      const f = await fixture(build);
      const options = await f.begin();
      assert.equal(options.allowGuardChoice, true);
      assert.equal(options.detachedRequestId, start.requestId);
      assert.equal((await f.send(state)).guardChoiceId, response.choiceId);
      assert.equal((await f.send({ ...state, requestId: 'old' })).guardChoiceId, '');
      const answer = { ...response, decision, unexpected: 'ignored' };
      assert.deepEqual(await f.send(answer), { accepted: true, disabled: decision === 'disable' });
      assert.deepEqual(f.calls, [{ tabId: 7, requestId: start.requestId, choiceId: response.choiceId, decision }]);
      assert.equal((await f.send(state)).guardChoiceId, '');
      assert.equal((await f.send(answer)).accepted, false);
      await f.finish();
      const count = f.calls.length;
      assert.equal((await f.send(answer)).accepted, false);
      assert.equal(f.calls.length, count);
    });
  }

  test(build + ': manual Continue gets its own choice and ignores the previous run’s approval', async () => {
    const f = await fixture(build);
    await f.begin();
    assert.equal((await f.send(response)).disabled, true);
    await f.finish();
    const requestId = 'req_7_123457_next';
    const choiceId = 'choice_2';
    const options = await f.begin({ action: 'continue_start', manualContinue: true, requestId }, f.panel, choiceId);
    assert.equal(options.allowGuardChoice, true);
    assert.equal(options.detachedRequestId, requestId);
    assert.equal(options.enforceActionGuards, undefined);
    assert.equal((await f.send({ ...state, requestId })).guardChoiceId, choiceId);
    assert.equal((await f.send(response)).accepted, false);
    assert.equal(f.calls.length, 1);
    assert.equal((await f.send({ ...response, requestId })).accepted, false);
    assert.deepEqual(await f.send({ ...response, requestId, choiceId, decision: 'keep' }), { accepted: true, disabled: false });
    await f.finish();
  });

  test(build + ': invalid senders, malformed responses and stopped runs cannot reach the agent', async () => {
    const f = await fixture(build);
    await f.begin();
    for (const sender of [null, {}, { url: f.panel.url }, { ...f.panel, id: 'another-id' },
      { ...f.panel, url: 'https://example.org/src/ui/sidepanel.html' }, { ...f.panel, url: f.panel.url + '?standalone=1' }]) {
      assert.equal((await f.send(response, sender)).accepted, false);
      assert.equal((await f.send(state, sender)).guardChoiceId, '');
    }
    for (const patch of [{ tabId: '7' }, { tabId: 8 }, { requestId: 'stale' }, { requestId: null },
      { choiceId: {} }, { choiceId: '' }, { choiceId: 'a'.repeat(257) }, { decision: true }, { decision: 'allow' }]) {
      assert.equal((await f.send({ ...response, ...patch })).accepted, false);
    }
    f.snapshot.status = 'completed';
    assert.equal((await f.send(state)).guardChoiceId, '');
    f.snapshot.status = 'running';
    f.cancel();
    assert.equal((await f.send(state)).guardChoiceId, '');
    assert.equal((await f.send(response)).accepted, false);
    assert.equal(f.calls.length, 0);
    await f.finish();
  });

  test(build + ': direct calls, non-panel senders, standalone, selection and workflow runs cannot opt in', async () => {
    for (const [extra, sender] of [
      [{ action: 'chat', __detachedRunRequestId: start.requestId }],
      [{ action: 'continue', manualContinue: true }],
      [{ action: 'continue_start' }], [{ action: 'continue_start', manualContinue: 'true' }],
      [{ action: 'continue_start', manualContinue: true, standaloneChat: true }],
      [{ action: 'failure_recovery_response', recoveryId: 'retry-id', choice: 'retry', manualContinue: true }],
      [{}, { id: 'extension-id', url: 'https://example.org/' }],
      [{ standaloneChat: true }], [{ workflowId: 'saved' }], [{ sourceGrounding: { text: 'selection' } }],
      [{ contextMenuClaim: { promptId: 'prompt', claimantId: 'claimant' } }], [{ requestId: ' ' }],
    ]) {
      const f = await fixture(build);
      const options = await f.begin({ ...extra, allowGuardChoice: true }, sender);
      assert.equal(options.allowGuardChoice, undefined);
      assert.equal((await f.send(state)).guardChoiceId, '');
      assert.equal((await f.send(response)).accepted, false);
      assert.equal(f.calls.length, 0);
      await f.finish();
    }
  });
}
