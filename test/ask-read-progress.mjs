import assert from 'node:assert/strict';
import { test } from 'node:test';

const url = 'https://benchmarks.example/models/one';
const text = 'Introduction'.padEnd(12000, '.') + 'Benchmark result (93.2%)';
const tab = 73;
const enforced = { enforceTerminal: true };
globalThis.chrome = globalThis.browser = {
  storage: { local: { get: async () => ({}) } },
  runtime: { getURL: path => path },
};

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { fitResearchResult } = await import(`../src/${build}/src/network/network-tools.js`);

  function ask() {
    const agent = new Agent({});
    agent.conversationModes.set(tab, 'act');
    agent._runModeOverrides.set(tab, 'ask');
    return agent;
  }
  function observe(agent, args = {}, overrides = {}, name = 'research_url') {
    const request = { url, ...args };
    const result = fitResearchResult({ url: request.url, text }, request);
    if (name === 'fetch_url') Object.assign(result, { retrieval: 'background_fetch', status: 200 });
    return agent._checkDeliveryObservationStreak(tab, name, request, { ...result, ...overrides }, enforced);
  }

  test(`${build}: Ask warns every four counted observations and stops at 24 even with new URLs`, () => {
    const agent = ask();
    for (let i = 0; i < 32; i++) {
      const check = observe(agent, { url: url + '/' + i });
      const count = Math.max(0, i + 1 - 8);
      assert.equal(agent.deliveryObservationStreaks.get(tab) || 0, count);
      assert.equal(check.kind, count === 24 ? 'deliver' : count && count % 4 === 0 ? 'nudge' : 'none');
    }
    agent._clearPageLoopState(tab);
    observe(agent, { url: url + '/new' });
    assert.equal(agent.deliveryObservationStreaks.get(tab), 1, 'page replacement does not replenish credit');
    agent._clearRunLoopState(tab);
    assert.equal(agent.deliveryAskReads.has(tab), false);
    observe(agent);
    assert.equal(agent.deliveryObservationStreaks.has(tab), false);
  });

  for (const name of ['fetch_url', 'research_url']) {
    test(`${build}: ${name} credits new passages without erasing previous observations`, () => {
      const agent = ask();
      const read = (args, result) => observe(agent, args, result, name);
      read({}, { success: false });
      read({});
      assert.equal(agent.deliveryObservationStreaks.get(tab), 1);
      read({ url: url + '?cache=2#part' });
      read({ offset: 1 });
      read({ find: 'introduction' });
      read({ find: 'missing' });
      assert.equal(agent.deliveryObservationStreaks.get(tab), 5);
      read({ find: 'benchmark result' });
      read({ find: 'Benchmark Result' });
      assert.equal(agent.deliveryObservationStreaks.get(tab), 6);
      read({ offset: 7000 });
      assert.equal(agent.deliveryObservationStreaks.get(tab), 6);
      read({ offset: 7000 });
      assert.equal(agent.deliveryObservationStreaks.get(tab), 7);
    });
  }

  test(`${build}: unsuccessful or inconsistent reads cannot spend the research allowance`, () => {
    const agent = ask();
    const rejected = [
      { noProgress: true }, { error: 'denied' }, { status: 403 }, { status: 206 },
      { text: '' }, { nextOffset: 5 }, { offset: 1 }, { verified: false },
      { triage: { verdict: 'duplicate' } }, { triage: { verdict: 'blocked_or_paywall' } },
    ];
    for (const result of rejected) observe(agent, {}, result);
    assert.equal(agent.deliveryObservationStreaks.get(tab), rejected.length);
    assert.equal(agent.deliveryAskReads.get(tab).credits, 0);
  });

  test(`${build}: repeated calls still trigger the independent loop detector`, () => {
    const agent = ask();
    const checks = [];
    for (let i = 0; i < 24; i++) {
      const result = fitResearchResult({ url, text });
      const check = agent._checkLoop(tab, 'research_url', { url }, result);
      checks.push(check.kind);
      if (check.kind === 'stop') break;
    }
    assert.ok(checks.includes('nudge'));
    assert.equal(checks.at(-1), 'stop');
    assert.ok(checks.length < 24);
  });

  test(`${build}: parallel triage records only the window actually delivered`, async () => {
    const agent = ask();
    const page = { url, text: '"'.repeat(20000) };
    const initial = fitResearchResult(page);
    agent._currentUrl = async () => 'https://start.example/';
    agent._skipPermissionGate = true;
    agent._jevSettings = async () => ({ decisionConfig: { enabled: true } });
    agent.evaluateSystemOne = async () => ({ answers: { source_0: { choice: 'relevant', confidence: 0.99 } } });
    agent.executeTool = async (_tab, _name, args) => fitResearchResult({ ...page, url: args.url }, args);
    const calls = [url, url + '/other'].map((url, index) => ({
      id: String(index), function: { name: 'research_url', arguments: JSON.stringify({ url }) },
    }));
    const messages = [];
    await agent._executeToolBatch(tab, calls, messages, () => {}, { model: 'test' }, '',
      new Set(['research_url', 'done']), 1);
    const json = agent._unwrapUntrusted(messages.find(m => m.tool_call_id === '0').content);
    assert.ok(json.length <= 8000);
    const delivered = JSON.parse(json);
    assert.ok(delivered.nextOffset < initial.nextOffset);
    assert.equal(delivered.text.length, delivered.nextOffset);
    assert.equal(delivered.truncated, true);
    assert.deepEqual(delivered.triage, { verdict: 'relevant', confidence: 0.99 });
    const [source] = agent.deliveryAskReads.get(tab).sources.values();
    assert.deepEqual(source.ranges, [[0, delivered.nextOffset]]);
  });
}
