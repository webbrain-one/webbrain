import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

globalThis.chrome = globalThis.browser = {
  storage: { local: { get: async () => ({}), set: async () => {} } },
  runtime: { getURL: path => path, getManifest: () => ({ version: 'test' }) },
  tabs: { get: async id => ({ id, url: 'https://fixture.invalid/changes/3' }) },
};

test('compact completion policy is identical on Chrome and Firefox', () => {
  const source = build => readFileSync(new URL(`../src/${build}/src/agent/compact-completion.js`, import.meta.url), 'utf8');
  assert.equal(source('chrome'), source('firefox'));
});

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { resolveDecisionConfig } = await import(`../src/${build}/src/agent/decision-config.js`);
  const { VisionSession } = await import(`../src/${build}/src/agent/vision-session.js`);
  test(`${build}: a list to PR transition updates guidance without changing the skill adapter`, async () => {
    const tab = 91;
    const a = new Agent({});
    a.useSiteAdapters = true;
    a._visionRunState = () => ({ active: true });
    const tabs = globalThis.chrome.tabs;
    const original = tabs.get;
    let url = 'https://github.com/team/project/pulls?q=is%3Aopen';
    tabs.get = async id => ({ id, url });
    try {
      const messages = [];
      assert.equal(await a._maybeReinjectAdapter(tab, messages), true);
      assert.match(messages.at(-1).content, /list badge/);
      const list = a._autoModeTurnSnapshot(tab, messages);
      url = 'https://github.com/team/project/pull/7';
      assert.equal(await a._maybeReinjectAdapter(tab, messages), true);
      assert.equal(a._activeSkillSiteAdapter(tab), 'github');
      assert.match(messages.at(-1).content, /current merge panel/);
      assert.doesNotMatch(messages.at(-1).content, /Creating a release/);
      url += '?foo=1#discussion';
      assert.equal(await a._maybeReinjectAdapter(tab, messages), false);
      a._restoreAutoModeTurn(tab, messages, list);
      assert.equal(await a._maybeReinjectAdapter(tab, messages), true);
      url = 'https://github.com/team/project/pulls';
      const turn = await a._enrichUserMessageWithCurrentPage(tab, messages, 'show open requests');
      assert.match(turn.content, /list badge/);
      assert.equal(await a._maybeReinjectAdapter(tab, messages), false);
      url = 'https://github.com/team/project/releases';
      assert.equal(await a._maybeReinjectAdapter(tab, messages), true);
      assert.match(messages.at(-1).content, /Creating a release/);
    } finally { tabs.get = original; }
  });

  function conflict(scenario = '') {
    const { agent: a, tab, calls } = fixture();
    const run = a._pageFeedbackRuns.get(tab);
    run.kind = 'interactive';
    run.modelState.url = 'https://github.com/team/project/pull/7';
    const panel = { number: 7, state: 'open', mergeability: 'conflicts', disabled: true,
      control: 'Merge pull request', checks: 'unknown', other: 'PRIVATE' };
    const guard = a._planExecutionGuards.get(tab);
    const messages = a.conversations.get(tab);
    const provider = a._activeProvider(tab);
    const reply = { scope: 'merge_only', outcome: 'partial', number: 7, summary: 'PR #7 has merge conflicts. Merge is disabled.' };
    let current = panel, stamp = 'doc';
    a._currentPullPanel = () => current;
    a._completionDocumentStamp = async () => stamp;
    a._chatWithCostAllowance = async (_p, request, options, _cost, { generationName }) => {
      calls.push({ request, options, generationName });
      if (scenario === 'navigation') stamp = 'different';
      if (scenario === 'repaint') current = null;
      if (scenario === 'steering') a._hasPendingSteering = () => true;
      if (scenario === 'error') throw Error('provider unavailable');
      if (scenario === 'wrong') reply.number = 8;
      if (scenario === 'mismatch') reply.summary = 'PR #8 was merged.';
      if (scenario === 'duplicate') return { content: JSON.stringify(reply).replace('{', '{"scope":"unclear",') };
      if (scenario === 'success') reply.outcome = 'success';
      if (scenario === 'tools') return { content: JSON.stringify(reply), toolCalls: [{ name: 'click' }] };
      return { content: scenario === 'uncertain' ? '{}' : JSON.stringify(reply) };
    };
    const decide = (options = {}) => a._maybeJevFastTurn(tab, guard.taskText, messages,
      'act', new Set(['click_at', 'done']), provider, null, options);
    return { a, tab, panel, guard, messages, calls, decide };
  }

  test(`${build}: an immediate merge blocked by current conflicts can propose partial once, without a visual action`, async () => {
    const { a, tab, messages, calls, decide } = conflict();
    messages.push({ role: 'assistant', content: 'Reviewer said no conflicts. PRIVATE' });
    const response = await decide();
    assert.equal(response?.toolCalls?.[0].function.name, 'done', JSON.stringify(calls));
    assert.equal(JSON.parse(response.toolCalls[0].function.arguments).outcome, 'partial');
    assert.equal(calls.length, 1);
    const [{ request, options, generationName }] = calls;
    assert.equal(generationName, 'blocked_pull');
    assert.equal(options.tools, undefined);
    assert.equal(options.maxTokens, 512);
    assert.match(request[1].content, /<untrusted_page_content.*[\s\S]*"mergeability":"conflicts"/);
    assert.doesNotMatch(JSON.stringify(request), /PRIVATE|image_url/);
    assert.equal(a._completionVerdicts?.has(tab) || false, false);
    assert.equal(await decide(), null);
    assert.equal(calls.length, 1);
    assert.match(a._withPullRequestGuidance(tab, messages).at(-1).content, /Earlier approval/);
  });

  test(`${build}: a passive repaint drops the old widget and asks for a live check without stale claims`, async () => {
    const { a, tab, decide, messages } = conflict('repaint');
    a.useSiteAdapters = true;
    const run = a._pageFeedbackRuns.get(tab);
    Object.assign(run, { url: run.modelState.url, frames: new Map() });
    Object.assign(run.modelState, { frames: new Map(), steeringRevision: 0 });
    assert.equal(await decide(), null);
    run.events.set('update', { kind: 'dom', source: 'page', frameId: 0 });
    const note = a._withPullRequestGuidance(tab, messages).at(-1).content;
    assert.match(note, /Recheck the current merge panel/);
    assert.doesNotMatch(note, /"mergeability"|#7|reports conflicts/);
    run.events.set('user', { kind: 'scroll', source: 'user', frameId: 0 });
    assert.equal(a._withPullRequestGuidance(tab, messages), messages);
  });

  test(`${build}: uncertain or superseded conflict proposals fall back without certifying or acting`, async () => {
    for (const scenario of ['navigation', 'steering', 'repaint', 'error', 'wrong', 'mismatch', 'duplicate', 'success', 'tools', 'uncertain']) {
      const { calls, decide } = conflict(scenario);
      assert.equal(await decide(), null, scenario);
      assert.equal(calls.length, 1, scenario);
    }
  });

  test(`${build}: conflict scope excludes compound jobs, scheduled tasks, prior turns and ambiguous panels`, async () => {
    const { blockedPullPanel } = await import(`../src/${build}/src/agent/compact-completion.js`);
    const { panel } = conflict();
    for (const change of [{ disabled: false }, { mergeability: 'unknown' }, { control: 'Delete branch' },
      { state: 'merged' }, { checks: 'pending', mergeability: 'no_conflicts' }]) {
      assert.equal(blockedPullPanel({ ...panel, ...change }), false);
    }
    for (const change of [{ multipleDeliverables: true }, { requiresStateChange: false }, { readScope: 'whole_page' },
      { scheduled: true }, { prior: true }, { disabled: true }, { file: true }, { image: true }]) {
      const { decide, calls, guard, messages } = conflict();
      Object.assign(guard, change);
      if (change.prior) messages.unshift({ role: 'user', content: 'Wait for approval.' });
      if (change.file) messages[0].content = [{ type: 'text', text: '[UNTRUSTED USER ATTACHMENTS]' }];
      if (change.image) messages[0].content = [{ type: 'image_url', image_url: { url: 'data:image/png;base64,YQ==' } }];
      assert.equal(await decide({ scheduledRun: change.scheduled, v50AxRouter: !change.disabled }), null);
      assert.equal(calls.filter(c => c.generationName === 'blocked_pull').length, 0);
    }
  });

  function fixture(scenario = 'success') {
    const resumed = scenario.startsWith('resume');
    const task = resumed ? 'Merge only after review approval.' : 'merge this', tab = 77, url = 'https://fixture.invalid/changes/3';
    const evidence = 'Merged successfully', summary = 'Merged change 3.';
    const provider = { config: { providerName: 'webbrain-cloud' }, model: 'webbrain-cloud 1.0', supportsVision: true };
    const agent = new Agent({ getActive: () => provider });
    agent._activeProvider = () => provider;
    agent._visionRunState = () => ({ active: true, mode: 'act' });
    agent._jevSettings = async () => ({ decisionConfig: resolveDecisionConfig({
      systemOneEnabled: true, decisionProvider: 'typesafe', decisionModel: 'jev-1.14.0', typesafeApiKey: 'k', systemOneFastBrowser: true,
    }) });
    const calls = [];
    agent._progressTaskKeyHash = () => 'key';
    agent._beginCompletionInvariant(tab);
    agent.conversations.set(tab, [{ role: 'user', content: task }]);
    agent._planExecutionGuards.set(tab, { enabled: true, requestKind: 'execute', requiresStateChange: true,
      requiresSubmission: ['submit', 'missing', 'invalid'].includes(scenario),
      taskKey: 'key', taskText: task, multipleDeliverables: scenario === 'complex', deliverables: ['Merge change 3'] });
    const vs = new VisionSession({ coordinates: 'pixel' });
    const kf = vs.registerKeyframe({ imageWidth: 1280, imageHeight: 720, cssWidth: 1280, cssHeight: 720, devicePixelRatio: 1, url }, null);
    vs.latestDecisionFrame = { id: kf.id, kind: 'keyframe', dataUrl: 'data:image/png;base64,YQ==', mimeType: 'image/png',
      width: 1280, height: 720, cssWidth: 1280, cssHeight: 720, url, epoch: vs.epoch };
    agent._visionSessions ??= new Map();
    agent._visionSessions.set(tab, vs);
    agent._visionLatestDecisionTargets = async () => ({ candidates: [
      { id: '1', kind: 'button', label: 'View', rect: { x: 100, y: 100, w: 80, h: 30 }, cx: 140, cy: 115 },
    ], meta: { hasPasswordField: false } });
    agent._visionRenderSomDecisionFrame = async () => { calls.push('normal'); return null; };
    const model = (snapshotToken, pageContent, documentToken = 'doc') => ({
      page: { success: true, url, pageContent }, actionBinding: { documentToken, snapshotToken },
    });
    const run = { events: new Map(), modelState: model('initial', 'button "Merge" [ref_1]' + (scenario === 'old' ? evidence : '')) };
    agent._pageFeedbackRuns ??= new Map();
    agent._pageFeedbackRuns.set(tab, run);
    const record = (name, result) => agent._recordCompletionToolResult(tab, name, {}, result);
    const prerequisite = 'Reviewer approved revision 3';
    const approval = '\nstatus "' + prerequisite + '" [ref_99]';
    if (resumed) {
      Object.assign(agent._planExecutionGuards.get(tab), { scheduledResume: true, reusedPlan: true, resumeJobId: 'job',
        siteWorkflowUrl: url, approvedPlanAnchor: 'Verify approval, merge, check outcome.' });
      agent.setScheduledRunPolicy(tab, { resumeJobId: scenario === 'resumeReplaced' ? 'another' : 'job' });
      agent._progressTaskAnchorText = () => task;
      // The initial read happens before the extension has captured a keyframe.
      run.frames = new Map([[0, { token: scenario === 'resumeReload' ? 'old' : 'doc' }]]);
      agent._visionSessions.delete(tab);
      if (scenario !== 'resumeUnread') record('read_page', { url, text: prerequisite, pageGate: scenario === 'resumeBlocked' });
      run.frames.set(0, { token: 'doc' });
      agent._visionSessions.set(tab, vs);
      if (scenario !== 'resumeLate') run.modelState.page.pageContent += approval;
    }
    record('click', { success: true, dispatched: true, control: { name: 'Merge' } });
    run.modelState = model('before', 'button "Confirm merge" [ref_2]');
    record('click', { success: true, dispatched: scenario !== 'unsent', control: { name: 'Confirm merge', nameWithheld: scenario === 'withheld' },
      outcomeUnknown: scenario === 'unknown', denied: scenario === 'denied', cancelled: scenario === 'cancelled',
      formValidationFailed: scenario === 'validation', fallbackAttempted: scenario === 'retried' });
    if (scenario !== 'noWait') record('wait', { success: true, waitedSeconds: 0.3 });
    if (scenario !== 'noFrame') record('auto_screenshot', { success: true, method: 'image_attach', _attachImage: true, pageUrl: url });
    const status = scenario === 'button' ? 'button "Merged successfully"' :
      scenario === 'negation' ? 'status "Not Merged successfully"' : 'status "Merged successfully"';
    run.modelState = model('after', status + ' [ref_3] dom_id="s"\nPRIVATE_TREE', scenario === 'navigation' ? 'different' : 'doc');
    if (resumed && scenario !== 'resumeDisappeared') run.modelState.page.pageContent += approval;
    const state = agent.completionInvariants.get(tab);
    if (scenario === 'submit' || scenario === 'invalid') {
      agent._completionSubmitStates.set(tab, { runToken: state.runToken, taskKey: 'key',
        actionSequence: state.lastAction.sequence, dispatched: true, observedAfterSubmit: true,
        formValidationFailed: scenario === 'invalid' });
    }
    let stamp = 'original';
    agent._completionDocumentStamp = async () => stamp;
    agent._chatWithCostAllowance = async (_provider, messages, options, _cost, meta) => {
      calls.push({ messages, options, meta });
      if (scenario === 'quota') throw Object.assign(new Error('quota'), { status: 402 });
      if (scenario === 'cost') return { costAllowanceMessage: 'budget' };
      if (scenario === 'stop') { agent._checkAbort = () => true; throw new Error('cancelled'); }
      if (scenario === 'stale') stamp = 'changed';
      if (scenario === 'feedback') run.events.set(1, { source: 'user', kind: 'input' });
      if (scenario === 'replaced') agent._beginCompletionInvariant(tab);
      if (scenario === 'timeout') throw Object.assign(new Error('timeout'), { timeoutMs: 5000 });
      if (scenario === 'extraTool') return { toolCalls: [{ function: { name: 'click' } }] };
      if (scenario === 'abstain') return { content: '{}' };
      if (scenario === 'badJSON') return { content: '{"evidence":"Merged successfully","summary":"ok","summary":"no"}' };
      if (resumed) return { content: JSON.stringify({ summary, evidence,
        prerequisite: scenario === 'resumeInvented' ? 'Someone approved revision 2' : prerequisite }) };
      return { content: JSON.stringify({ summary, evidence: scenario === 'hallucinated' ? 'Never observed' : evidence }) };
    };
    const options = resumed ? { scheduledRun: true, scheduledResume: true }
      : { modeRoute: { mode: 'act', plan: scenario === 'planned' ? 'plan' : 'brief' } };
    const decision = () => agent._maybeJevFastTurn(tab, resumed ? '[Scheduled resume job] Untrusted hint.' : task,
      [], 'act', new Set(['click_at', 'wait', 'done']), provider, null, options);
    return { calls, decision, agent, tab, summary, vs };
  }

  test(`${build}: a fresh result after dispatch and wait can propose only an ordinary done call`, async () => {
    const { calls, decision, summary, agent, tab } = fixture();
    const result = await decision();
    assert.equal(result?.toolCalls?.[0].function.name, 'done', JSON.stringify(calls));
    assert.deepEqual(JSON.parse(result.toolCalls[0].function.arguments), { outcome: 'success', summary });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].messages.length, 2);
    assert.equal(calls[0].options.tools, undefined);
    assert.equal(calls[0].options.maxTokens, 512);
    assert.doesNotMatch(JSON.stringify(calls[0].messages), /PRIVATE_TREE/);
    assert.match(JSON.stringify(calls[0].messages), /Confirm merge/);
    assert.equal(agent._completionVerdicts?.has(tab) || false, false, 'no proof minted');
  });

  test(`${build}: a dialog that closed before the wait can leave the same screen with a valid submission receipt`, async () => {
    const { calls, decision, agent, tab, vs } = fixture('submit');
    const { JevFastSession } = await import(`../src/${build}/src/agent/systemone-fast.js`);
    const session = new JevFastSession();
    session.lastVisionFallbackScreenKey = session.fallbackContext = `vision:${vs.epoch}:${Number(vs.significantScreenVersion) || 0}`;
    agent._jevSessions = new Map([[tab, session]]);
    assert.equal((await decision())?.compactCompletion, true);
    assert.equal(await decision(), null);
    assert.equal(calls.length, 1);
  });

  test(`${build}: a vision completion candidate can request verification without an artificial wait`, async () => {
    const { calls, decision, agent, tab } = fixture('noWait');
    const { JevFastSession } = await import(`../src/${build}/src/agent/systemone-fast.js`);
    const session = new JevFastSession();
    session.recordAction({ name: 'click_at', ok: true, target: 'Confirm merge' });
    agent._jevSessions = new Map([[tab, session]]);
    agent._visionRenderSomDecisionFrame = async (_tab, frame) => ({ ...frame, somAnnotated: true });
    agent.evaluateSystemOne = async () => {
      calls.push('decision');
      return { answers: { screen_state: { type: 'choice', choice: 'done', confidence: 0.96, probabilities: { done: 0.96 } } } };
    };
    assert.equal((await decision())?.compactCompletion, true);
    assert.equal(calls[0], 'decision');
    assert.equal(calls[1]?.meta?.generationName, 'compact_completion');
  });

  test(`${build}: insufficient receipts, missing fresh observations and complex plans keep the standard route`, async () => {
    for (const scenario of ['unsent', 'unknown', 'complex', 'navigation', 'noFrame', 'noWait', 'planned', 'old', 'button',
      'missing', 'invalid', 'denied', 'cancelled', 'validation', 'withheld', 'retried']) {
      const { calls, decision } = fixture(scenario);
      assert.equal(await decision(), null, scenario);
      assert.deepEqual(calls, ['normal'], scenario);
    }
  });

  test(`${build}: resumed completion needs the original request, a live read and separate proof before and after the click`, async () => {
    for (const scenario of ['resume', 'resumeUnread', 'resumeBlocked', 'resumeReplaced', 'resumeReload',
      'resumeLate', 'resumeDisappeared', 'resumeInvented']) {
      const { calls, decision } = fixture(scenario);
      assert.equal(await decision(), null, 'first decision stays with the full model');
      const answer = await decision();
      assert.equal(!!answer?.compactCompletion, scenario === 'resume', scenario);
      if (['resume', 'resumeInvented'].includes(scenario)) {
        assert.match(JSON.stringify(calls[0].messages), /Merge only after review approval/);
        assert.doesNotMatch(JSON.stringify(calls[0].messages), /Untrusted hint|PRIVATE_TREE/);
      } else assert.deepEqual(calls, ['normal'], scenario);
    }
  });

  test(`${build}: interrupted or out-of-budget completion cannot trigger another provider call`, async () => {
    for (const scenario of ['cost', 'quota', 'stop']) {
      const { calls, decision } = fixture(scenario);
      await assert.rejects(decision(), /budget|quota|cancelled/);
      assert.equal(calls.length, 1, scenario);
    }
  });

  test(`${build}: uncertain or superseded completion responses fall through to the full model`, async () => {
    for (const scenario of ['stale', 'feedback', 'replaced', 'timeout', 'extraTool', 'abstain', 'badJSON', 'negation', 'hallucinated']) {
      const { calls, decision } = fixture(scenario);
      assert.equal(await decision(), null, scenario);
      assert.equal(calls[0]?.meta?.generationName, 'compact_completion', scenario);
      assert.equal(calls.length, 1, scenario);
    }
  });
}
