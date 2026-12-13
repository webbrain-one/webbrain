import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const url = 'https://github.com/example/repo/pull/716';
const user = 'Wait for review and merge this only if the reviewer gives a thumbs up.';
const plan = '[Approved plan — pinned by planner]\nCheck the current revision and review, then conditionally merge.';
const tab = 43;
const resume = '[Scheduled resume job-1]\nFirst reread the page. Check the approval again.';
const info = { tabUrl: url, tabTitle: 'Proposal' };
const noop = () => {};
let session, subject;
const api = globalThis.chrome = globalThis.browser = {
  storage: { local: { get: async () => ({}), set: async () => {} },
    session: { get: async key => ({ [key]: structuredClone(session[key]) }),
      set: async obj => { Object.assign(session, structuredClone(obj)); },
      remove: async keys => { for (const key of [keys].flat()) delete session[key]; } } },
  runtime: { getURL: path => path, getManifest: () => ({ version: 'test' }) },
  tabs: { get: async id => ({ id, url, title: info.tabTitle }) },
  scripting: { executeScript: async () => [{ frameId: 0, result: structuredClone(subject) }] },
};
const options = { scheduledRun: true, scheduledResume: true, independentRun: true };

test('resume plan policy is the same in both builds', () => {
  const source = build => readFileSync(new URL(`../src/${build}/src/agent/resume-plan.js`, import.meta.url), 'utf8');
  assert.equal(source('chrome'), source('firefox'));
});

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { resumePlanKey } = await import(`../src/${build}/src/agent/resume-plan.js`);
  const provider = { name: 'mock', config: { category: 'local' }, supportsVision: false };
  const setup = async (change = '') => {
    session = {};
    subject = { url, title: 'Proposal', originTime: 42, account: 'person', revision: 'abc' };
    let planner = 0;
    const create = messages => {
      const a = new Agent({ getActive: () => provider });
      a._persist = noop;
      a._plannerMode = () => 'try';
      a.conversationIds.set(tab, 'conversation');
      a.conversations.set(tab, messages);
      a.conversationModes.set(tab, 'act');
      a._beginCompletionInvariant(tab);
      a._runPlannerGate = async () => {
        planner++;
        return { proceed: true, planId: 'original', requestKind: 'execute', siteWorkflowUrl: url,
          approvedScratchpadText: plan, requiresStateChange: true, requiresSubmission: true,
          deliverables: ['Merge the approved revision'], progressLedgerPolicy: 'auto',
          ...(change === 'message' ? { messaging: { target_kind: 'active_conversation' } } : {}) };
      };
      return a;
    };
    const a = create([{ role: 'system', content: 'test' }]);
    const gate = (agent, msg, opts = {}) => agent._maybeRunPlannerGate(tab, agent.conversations.get(tab),
      msg, noop, 'act', null, null, info, opts);
    const approved = await gate(a, { role: 'user', content: user, webbrainUserAuthoredText: user });
    assert.equal(planner, 1);
    a._startPlanExecutionGuard(tab, 'act', approved, {});
    const guard = a._planExecutionGuards.get(tab);
    if (change === 'action') a._recordCompletionToolResult(tab, 'click', {}, { success: true, dispatched: true });
    if (change === 'uncertain') a._recordCompletionToolResult(tab, 'click', {}, { outcomeUnknown: true });
    if (change === 'workflow') guard.siteWorkflow = { job: { id: 'edit-file-and-commit' } };
    if (change === 'message') guard.messaging = { target_kind: 'active_conversation' };
    let scheduled;
    a.scheduler = { createResumeJob: async args => {
      scheduled = args;
      return { success: true, scheduled: true, jobId: 'job-1', done: true, deduped: change === 'duplicate' };
    } };
    const original = api.storage.session.set;
    if (change === 'storage failure') api.storage.session.set = async () => { throw new Error('quota'); };
    try {
      const result = await a.executeTool(tab, 'schedule_resume', { resume_instruction: 'look again', resumePlan: { requiresSubmission: false } }, noop);
      assert.equal(result.scheduled, true, JSON.stringify(result));
    } finally { api.storage.session.set = original; }
    assert.ok(scheduled.resumeTaskId);
    // Start a second worker with only session data and app-owned task history.
    const messages = structuredClone(a.conversations.get(tab));
    const restored = create(messages);
    const policy = { resumeTaskId: scheduled.resumeTaskId, resumeJobId: 'job-1', autoApprovePlanReview: true };
    const run = async (extra = {}) => {
      restored.setScheduledRunPolicy(tab, policy);
      const result = await gate(restored, { role: 'user', content: resume }, { ...options, ...extra });
      restored._startPlanExecutionGuard(tab, 'act', result, options);
      return { result, guard: restored._planExecutionGuards.get(tab), planner };
    };
    return { agent: restored, messages, policy, run };
  };

  test(`${build}: a scheduled pause reuses the original plan once, rereads the page and rebuilds all execution evidence`, async () => {
    const { agent, messages, run } = await setup();
    const saved = session[resumePlanKey(tab)];
    assert.equal(saved?.jobId, 'job-1');
    assert.equal(JSON.stringify(saved).includes(user), false);
    assert.equal(JSON.stringify(saved).includes('look again'), false);
    const { result, guard, planner } = await run();
    assert.equal(planner, 1);
    assert.equal(result.reusedPlan, true);
    assert.equal(guard.approvedPlanText, plan);
    assert.equal(guard.taskText, user);
    assert.equal(guard.requiresSubmission, true);
    assert.equal(guard.verifiedSubmissionEvidence, false);
    assert.equal(guard.successfulConsequentialToolCalls, 0);
    assert.equal(agent._scratchpadApprovedPlanRanges(messages[agent._findScratchpadIndex(messages)]).length, 1);
    let call;
    agent._executeToolBatch = async (...args) => { call = args; };
    await agent._maybeExecuteSelectionRestorationFirstRead(tab, messages.at(-1), messages, noop,
      provider, new Set(['read_page']), null, options);
    assert.equal(call?.[1][0].function.name, 'read_page');
    assert.equal(call?.[8], options);
    assert.equal(await agent._maybeJevFastTurn(tab, resume, messages, 'act', new Set(), provider, null, options), null);
    assert.equal(guard.resumeReviewed, true);
  });

  test(`${build}: drift, changed options, untrusted scratchpads and past actions always keep normal planning`, async () => {
    for (const change of ['action', 'uncertain', 'duplicate', 'storage failure', 'workflow', 'message',
      'job', 'origin', 'conversation', 'task', 'user', 'plan', 'contract', 'ownership', 'url', 'title', 'revision', 'account',
      'no page', 'secret', 'strict', 'attachment']) {
      const { agent, messages, policy, run } = await setup(change);
      if (change === 'job') policy.resumeJobId = 'job-2';
      if (change === 'origin') subject.originTime++;
      if (change === 'conversation') agent.conversationIds.set(tab, 'different');
      if (change === 'task') policy.resumeTaskId = 'another-task';
      if (change === 'user') messages.push({ role: 'user', content: user, webbrainUserAuthoredText: user });
      if (change === 'plan') agent._scratchpadWrite(tab, { text: plan + ' changed', replace: true }, plan + ' changed');
      if (change === 'contract') session[resumePlanKey(tab)].contract = '{"requiresSubmission":false}';
      if (change === 'ownership') agent._scratchpadWrite(tab, { text: plan, replace: true });
      if (change === 'url') subject.url += '/files';
      if (change === 'title') subject.title = 'Another PR';
      if (change === 'revision') subject.revision = 'def';
      if (change === 'account') subject.account = 'other';
      if (change === 'no page') subject = null;
      if (change === 'secret') agent.strictSecretMode = true;
      if (change === 'strict') agent._plannerMode = () => 'strict';
      const outcome = await run(change === 'attachment' ? { traceAttachments: [{}] } : {});
      assert.equal(outcome.planner, 2, change);
      assert.ok(!outcome.result.reusedPlan, change);
    }
  });
}
