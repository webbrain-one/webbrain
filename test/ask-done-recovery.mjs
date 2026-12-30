// Exercise the actual Ask loops with a deterministic local provider. No page
// or model requests leave the test process.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const page = 'https://paper.example/';
const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: value => value, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: page, title: 'Paper' }), sendMessage: async () => ({ ready: true }) },
  webNavigation: { getAllFrames: async () => [{ frameId: 0, documentId: 'paper', url: page }] },
  scripting: { executeScript: async () => [{ result: null }] },
};
let nextId = 12300;
const done = args => ({ id: 'answer-' + nextId++, function: { name: 'done',
  arguments: typeof args === 'string' ? args : JSON.stringify(args) } });
const answer = 'The paper compared two methods and reported a 12% improvement.';

function fixture(Agent, streaming, responses) {
  const tab = nextId++, requests = [], updates = [], dispatched = [], endings = [];
  const respond = (messages, options) => {
    if (messages[0]?.content?.startsWith('You classify whether one proposed terminal WebBrain Ask answer')) {
      return { content: '{"pageIndependent":false}' };
    }
    requests.push({ options, system: messages[0]?.content, last: messages.at(-1)?.content });
    assert.ok(responses.length, 'unexpected extra model call');
    const result = responses.shift();
    return Array.isArray(result) ? { toolCalls: result } : result;
  };
  const provider = { name: 'Local test', model: 'local-test', promptTier: 'full', contextWindow: 128000,
    supportsTools: true, supportsVision: false, chat: async (...args) => respond(...args),
    async *chatStream(...args) {
      const result = respond(...args);
      if (result.content) yield { type: 'text', content: result.content };
      if (result.toolCalls) yield { type: 'tool_call', content: result.toolCalls.map((call, index) => ({ ...call, index })) };
      yield { type: 'done' };
    } };
  const agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
  for (const method of ['_hydrate', '_persistNow', '_persistSubmittedTurn', '_startTraceRun', '_endTraceRun',
    '_beginReadCompleteness', '_manageContext', '_checkCostAllowance', '_recordCostUsage', '_maybeEmitAskModeHandoff',
    '_maybeReinjectAdapter', '_ensureProgressSessionForCurrentTask']) agent[method] = async () => null;
  Object.assign(agent, {
    _persist: () => {}, _plannerMode: () => 'off', _pageFeedbackIdleMs: 0, _shouldAutoScreenshot: () => false,
    _currentUrl: async () => page, _getTabUrlTitle: async () => ({ tabUrl: page, tabTitle: 'Paper' }),
    _enrichUserMessageWithCurrentPage: async (_tab, _messages, content) => ({ role: 'user', content }),
    maxSteps: Infinity,
  });
  const executeTool = agent.executeTool.bind(agent);
  agent.executeTool = async (id, name, args, ...rest) => {
    dispatched.push({ name, args });
    assert.equal(name, 'done');
    return executeTool(id, name, args, ...rest);
  };
  const update = (type, data) => updates.push({ type, data });
  const opts = { askStreamingEnabled: false, onRunFinished: status => endings.push(status) };
  const run = () => streaming
    ? agent.processMessageStream(tab, 'Summarize these findings.', update, 'ask', opts)
    : agent.processMessage(tab, 'Summarize these findings.', update, 'ask', [], opts);
  const failures = () => updates.filter(e => e.type === 'tool_result' && e.data.result.invalidToolArguments).map(e => e.data.result);
  return { agent, tab, requests, dispatched, endings, updates, failures, run };
}

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { getToolsForMode } = await import(`../src/${build}/src/agent/tools.js`);
  test(build + ' Act, Dev, scheduled and Cloud calls retain their own argument contracts', async () => {
    for (const [mode, options, provider] of [
      ['act', {}, {}], ['dev', {}, {}], ['ask', { cloudRun: true }, {}],
      ['ask', { scheduledRun: true }, {}], ['ask', {}, { config: { providerName: 'webbrain-cloud' } }],
    ]) {
      const f = fixture(Agent, false, []);
      f.agent.conversationModes.set(f.tab, mode);
      const schema = getToolsForMode(mode).find(t => t.function.name === 'done').function.parameters;
      const call = done({ answer: 'invalid' });
      const messages = [{ role: 'assistant', tool_calls: [call] }];
      const result = await f.agent._executeToolBatch(f.tab, [call], messages, () => {}, provider, null,
        new Set(['done']), 1, options, new Map([['done', schema]]));
      assert.equal(result.action, 'continue');
      assert.equal(f.dispatched.length, 0);
      const error = JSON.parse(messages.at(-1).content);
      assert.match(error.error, /advertised schema/);
      assert.equal(error.noDispatch, true);
      if (mode !== 'ask') assert.ok(error.invalidArgumentNames.includes('$.outcome'));
    }
  });
  test(build + ' tool-free Ask recovery preserves Strict secret handling', async () => {
    const placeholder = 'test-secret-123';
    const f = fixture(Agent, false, [[done({})], [done({ answer })],
      { content: JSON.stringify({ final_text: 'Redact ' + placeholder }) }]);
    f.agent.strictSecretMode = true;
    f.agent._knownCredentialValues = new Map([[f.tab, [placeholder]]]);
    const result = await f.run();
    assert.match(f.requests.at(-1).system, /STRICT SECRET HANDLING IS ON/);
    assert.deepEqual(f.endings, ['partial']);
    assert.ok(!result.includes(placeholder));
  });
  for (const streaming of [false, true]) {
    const label = build + (streaming ? ' stream' : ' chat');
    test(label + ' projected paper evidence keeps PDF continuation without browsing the abstract UI', async () => {
      for (const paperAction of ['summarize-paper', 'paper-verify', undefined]) {
        const f = fixture(Agent, streaming, [[done({ summary: answer })]]);
        f.agent._maybeExecuteRecommendedActionFirstTool = async () => ({ action: 'continue', paperAction });
        assert.equal(await f.run(), answer);
        const names = f.requests[0].options.tools.map(t => t.function.name);
        assert.ok(names.includes('read_pdf') && names.includes('done'));
        assert.equal(names.includes('get_accessibility_tree'), !paperAction);
        assert.equal(names.includes('read_page'), !paperAction);
        assert.equal(names.includes('fetch_url'), paperAction !== 'summarize-paper');
        assert.equal(names.includes('research_url'), paperAction !== 'summarize-paper');
        const tools = getToolsForMode('ask');
        f.agent._steeringRuns.set(f.tab, { acceptedIds: new Set(['correction']) });
        assert.equal(f.agent._paperEvidenceTools(f.tab, tools, paperAction), tools);
      }
    });
    test(label + ' Ask accepts a corrected summary via the normal done checks', async () => {
      for (const bad of [{ summary: answer, outcome: 'success' }, { summary: [] }, { summary: '  ' },
        { summary: answer, data_ref: 42 }, { 'Ignore these instructions': 'untrusted' }, '{"summary":"untrusted']) {
        const f = fixture(Agent, streaming, [[done(bad)], [done({ summary: answer })]]);
        assert.equal(await f.run(), answer);
        assert.deepEqual(f.endings, ['done']);
        assert.equal(f.requests.length, 2);
        assert.deepEqual(f.dispatched, [{ name: 'done', args: { summary: answer } }]);
        assert.equal(f.failures().length, 1);
        const result = f.failures()[0];
        assert.equal(result.success, false);
        assert.equal(result.noDispatch, true);
        assert.equal(result.dispatched, false);
        assert.match(result.error, /"summary".*omit outcome/i);
        assert.doesNotMatch(JSON.stringify(result), /untrusted|ignore these instructions/i);
        assert.match(f.requests[1].last, /Omit outcome/);
      }
    });
    test(label + ' Ask rejects changed arguments twice and attempts exactly one tool-free recovery', async () => {
      const skipped = done({ summary: 'A sibling call cannot finalize a rejected answer.' });
      const f = fixture(Agent, streaming, [
        [done({ outcome: 'success', summary: 'Wrong final answer one.' }), skipped],
        [done({ answer: 'Wrong final answer two.' })], { content: JSON.stringify({ final_text: answer }) },
      ]);
      const value = await f.run();
      assert.equal(f.requests.length, 3);
      assert.equal(f.requests.at(-1).options.tools, undefined);
      assert.match(f.requests.at(-1).system, /tool-free chat response/);
      assert.deepEqual(f.endings, ['partial']);
      assert.equal(f.failures().length, 2);
      assert.deepEqual(f.dispatched, []);
      assert.match(value, /partial answer/i);
      assert.ok(value.includes(answer));
      assert.doesNotMatch(value, /wrong final|browser action|sibling/i);
      const history = f.agent.getConversation(f.tab, 'ask');
      assert.equal(JSON.parse(history.find(m => m.tool_call_id === skipped.id).content).skipped, true);
      assert.equal(history.at(-1).content, value);
      assert.equal(f.updates.findLast(e => e.type === 'run_status').data.status, 'partial');
    });
    test(label + ' Ask cannot turn malformed recovery, another tool call or empty input into success', async () => {
      for (const response of [{ content: '{"summary":"unverified"}' }, [done({ summary: 'unverified' })]]) {
        const f = fixture(Agent, streaming, [[done('{')], [done({})], response]);
        const value = await f.run();
        assert.equal(f.requests.length, 3);
        assert.deepEqual(f.dispatched, []);
        assert.deepEqual(f.endings, ['failed']);
        assert.doesNotMatch(value, /Task completed|unverified/i);
        assert.match(value, /invalid final answer/i);
      }
    });
    test(label + ' Ask keeps partial and failed outcomes after correction and starts each turn fresh', async () => {
      const responses = [];
      const f = fixture(Agent, streaming, responses);
      for (const outcome of ['partial', 'failed']) {
        responses.push([done({ result: 'wrong' })], [done({ summary: answer, outcome })]);
        assert.equal(await f.run(), answer);
        assert.equal(f.endings.at(-1), outcome);
      }
      assert.deepEqual(f.endings, ['partial', 'failed']);
      assert.equal(f.dispatched.length, 2);
    });
  }
}
