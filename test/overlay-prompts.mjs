import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const sender = { id: 'extension', tab: { id: 7, url: 'https://example.org/' }, frameId: 0, url: 'https://example.org/', documentId: 'first' };
const requestId = 'ov-request';
const start = { type: 'WB_OVERLAY_RUN', requestId, text: 'Visit the link', mode: 'act' };

for (const build of ['chrome', 'firefox']) {
  const base = new URL('../src/' + build + '/src/', import.meta.url);
  const { createOverlayRuns } = await import(new URL('overlay-runs.js', base));
  const { createOverlayCommands } = await import(new URL('overlay-commands.js', base));
  const { overlayResearchCommands } = await import(new URL('ui/research-catalog.js', base));
  const bg = (await readFile(new URL('background.js', base), 'utf8')).replace(/\r\n/g, '\n');
  const fn = name => {
    const index = bg.search(new RegExp('^(?:async )?function ' + name + '\\(', 'm'));
    assert.notEqual(index, -1, name);
    return bg.slice(index, bg.indexOf('\n}', index) + 2);
  };
  // Exercise the actual start reservation, overlay handler and handoff paths
  // with a pending agent run. No extension pages or network calls are needed.
  function fixture() {
    const calls = [], messages = [], started = [], task = Promise.withResolvers();
    const snapshot = { requestId, status: 'running' };
    const live = { running: true, runId: 'run' };
    const agent = {
      activeRunState: () => live, isRunning: () => live.running,
      _pendingClarifications: new Map(),
      submitPlanResponse(...args) { calls.push(args); return true; },
      submitClarifyResponse(...args) { calls.push(args); return true; },
      noteClarifyInputActivity(tabId, clarifyId) {
        const data = { clarifyId, timeoutSec: 30, deadlineTs: 40000 };
        runs.update(tabId, requestId, 'clarify_timeout_extended', data);
        return data;
      },
      respondToGuardNotice(...args) { calls.push(args); return { accepted: true, disabled: args[1].decision === 'disable' }; },
    };
    const api = {
      runtime: { id: sender.id, getURL: path => 'extension://' + path },
      tabs: {
        get: async () => ({ windowId: 1 }),
        sendMessage: async (id, msg, options) => { messages.push({ id, msg, options }); return { ok: true }; },
      },
      storage: { local: {} },
    };
    const { runs, owner, respond, state, active, resume, panelReply } = new Function(
      'agent', 'api', 'createOverlayRuns', 'createOverlayCommands', 'overlayResearchCommands', 'snapshot', 'handleMessage', `
      const chrome = api, browser = api, inPageOverlayEnabled = true;
      const detachedRunStarts = new Map(), runUiJournal = { get: () => snapshot };
      const noop = () => {}, assertNoActiveTabRun = noop, assertDetachedRunStartNotCancelled = noop;
      const rememberDetachedRunFailure = noop, console = { warn: noop };
      const clearDetachedRunFailure = noop, clearPlanReviewAttention = noop, recordClarificationMemoryCandidate = noop;
      const sendAgentUpdate = (...args) => overlayRuns.update(...args);
      ${['canUseInPageOverlayUrl', 'isGuardChoicePanel', 'validGuardChoiceId', 'handleGuardSupervisionResponse',
        'launchDetachedRun', 'restoreOverlayAfterPanelClosed'].map(fn).join('\n')}
      ${bg.slice(bg.indexOf('const activeOverlayTabs ='), bg.indexOf('// After a handoff'))}
      function receive(msg, sender, sendResponse) {
        ${bg.slice(bg.indexOf("if (msg.type === 'WB_OVERLAY_COMMAND'"), bg.indexOf("if (msg.type === 'WB_OVERLAY_ABORT'"))}
      }
      return { runs: overlayRuns, owner: () => detachedRunStarts.get(7), state: () => overlayStateByTab.get(7),
        active: activeOverlayTabs, resume: restoreOverlayAfterPanelClosed, panelReply: handleGuardSupervisionResponse,
        respond: (msg, from) => new Promise(resolve => {
          const answer = receive(msg, from, resolve);
          if (answer?.then) resolve(answer);
        }) };
    `)(agent, api, createOverlayRuns, createOverlayCommands, overlayResearchCommands, snapshot, msg => { started.push(msg); return task.promise; });
    return {
      agent, api, live, calls, messages, started, snapshot, owner, state, active, resume, panelReply,
      run: (extra = {}) => runs.run({ ...start, ...extra }, sender),
      finish: () => task.resolve({ content: 'Done' }),
      update: (event, data, id = requestId) => runs.update(7, id, event, data),
      get: (from = sender) => respond({ type: 'WB_OVERLAY_GET_STATE' }, from),
      reply: (fields, from = sender) => respond({ type: 'WB_OVERLAY_RESPOND', requestId, ...fields }, from),
    };
  }

  test(build + ': research checks persisted scope and paper freshness while the detached run is reserved', async () => {
    for (const [text, selected, current, expected] of [
      ['/lit topic', true, null, /text selection/], ['/paper', true, null, /text selection/],
      ['/paper', false, 'https://example.org/other', /paper changed/],
      ['/lit topic', false, null, null], ['/paper', false, sender.url, null],
    ]) {
      const f = fixture(), lookups = [], scope = Promise.withResolvers();
      f.agent.getConversationState = () => scope.promise;
      f.api.tabs.get = async id => { lookups.push(id); return { url: current }; };
      const running = f.run({ text, mode: 'ask', research: true });
      assert.ok(f.owner()?.overlay);
      await Promise.resolve();
      assert.equal(f.started.length, 0);
      scope.resolve({ sourceGrounding: selected ? 'selection_only' : null });
      f.finish();
      const result = await running;
      assert.equal(result.ok, !expected);
      if (expected) assert.match(result.error, expected);
      assert.equal(f.started.length, expected ? 0 : 1);
      assert.deepEqual(lookups, current ? [7] : []);
      const restored = await f.get();
      assert.deepEqual(restored.researchCommands.map(c => c.value), ['/paper', '/lit']);
      assert.equal(restored.question, text);
    }
  });

  test(build + ': partial replies retain their error until a retry supersedes it', async () => {
    for (const retry of [false, true]) {
      const f = fixture(), running = f.run();
      f.update('error', { message: 'Connection lost' });
      if (retry) f.update('response_retry', {});
      f.finish();
      const result = await running;
      assert.equal(result.ok, retry);
      const turn = (await f.get()).turns.at(-1);
      assert.equal(turn.answer, 'Done');
      assert.equal(turn.error, retry ? '' : 'Connection lost');
    }
  });

  test(build + ': plan responses require the live overlay, document and pending plan', async () => {
    const f = fixture(), running = f.run();
    const data = f.live.pendingPlan = { planId: 'plan1', markdown: 'Read the page' };
    const response = { action: 'plan_response', decision: 'approve', planId: 'plan1', editedText: 'Read both', markdownMode: 'verbose' };
    f.update('plan_review', data, 'old');
    assert.deepEqual((await f.get()).prompts, []);
    f.update('plan_review', data);
    for (const patch of [{ frameId: 1 }, { id: 'other' }, { tab: { id: 8 } }, { documentLifecycle: 'cached' },
      { url: 'chrome-extension://extension/ui.html' }]) {
      const from = { ...sender, ...patch };
      assert.deepEqual((await f.get(from)).prompts, []);
      assert.equal((await f.reply(response, from)).ok, false);
    }
    for (const patch of [{ tabId: 8 }, { requestId: 'other' }, { planId: 'old' }, { decision: 'edit' },
      { action: 'update_provider' }]) assert.equal((await f.reply({ ...response, ...patch })).ok, false);
    const next = { ...sender, documentId: 'next' };
    assert.deepEqual((await f.get(next)).prompts, [{ eventType: 'plan_review', data }]);
    assert.equal((await f.reply(response)).ok, false);
    assert.deepEqual(f.calls, []);
    assert.equal((await f.reply(response, next)).matched, true);
    assert.equal((await f.reply(response, next)).ok, false);
    assert.deepEqual(f.calls, [[7, 'plan1', 'approve', 'Read both', 'verbose']]);
    assert.equal(f.messages.at(-1).msg.eventType, 'plan_resolved');
    f.finish();
    await running;
    assert.deepEqual((await f.get()).prompts, []);
  });

  test(build + ': restored permissions keep their exact options and expire on handoff or resolution', async () => {
    const f = fixture(), running = f.run();
    const data = { promptKind: 'permission', clarifyId: 'approval', permission: { host: 'example.org', grouped: true },
      options: ['once', 'deny'] };
    const response = { action: 'clarify_response', clarifyId: data.clarifyId, source: 'option', answer: 'once' };
    f.live.pendingCurrentClarification = { requestId, runId: f.live.runId, clarifyId: data.clarifyId };
    f.state().handedOffToSidePanel = true;
    f.active.delete(7);
    f.update('clarify', data);
    assert.equal((await f.reply(response)).ok, false);
    assert.deepEqual((await f.get()).prompts, []);
    await f.resume(1);
    assert.equal(f.messages.at(-1).msg.type, 'WB_OVERLAY_RESUME');
    assert.equal(f.messages.at(-1).options.frameId, 0);
    assert.deepEqual(f.messages.at(-1).msg.prompts, [{ eventType: 'clarify', data }]);
    for (const patch of [{ source: 'text' }, { source: 'auto' }, { answer: 'always' }, { clarifyId: 'wrong' }]) {
      assert.equal((await f.reply({ ...response, ...patch })).ok, false);
    }
    assert.equal((await f.reply(response)).ok, true);
    assert.deepEqual(f.calls, [[7, 'approval', 'once', 'option']]);
    f.update('clarify', data);
    f.live.pendingCurrentClarification = null;
    assert.deepEqual((await f.get()).prompts, []);
    f.finish();
    await running;
  });

  test(build + ': a pending send requires an explicit option, even for a matching typed answer', async () => {
    const f = fixture(), running = f.run();
    const data = { clarifyId: 'send', promptKind: 'clarify', pendingReconciliation: true, options: ['Keep blocked', 'Send'] };
    f.live.pendingCurrentClarification = { requestId, runId: f.live.runId, clarifyId: data.clarifyId };
    f.update('clarify', data);
    const reply = { action: 'clarify_response', clarifyId: 'send', answer: 'Send' };
    assert.equal((await f.reply({ ...reply, source: 'text' })).ok, false);
    assert.equal((await f.reply({ ...reply, source: 'option' })).ok, true);
    assert.deepEqual(f.calls, [[7, 'send', 'Send', 'manual']]);
    f.finish();
    await running;
  });

  test(build + ': automatic answers and renewed deadlines survive navigation without replaying stale cards', async () => {
    const f = fixture(), running = f.run();
    const data = { clarifyId: 'question', promptKind: 'clarify', question: 'Which?', options: ['Both'] };
    f.live.pendingCurrentClarification = { requestId, runId: f.live.runId, clarifyId: data.clarifyId };
    f.update('clarify', data);
    const reply = { action: 'clarify_response', clarifyId: data.clarifyId, source: 'text', answer: 'First' };
    assert.equal((await f.reply({ action: 'clarify_input_activity', clarifyId: data.clarifyId })).deadlineTs, 40000);
    assert.equal((await f.get()).prompts[0].data.deadlineTs, 40000);
    f.update('clarify_auto', { clarifyId: data.clarifyId });
    assert.equal((await f.reply(reply)).ok, false);
    f.live.pendingPlan = { planId: 'plan2' };
    f.update('plan_review', f.live.pendingPlan);
    f.update('plan_resolved', { planId: 'plan2', decision: 'approve', source: 'timeout' });
    assert.deepEqual((await f.get()).prompts, []);
    f.update('clarify', data);
    assert.equal((await f.reply(reply)).matched, true);
    assert.deepEqual(f.calls, [[7, 'question', 'First', 'text']]);
    f.finish();
    await running;
  });

  test(build + ': only the live overlay can choose on its own manual guard notice', async () => {
    const f = fixture(), running = f.run();
    const response = { action: 'guard_supervision_response', requestId, tabId: 7, choiceId: 'guard1', decision: 'disable' };
    f.live.guardChoiceId = 'guard1';
    f.update('guard_supervision_notice', { choiceId: 'guard1' });
    assert.equal(f.panelReply(response, sender).accepted, false);
    assert.equal((await f.reply({ ...response, choiceId: 'other' })).ok, false);
    f.owner().cancelled = true;
    assert.equal((await f.reply(response)).ok, false);
    f.owner().cancelled = false;
    f.snapshot.status = 'completed';
    assert.equal((await f.reply(response)).ok, false);
    f.snapshot.status = 'running';
    assert.equal((await f.reply(response)).disabled, true);
    assert.equal((await f.reply(response)).ok, false);
    assert.deepEqual(f.calls, [[7, { requestId, choiceId: 'guard1', decision: 'disable' }]]);
    f.finish();
    await running;
  });

  test(build + ': a file response must match the exact active picker and never enters a turn', async () => {
    const f = fixture(), running = f.run();
    const picker = { pickerId: 'pick1', selector: '#upload' };
    const payload = { action: 'upload_picker_response', pickerId: picker.pickerId, name: 'sample.txt',
      mimeType: 'text/plain', size: 4, base64: 'dGVzdA==' };
    f.update('upload_picker', picker);
    assert.equal((await f.reply(payload)).ok, false, 'a UI event cannot create an agent picker');
    if (build === 'firefox') {
      const pickers = new Map([[picker.pickerId, {}]]);
      f.agent._pendingUploadPickers = new Map([[7, pickers]]);
      f.agent.submitUploadPickerResponse = (tabId, id, file) => {
        f.calls.push([tabId, id, file]);
        return pickers.delete(id);
      };
      f.update('upload_picker', picker);
      assert.deepEqual((await f.get()).prompts, [{ eventType: 'upload_picker', data: picker }]);
      for (const patch of [{ pickerId: 'stale' }, { requestId: 'old' }, { size: 3 },
        { size: 26 * 1024 * 1024 }, { base64: 'test+???' }, { name: '../secret' }]) {
        assert.equal((await f.reply({ ...payload, ...patch })).ok, false);
      }
      assert.equal((await f.reply(payload)).matched, true);
      assert.equal((await f.reply(payload)).ok, false);
      assert.deepEqual(f.calls, [[7, picker.pickerId, { name: 'sample.txt', type: 'text/plain', size: 4, base64: 'dGVzdA==' }]]);
      assert.deepEqual((await f.get()).prompts, []);
      assert.doesNotMatch(JSON.stringify([await f.get(), f.messages]), /sample\.txt|dGVzdA/);
      pickers.set('pick2', {});
      f.update('upload_picker', { pickerId: 'pick2' });
      assert.equal((await f.reply({ action: 'upload_picker_response', pickerId: 'pick2', cancelled: true })).matched, true);
      assert.equal(f.calls.at(-1)[2].cancelled, true);
    }
    f.finish();
    await running;
  });

  test(build + ': saved workflow replay requires an explicit matching Act command and uses offered healing targets', async () => {
    const f = fixture();
    const text = '/workflow --run wf-1';
    const workflow = { workflowId: 'wf-1', text, displayQuestion: text,
      workflowUpdatedAt: 1234, workflowParameters: { name: 'private value' } };
    for (const patch of [{ text: 'Run something else' }, { displayQuestion: 'Other' }, { mode: 'auto' },
      { attachments: [{ name: 'private' }] }, { workflowId: 'wf-2' }, { workflowUpdatedAt: 0 },
      { workflowParameters: [] }, { workflowParameters: { name: 42 } }, { workflowParameters: { name: 'x'.repeat(10001) } }]) {
      assert.equal((await f.run({ ...workflow, ...patch })).ok, false);
    }
    assert.deepEqual(f.started, []);
    const running = f.run({ ...workflow, foreground: true, apiMutationsAllowed: true });
    await Promise.resolve();
    assert.equal(f.started[0].workflowId, 'wf-1');
    assert.equal(f.started[0].workflowUpdatedAt, workflow.workflowUpdatedAt);
    assert.deepEqual(f.started[0].workflowParameters, workflow.workflowParameters);
    assert.doesNotMatch(JSON.stringify(await f.get()), /private value/);
    assert.equal(f.started[0].apiMutationsAllowed, undefined);
    assert.equal(f.started[0].foreground, true);
    assert.equal(f.owner().guardChoiceMessage, undefined);
    f.agent._pendingClarifications.set(7, new Map([['healing', { settled: false }]]));
    f.update('clarify', { promptKind: 'workflowHealing', clarifyId: 'healing', options: ['deny'],
      workflowHealing: { candidates: [{ id: 'candidate_1' }] } });
    const choice = { action: 'clarify_response', clarifyId: 'healing', source: 'option' };
    assert.equal((await f.reply({ ...choice, answer: 'candidate_0' })).ok, false);
    assert.equal((await f.reply({ ...choice, answer: 'candidate_1' })).ok, true);
    assert.deepEqual(f.calls, [[7, 'healing', 'candidate_1', 'option']]);
    f.finish();
    await running;
  });
}
