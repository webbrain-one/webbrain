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
