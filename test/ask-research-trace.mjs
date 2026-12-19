import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withFixedChoiceAnswers } from './semantic-decision-stub.mjs';

// Synthetic replay of the 52.0.0 Ask comparison. The original batches of
// 2 + 4 + 4 stopped just before BenchLM. All pages and scores here are fixtures.
const page = 'https://models.example/model-a';
const readme = 'https://models.example/model-b/README.md';
const aa = 'https://analysis.example/model-b';
const benchmarkList = 'https://benchmarks.example/model-b';
const benchLM = 'https://benchlm.example/model-b';
const task = 'Compare the benchmark scores on this model card with Model B.';
const summary = 'On DeepSWE 1.1, Model A scored 70% and Model B scored 63%.';
const aaScores = ['Terminal-Bench 4.1 (22.2%)', 'HLE-Diamond (15.3%)', 'MMMU-Pro (77%)'];
const listScore = 'DeepSWE 1.1Pass@1 (%)63%';
const pages = {
  [aa]: ('Analysis'.padEnd(9100, 'a') + '\n' + aaScores.join('') + '\nModel B used high effort.').padEnd(12100, 'a'),
  [benchmarkList]: ('Results'.padEnd(21200, 'b') + '\n' + listScore + '\nHarness version 3.').padEnd(41585, 'b'),
  [benchLM]: 'BenchLM results',
};
const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: path => path, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: page, title: 'Model A' }), sendMessage: async () => ({ ready: true }) },
};
const call = (id, name, args) => ({ id, function: { name, arguments: JSON.stringify(args) } });
const render = (id, url, args) => call(id, 'research_url', { url, ...args });
const fetchCall = (id, url, args) => call(id, 'fetch_url', { url, ...args });

function makeAgent(Agent, next) {
  const chat = withFixedChoiceAnswers(next);
  const provider = {
    name: 'Ask research test', model: 'test', promptTier: 'full', contextWindow: 128000,
    supportsTools: true, supportsVision: false, chat,
    async *chatStream(messages, options) {
      const { toolCalls } = await chat(messages, options);
      yield { type: 'tool_call', content: toolCalls.map((item, index) => ({ ...item, index })) };
      yield { type: 'done' };
    },
  };
  const agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
  for (const name of ['_hydrate', '_persistSubmittedTurn', '_endTraceRun', '_maybeReinjectAdapter', '_maybeEmitAskModeHandoff',
    '_startTraceRun', '_beginReadCompleteness', '_checkCostAllowance', '_recordCostUsage']) agent[name] = async () => null;
  agent._persist = () => {};
  agent._persistNow = async () => ({ ok: true });
  agent._currentUrl = async () => page;
  agent._getTabUrlTitle = async () => ({ tabUrl: page, tabTitle: 'Model A' });
  agent._enrichUserMessageWithCurrentPage = async (_tab, _messages, content) => ({ role: 'user', content });
  agent._pageFeedbackIdleMs = 0;
  agent._skipPermissionGate = true;
  agent._ensureGateSetting = async () => true;
  agent.enforceActionGuards = false;
  return agent;
}

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { applyReadPageWindow } = await import(`../src/${build}/src/agent/read-page-window.js`);
  const { fitResearchResult } = await import(`../src/${build}/src/network/network-tools.js`);

  for (const streaming of [false, true]) test(`${build} ${streaming ? 'stream' : 'chat'}: Ask can finish a multi-source benchmark comparison`, async t => {
    t.mock.method(globalThis, 'fetch', async url => ({
      url, status: 200, headers: new Headers({ 'content-type': 'text/plain' }),
      text: async () => url === readme ? 'README'.padEnd(10000, 'x') + ' Model B evaluation '.padEnd(55076, 'x') : 'Model B',
    }));
    const turns = [], warnings = [];
    const agent = makeAgent(Agent, async (messages, { tools }) => {
      turns.push({ messages: messages.slice(), tools });
      switch (turns.length) {
        case 1: return { toolCalls: [call('tables', 'extract_data', { type: 'tables' }), call('first', 'read_page', { offset: 0, limit: 6000 })] };
        case 2: return { toolCalls: [
          call('more', 'read_page', { offset: 6000, limit: 6000, includeChrome: false }),
          fetchCall('models', 'https://models.example/api?search=B'), fetchCall('variant', 'https://models.example/api?search=B-1'),
          render('search', 'https://search.example/results'),
        ] };
        case 3: return { toolCalls: [fetchCall('readme', readme), render('aa', aa), render('list', benchmarkList), render('benchlm', benchLM)] };
        case 4: return { toolCalls: [
          fetchCall('readme-more', readme, { offset: result(4, 'readme').nextOffset }),
          render('aa-more', aa, { offset: result(4, 'aa').nextOffset }),
          render('list-find', benchmarkList, { find: 'Harness version' }),
        ] };
        case 5: return { toolCalls: [call('answer', 'done', { summary })] };
        default: throw new Error('Unexpected extra turn');
      }
    });
    function result(turn, id) {
      const content = turns[turn - 1].messages.find(m => m.role === 'tool' && m.tool_call_id === id)?.content;
      assert.ok(agent._hasUntrustedWrapper(content), `Missing wrapped result for ${id}`);
      const json = agent._unwrapUntrusted(content);
      assert.ok(json.length <= 8000);
      return JSON.parse(json);
    }
    const execute = agent.executeTool.bind(agent);
    agent.executeTool = async (tab, name, args, ...rest) => {
      if (name === 'extract_data') return [{ index: 0, rows: [['Model A', 'DeepSWE 70%']] }];
      if (name === 'read_page') return applyReadPageWindow({ url: page, text: 'Model A'.padEnd(10840, 'm') }, args);
      if (name === 'get_accessibility_tree') return { success: true, pageContent: 'heading "Model A"' };
      if (name === 'research_url') {
        const text = pages[args.url] || 'Model B results';
        const raw = { success: true, retrieval: 'background_tab', url: args.url, text,
          originalLength: text.length, truncated: false, links: [{ text: 'Source', href: readme }] };
        // Exercise both the original raw payload and current network output.
        return streaming || args.find || args.offset ? fitResearchResult(raw, args) : raw;
      }
      return execute(tab, name, args, ...rest);
    };
    const update = (type, data) => { if (type === 'warning') warnings.push(data.message); };
    const options = { detachedRequestId: `compare-${build}-${streaming}`, askStreamingEnabled: streaming };
    const answer = streaming ? await agent.processMessageStream(91, task, update, 'ask', options)
      : await agent.processMessage(91, task, update, 'ask', [], options);
    assert.doesNotMatch(warnings.join('\n'), /observation limit|forced delivery/i);
    assert.equal(answer, summary);
    assert.equal(turns.length, 5);
    for (const name of ['research_url', 'fetch_url']) {
      const schema = turns[3].tools.find(t => t.function.name === name)?.function.parameters.properties;
      assert.ok(schema?.find && schema.offset, `${name} supports targeted follow-up reads`);
    }
    assert.equal(result(4, 'benchlm').text, pages[benchLM]);
    assert.equal(result(4, 'readme').nextOffset, 7000);
    for (const id of ['aa', 'list']) {
      const first = result(4, id);
      assert.ok(first.truncated && first.hasMore && first.nextOffset === first.text.length);
      assert.equal(first.retrieval, 'background_tab');
      for (const score of id === 'aa' ? aaScores : [listScore]) {
        assert.ok(first.highlights?.includes(score), `Initial highlights should include ${score}`);
      }
    }
    assert.match(result(5, 'readme-more').text, /Model B evaluation/);
    assert.match(result(5, 'aa-more').text, /Model B used high effort/);
    assert.match(result(5, 'list-find').matches[0].text, /Harness version 3/);
  });
}
