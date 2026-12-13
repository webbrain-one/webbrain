import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();

function setupGlobals(browserName) {
  if (!globalThis.chrome) {
    globalThis.chrome = {
      storage: { local: { get: async () => ({}), set: async () => {} }, onChanged: { addListener() {} } },
      runtime: { getManifest: () => ({ version: '50.0.0' }), onMessage: { addListener() {} } },
      tabs: { get: async () => ({ id: 1, url: 'https://example.com' }) },
    };
  }
  if (!globalThis.browser) {
    globalThis.browser = globalThis.chrome;
  }
  return browserName;
}

test('Phase 2 parallel-tools module is byte-identical across Chrome and Firefox', async () => {
  const chromeBytes = await fs.readFile(path.join(ROOT, 'src/chrome/src/agent/parallel-tools.js'));
  const firefoxBytes = await fs.readFile(path.join(ROOT, 'src/firefox/src/agent/parallel-tools.js'));
  assert.equal(chromeBytes.equals(firefoxBytes), true, 'parallel-tools.js must be byte-identical');
});

for (const build of ['chrome', 'firefox']) {
  setupGlobals(build);
  const parallelUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/parallel-tools.js`)).href;
  const mod = await import(parallelUrl);

  test(`${build}: isParallelSafeToolCall allows read-only tools and excludes mutations and batch items`, () => {
    const allowed = new Set(['fetch_url', 'research_url', 'memory_search', 'click_ax']);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'fetch_url', arguments: '{"url":"https://a.com"}' } }, allowed), true);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'fetch_url', arguments: '{"url":"https://a.com","method":"head"}' } }, allowed), true);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'fetch_url', arguments: '{"url":"https://a.com","method":"POST"}' } }, allowed), false);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'fetch_url', arguments: '{"url":"https://a.com","replayRequestId":"r1"}' } }, allowed), false);
    assert.equal(mod.isParallelSafeToolCall({ _browserBatch: { index: 0, total: 2 }, function: { name: 'memory_search', arguments: '{"query":"x"}' } }, allowed), false);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'calculate', arguments: '{"expression":"1+1"}' } }, new Set(['calculate'])), false);
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'click_ax', arguments: '{"ref_id":"ref_1"}' } }, allowed), false);
    // Custom skills may use these names for stateful jobs. Advertising one does not make it safe.
    for (const name of ['memory_search', 'scratchpad_read', 'read_local_file']) {
      assert.equal(mod.isParallelSafeToolCall({ function: { name, arguments: '{}' } }, new Set([name])), false);
    }
    assert.equal(mod.isParallelSafeToolCall({ function: { name: 'research_url', arguments: '{"url":"https://b.com"}' } }, allowed), true);
    for (const name of ['fetch_url', 'research_url']) {
      for (const unsafe of [{ method: 'POST' }, { body: 'data' }, { apiReplayRequestId: 'r1' },
        { headers: { 'X-HTTP-Method-Override': 'DELETE' } }]) {
        const args = { url: 'https://b.example', ...unsafe };
        assert.equal(mod.isParallelSafeToolCall({ function: { name, arguments: args } }, allowed), false);
      }
    }
  });

  test(`${build}: partitionToolCallsForExecution groups contiguous >=2 parallel-safe spans and preserves sequential barriers`, () => {
    const allowed = new Set(['fetch_url', 'research_url', 'memory_search', 'click_ax', 'scroll']);
    const calls = [
      { id: '1', function: { name: 'fetch_url', arguments: '{"url":"https://a.com"}' } },
      { id: '2', function: { name: 'fetch_url', arguments: '{"url":"https://b.com"}' } },
      { id: '3', function: { name: 'click_ax', arguments: '{"ref_id":"ref_1"}' } },
      { id: '4', function: { name: 'memory_search', arguments: '{"query":"test"}' } },
      { id: '5', function: { name: 'scroll', arguments: '{"direction":"down"}' } },
      { id: '6', function: { name: 'research_url', arguments: '{"url":"https://c.com"}' } },
      { id: '7', function: { name: 'research_url', arguments: '{"url":"https://d.com"}' } },
      { id: '8', function: { name: 'research_url', arguments: '{"url":"https://e.com"}' } },
    ];
    const segments = mod.partitionToolCallsForExecution(calls, allowed);
    assert.equal(segments.length, 5);
    assert.equal(segments[0].kind, 'parallel');
    assert.deepEqual(segments[0].calls.map(c => c.id), ['1', '2']);
    assert.equal(segments[1].kind, 'sequential');
    assert.equal(segments[2].kind, 'sequential'); // lone memory_search stays sequential
    assert.equal(segments[3].kind, 'sequential');
    assert.equal(segments[4].kind, 'parallel');
    assert.deepEqual(segments[4].calls.map(c => c.id), ['6', '7', '8']);
    assert.equal(mod.spanConcurrencyLimit(segments[4].calls), 4);
    assert.equal(mod.spanConcurrencyLimit(segments[0].calls), 6);
  });

  test(`${build}: runWithConcurrency enforces limit, preserves order under out-of-order resolution, and aborts cleanly`, async () => {
    let active = 0;
    let peak = 0;
    const delays = [60, 15, 45, 5, 30];
    const out = await mod.runWithConcurrency(delays, 2, async (ms, idx) => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise(r => setTimeout(r, ms));
      active -= 1;
      return `item_${idx}`;
    });
    assert.ok(peak <= 2, `peak concurrency ${peak} exceeded limit 2`);
    assert.deepEqual(out, ['item_0', 'item_1', 'item_2', 'item_3', 'item_4']);

    const ac = new AbortController();
    ac.abort();
    await assert.rejects(
      () => mod.runWithConcurrency([1, 2], 2, async x => x, ac.signal),
      err => err.name === 'AbortError',
    );
  });

  test(`${build}: a queued fifth research tab leaves both spare lanes available for plain fetches`, async () => {
    const calls = ['research_url', 'research_url', 'research_url', 'research_url', 'research_url', 'fetch_url', 'fetch_url']
      .map(name => ({ function: { name } }));
    let release;
    const held = new Promise(resolve => { release = resolve; });
    const started = [];
    const work = mod.runWithConcurrency(calls, mod.spanConcurrencyLimit(calls), async (_call, index) => {
      started.push(index);
      await held;
      return index;
    }, null, call => call.function.name === 'research_url');
    try {
      assert.deepEqual(started, [0, 1, 2, 3, 5, 6]);
    } finally {
      release();
    }
    assert.deepEqual(await work, [0, 1, 2, 3, 4, 5, 6]);
  });

  test(`${build}: buildResearchTriageRequest and applyResearchTriage classify sources safely`, async () => {
    const raw = [
      { toolName: 'fetch_url', args: { url: 'https://a.example' }, result: { success: true, title: 'Docs A', text: 'Answer to X' } },
      { toolName: 'research_url', args: { url: 'https://b.example' }, result: { success: true, title: 'Paywall', text: 'Subscribe to read' } },
    ];
    const req = mod.buildResearchTriageRequest('Find X', raw, { maxTextBytes: 100_000 });
    assert.ok(req);
    assert.match(req.state.task, /Find X/);
    assert.equal(req.state.sources.includes('[object Object]'), false);
    assert.match(req.state.sources, /Docs A/);
    assert.match(req.state.sources, /Paywall/);
    const dataSources = mod.buildResearchTriageRequest('Find X', [
      { toolName: 'fetch_url', result: { success: true, json: '{"liters":42}' } },
      { toolName: 'fetch_url', result: { success: true, matches: [{ text: 'Found in the appendix' }] } },
    ], {});
    assert.match(dataSources.state.sources, /liters/);
    assert.match(dataSources.state.sources, /Found in the appendix/);
    assert.equal(req.questions.source_0.type, 'choice');
    assert.deepEqual(Object.keys(req.questions.source_0.criteria), ['relevant', 'duplicate', 'irrelevant', 'blocked_or_paywall']);

    const judgeUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/systemone-judge.js`)).href;
    const { createSystemOneJudge } = await import(judgeUrl);
    const judge = createSystemOneJudge({
      fetchImpl: async () => new Response(JSON.stringify({
        model: 'jev-1.14.0',
        usage: { input_tokens: 100, output_tokens: 0 },
        answers: {
          source_0: {
            type: 'choice',
            choice: 'relevant',
            confidence: 0.94,
            probabilities: { relevant: 0.94, duplicate: 0.02, irrelevant: 0.02, blocked_or_paywall: 0.02 },
          },
          source_1: {
            type: 'choice',
            choice: 'blocked_or_paywall',
            confidence: 0.89,
            probabilities: { relevant: 0.04, duplicate: 0.03, irrelevant: 0.04, blocked_or_paywall: 0.89 },
          },
        },
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    });
    const evalRes = await judge.evaluate({ apiKey: 'test-key', state: req.state, questions: req.questions });

    const updated = mod.applyResearchTriage(raw, evalRes.answers);
    assert.deepEqual(updated[0].result.triage, { verdict: 'relevant', confidence: 0.94 });
    assert.deepEqual(updated[1].result.triage, { verdict: 'blocked_or_paywall', confidence: 0.89 });
    assert.equal(updated[0].result.title, 'Docs A');
  });

  test(`${build}: _executeToolBatchInner runs contiguous parallel-safe spans concurrently, deduplicates host prompts, and preserves tool_call_id order`, async () => {
    const agentUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/agent.js`)).href;
    const { Agent } = await import(agentUrl);

    const agent = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    const tabId = 101;
    agent._currentUrl = async () => 'https://example.com';
    agent._skipPermissionGate = false;
    agent._ensureGateSetting = async () => false;
    agent._jevSettings = async () => ({
      typesafeApiKey: 'test-key',
      decisionConfig: { enabled: true, provider: 'typesafe', model: 'jev-1.14.0', capabilities: { maxTextBytes: 100_000 } },
    });
    agent.permissions = {
      hydrate: async () => {},
      check: (host, cap) => {
        if (granted.has(`${cap}:${host}`)) return { allowed: true };
        return { allowed: false, needsPrompt: true };
      },
      record: async (host, cap) => { granted.add(`${cap}:${host}`); },
    };
    const granted = new Set();
    let promptCount = 0;
    agent._promptPermission = async () => {
      promptCount += 1;
      return 'once';
    };

    const latencies = { 'https://same.example/1': 55, 'https://same.example/2': 10, 'https://other.example/3': 25 };
    let activeExec = 0;
    let maxExec = 0;
    agent.executeTool = async (_tabId, fnName, args) => {
      activeExec += 1;
      maxExec = Math.max(maxExec, activeExec);
      const ms = latencies[args.url] || 5;
      await new Promise(r => setTimeout(r, ms));
      activeExec -= 1;
      return { success: true, url: args.url, title: args.url, text: `body of ${args.url}` };
    };
    agent.evaluateSystemOne = async (_tabId, _judge, req) => {
      assert.ok(req.questions?.source_0, 'research triage must ask about source_0');
      return {
        answers: {
          source_0: { choice: 'relevant', confidence: 0.92 },
          source_1: { choice: 'duplicate', confidence: 0.88 },
          source_2: { choice: 'relevant', confidence: 0.95 },
        },
      };
    };

    const messages = [];
    const updates = [];
    const calls = [
      { id: 'c1', function: { name: 'fetch_url', arguments: '{"url":"https://same.example/1"}' } },
      { id: 'c2', function: { name: 'fetch_url', arguments: '{"url":"https://same.example/2"}' } },
      { id: 'c3', function: { name: 'fetch_url', arguments: '{"url":"https://other.example/3"}' } },
    ];
    const allowed = new Set(['fetch_url']);
    await agent._executeToolBatchInner(
      tabId, calls, messages, (type, data) => updates.push({ type, data }),
      { model: 'gpt-4o' }, '', allowed, 1, {}, null,
      { active: null },
    );

    assert.equal(promptCount, 2, 'same.example prompted once + other.example prompted once');
    assert.ok(maxExec >= 2, `expected concurrent dispatch, got maxExec=${maxExec}`);
    const toolMsgs = messages.filter(m => m.role === 'tool');
    assert.deepEqual(toolMsgs.map(m => m.tool_call_id), ['c1', 'c2', 'c3'], 'tool results must stay in exact call order');
    assert.match(toolMsgs[0].content, /"verdict":"relevant"/);
    assert.match(toolMsgs[1].content, /"verdict":"duplicate"/);
  });


  test(`${build}: parallel cancellation retains completed, in-flight and queued calls separately`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test', supportsVision: false };
    const agent = new Agent({ provider });
    const abort = new AbortController();
    agent._runAbortSignal = () => abort.signal;
    agent._currentUrl = async () => 'https://example.com';
    agent._skipPermissionGate = true;
    const calls = Array.from({ length: 8 }, (_, i) => ({
      id: String(i), function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/' + i }) },
    }));
    // One read returns before Stop, while five other requests wait on their responses.
    // A sixth active lane can take #6 after #0 finishes. #7 must still be queued.
    agent.executeTool = async (_tab, _name, args) => {
      if (args.url.endsWith('/0')) return { success: true, text: 'receipt from source 0' };
      if (args.url.endsWith('/6')) queueMicrotask(() => abort.abort());
      await new Promise(resolve => abort.signal.addEventListener('abort', resolve, { once: true }));
      throw abort.signal.reason;
    };
    const messages = [], updates = [];
    await assert.rejects(agent._executeToolBatch(401, calls, messages, (type, data) => updates.push({ type, data }),
      provider, '', new Set(['fetch_url']), 1), { name: 'AbortError' });
    assert.deepEqual(messages.map(m => m.tool_call_id), calls.map(call => call.id));
    const results = updates.filter(u => u.type === 'tool_result').map(u => u.data);
    assert.deepEqual(results.map(u => u.callId), calls.map(call => call.id));
    assert.deepEqual(results[0].result, { success: true, text: 'receipt from source 0' });
    for (const { result } of results.slice(1, 7)) {
      assert.equal(result.outcomeUnknown, true);
      assert.notEqual(result.noDispatch, true);
    }
    assert.equal(results[7].result.noDispatch, true);
    assert.ok(messages.every(m => m.content.startsWith('<untrusted_page_content')));
  });

  test(`${build}: a durable interactive checkpoint covers all concurrent reads`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const { RunUiJournal } = await import(`../src/${build}/src/run-ui-journal.js`);
    const provider = { model: 'test', supportsVision: false };
    const calls = ['fetch_url', 'research_url'].map((name, i) => ({
      id: String(i), function: { name, arguments: JSON.stringify({ url: 'https://example.com/' + i }) },
    }));
    for (const durable of [false, true]) {
      const journal = new RunUiJournal();
      const tab = 402, requestId = 'parallel-test';
      journal.begin(tab, requestId);
      const agent = new Agent({ provider });
      agent._skipPermissionGate = true;
      agent._currentUrl = async () => 'https://example.com';
      agent._actionGuardsEnabled = () => true;
      agent._persistNow = async () => ({ ok: true });
      const features = [];
      let classifications = 0;
      agent._jevSettings = async (_tab, _provider, feature) => {
        features.push(feature);
        return feature === 'classifications' ? null : { decisionConfig: { enabled: true } };
      };
      agent.evaluateSystemOne = async () => { classifications++; return {}; };
      let dispatched = 0, active = 0, peak = 0, checkpoints = 0, settled = 0;
      agent.executeTool = async () => {
        assert.equal(journal.get(tab).pendingToolCall?.name, 'fetch_url');
        dispatched++;
        peak = Math.max(peak, ++active);
        await new Promise(resolve => setTimeout(resolve, 5));
        active--;
        return { success: true, text: 'read' };
      };
      const messages = [];
      const outcome = await agent._executeToolBatch(tab, calls, messages,
        (type, data) => journal.record(tab, requestId, type, data), provider, '', new Set(['fetch_url', 'research_url']), 1, {
          parallelReadCheckpoints: true,
          beforeConsequentialTool: async ({ name }) => {
            assert.equal(journal.get(tab).pendingToolCall?.name, name);
            checkpoints++;
            return durable;
          },
          afterConsequentialTool: async ({ name }) => {
            assert.equal(messages.filter(m => m.role === 'tool').length, 2);
            journal.settleToolCall(tab, requestId, name);
            settled++;
          },
        });
      assert.equal(checkpoints, 1);
      assert.equal(dispatched, durable ? 2 : 0);
      assert.equal(settled, durable ? 1 : 0);
      if (durable) {
        assert.equal(peak, 2);
        assert.deepEqual(features, ['classifications']);
        assert.equal(classifications, 0);
        assert.equal(journal.get(tab).pendingToolCall, null);
        assert.deepEqual(journal.get(tab).events.filter(event => event.type === 'tool_result').map(event => event.data.callId), ['0', '1']);
      } else {
        assert.equal(outcome.status, 'persistence_degraded');
        assert.ok(messages.every(m => JSON.parse(m.content).noDispatch === true));
      }
    }
  });

  test(`${build}: single-operation checkpoints serialize scheduled network reads`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test', supportsVision: false };
    const agent = new Agent({ provider });
    agent._currentUrl = async () => 'https://example.com';
    agent._skipPermissionGate = true;
    agent._ensureGateSetting = async () => true;
    agent._persistNow = async () => ({ ok: true });
    agent._actionGuardsEnabled = () => true;
    const calls = ['fetch_url', 'research_url'].map((name, i) => ({
      id: String(i), function: { name, arguments: JSON.stringify({ url: 'https://example.com/' + i }) },
    }));
    const events = [];
    agent.executeTool = async (_tab, name) => { events.push('sent ' + name); return { success: true, text: 'read' }; };
    const messages = [];
    const outcome = await agent._executeToolBatch(404, calls, messages, () => {}, provider, '', new Set(['fetch_url', 'research_url']), 1, {
      scheduledRun: true,
      beforeConsequentialTool: async ({ name }) => { events.push('save ' + name); return name === 'fetch_url'; },
      afterConsequentialTool: async ({ name }) => { events.push('settled ' + name); },
    });
    assert.equal(outcome.status, 'persistence_degraded');
    assert.deepEqual(events, ['save fetch_url', 'sent fetch_url', 'settled fetch_url', 'save research_url']);
    assert.equal(JSON.parse(messages.find(m => m.tool_call_id === '1').content).noDispatch, true);
  });

  test(`${build}: resumed fetch_url calls overlap at the network boundary with a six-request cap`, async t => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test' };
    const agent = new Agent({ provider });
    agent._currentUrl = async () => 'https://example.com/';
    agent._skipPermissionGate = true;
    agent._persistNow = async () => true;
    const calls = Array.from({ length: 7 }, (_, i) => ({
      id: String(i), function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/review/' + i }) },
    }));
    const requests = [], messages = [];
    let active = 0, peak = 0, settled = false;
    t.mock.method(globalThis, 'fetch', async (url, opts) => {
      requests.push([url, opts.method]);
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setTimeout(resolve, url.endsWith('0') ? 15 : 1));
      active--;
      return new Response(JSON.stringify({ review: url }), {
        status: url.endsWith('3') ? 404 : 200, headers: { 'Content-Type': 'application/json' },
      });
    });
    await agent._executeToolBatch(407, calls, messages, () => {}, provider, '', new Set(['fetch_url']), 1, {
      scheduledRun: true, scheduledResume: true, parallelReadCheckpoints: true,
      beforeConsequentialTool: async ({ readCount }) => readCount === calls.length,
      afterConsequentialTool: async () => { settled = true; return true; },
    });
    assert.equal(peak, 6);
    assert.deepEqual(requests, calls.map((_, i) => ['https://example.com/review/' + i, 'GET']));
    assert.deepEqual(messages.map(m => m.tool_call_id), calls.map(call => call.id));
    assert.match(messages[3].content, /HTTP 404/);
    assert.match(messages[6].content, /review\/6/);
    assert.equal(settled, true);
  });

  test(`${build}: incomplete scheduled read batches stop even with optional guards off and never dispatch a later action`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test', supportsVision: false };
    for (const scenario of ['checkpoint', 'missing', 'inconclusive', 'persistence', 'settlement']) {
      const agent = new Agent({ provider });
      agent._currentUrl = async () => 'https://example.com';
      agent._skipPermissionGate = true;
      agent._actionGuardsEnabled = () => false;
      agent._persistNow = async () => ({ ok: scenario !== 'persistence' });
      const calls = [0, 1].map(i => ({
        id: String(i), function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/' + i }) },
      }));
      calls.push({ id: '2', function: { name: 'click_ax', arguments: '{"ref_id":"ref_1"}' } });
      const sent = [], messages = [], hooks = [];
      agent.executeTool = async (_tab, name, args) => {
        sent.push(name);
        if (args.url.endsWith('0')) return { success: true, text: 'first response' };
        if (scenario === 'missing') return null;
        return { success: true, inconclusive: scenario === 'inconclusive', text: 'second response' };
      };
      const outcome = await agent._executeToolBatch(405, calls, messages, () => {}, provider, '',
        new Set(['fetch_url', 'click_ax']), 1, {
          scheduledRun: true, scheduledResume: true, parallelReadCheckpoints: true,
          beforeConsequentialTool: async ({ readCount }) => { hooks.push('begin ' + readCount); return scenario !== 'checkpoint'; },
          afterConsequentialTool: async ({ readCount }) => { hooks.push('end ' + readCount); return scenario !== 'settlement'; },
        });
      assert.deepEqual(sent, scenario === 'checkpoint' ? [] : ['fetch_url', 'fetch_url'], scenario);
      assert.deepEqual(hooks, scenario === 'settlement' ? ['begin 2', 'end 2'] : ['begin 2'], scenario);
      assert.equal(outcome.status, ['missing', 'inconclusive'].includes(scenario) ? 'clarification_required' : 'persistence_degraded', scenario);
      assert.deepEqual(messages.map(m => m.tool_call_id), ['0', '1', '2'], scenario);
      assert.equal(JSON.parse(messages.at(-1).content).noDispatch, true);
    }
  });

  test(`${build}: steering during a scheduled checkpoint clears it without reporting a dispatch`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test' };
    const agent = new Agent({ provider });
    agent._currentUrl = async () => 'https://example.com';
    agent._skipPermissionGate = true;
    agent._persistNow = async () => true;
    let steered = false, dispatched = false, settlement;
    agent._hasPendingSteering = () => steered;
    agent.executeTool = async () => { dispatched = true; };
    const calls = ['A', 'B'].map(id => ({
      id, function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/' + id }) },
    }));
    await agent._executeToolBatch(408, calls, [], () => {}, provider, '', new Set(['fetch_url']), 1, {
      scheduledRun: true, parallelReadCheckpoints: true,
      beforeConsequentialTool: async () => { steered = true; return true; },
      afterConsequentialTool: async receipt => { settlement = receipt; return true; },
    });
    assert.equal(dispatched, false);
    assert.equal(settlement.readCount, 2);
    assert.equal(settlement.result.noDispatch, true);
  });

  test(`${build}: scheduled reads recheck the remaining hosts after permission and serialize repeated targets`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test', supportsVision: false };
    for (const sameTarget of [false, true]) {
      const agent = new Agent({ provider });
      const calls = [0, 1, 2].map(i => ({
        id: String(i), function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/' + (sameTarget ? '#' : '') + i }) },
      }));
      const log = [];
      agent._currentUrl = async () => 'https://example.com';
      agent._skipPermissionGate = sameTarget;
      agent._ensureGateSetting = async () => sameTarget;
      agent._persistNow = async () => ({ ok: true });
      let granted = false;
      Object.assign(agent.permissions, {
        hydrate: async () => {},
        check: () => ({ allowed: granted, needsPrompt: !granted }),
        record: async () => { granted = true; },
      });
      agent._promptPermission = async () => { log.push('permission'); return 'once'; };
      agent.executeTool = async (_tab, _name, args) => { log.push(args.url.at(-1)); return { success: true, text: 'read' }; };
      await agent._executeToolBatch(406, calls, [], () => {}, provider, '', new Set(['fetch_url']), 1, {
        scheduledRun: true, scheduledResume: true, parallelReadCheckpoints: true,
        beforeConsequentialTool: async ({ readCount }) => { log.push(readCount || 'one'); return true; },
        afterConsequentialTool: async () => { log.push('saved'); return true; },
      });
      assert.deepEqual(log, sameTarget
        ? ['one', '0', 'saved', 'one', '1', 'saved', 'one', '2', 'saved']
        : ['permission', 'one', '0', 'saved', 2, '1', '2', 'saved']);
    }
  });

  test(`${build}: repeated network reads after a timed-out clarification return to the user`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const provider = { model: 'test', supportsVision: false };
    const agent = new Agent({ provider });
    agent._skipPermissionGate = true;
    agent._currentUrl = async () => 'https://example.com';
    agent._persist = () => {};
    agent._persistNow = async () => ({ ok: true });
    agent.executeTool = () => assert.fail('blocked operation was dispatched');
    const tab = 403;
    await agent._recordClarificationAuthorization(tab, 'timeout');
    for (const attempt of [1, 2]) {
      const calls = [0, 1].map(i => ({
        id: attempt + '-' + i, function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://example.com/' + i }) },
      }));
      const messages = [];
      const outcome = await agent._executeToolBatch(tab, calls, messages, () => {}, provider, '', new Set(['fetch_url']), attempt);
      assert.equal(outcome.action, attempt === 1 ? 'continue' : 'return');
      if (attempt === 2) assert.equal(outcome.status, 'clarification_required');
      assert.equal(JSON.parse(messages[0].content).clarificationAuthorizationRequired, true);
      assert.equal(JSON.parse(messages[1].content).skipped, true);
    }
  });

  test(`${build}: researchUrl enforces MAX_CONCURRENT_RESEARCH_TABS = 4 semaphore`, async () => {
    const netUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/network/network-tools.js`)).href;
    const net = await import(netUrl);
    assert.equal(net.MAX_CONCURRENT_RESEARCH_TABS, 4);

    const api = build === 'chrome' ? globalThis.chrome : globalThis.browser;
    const origTabs = { ...api.tabs };
    const origWebRequest = api.webRequest;
    const origScripting = api.scripting;
    let activeTabs = 0;
    let peakTabs = 0;
    let nextTabId = 900;
    const listeners = new Set();

    api.webRequest = { onResponseStarted: { addListener() {}, removeListener() {} } };
    api.tabs = {
      get: async id => ({ id, status: id % 2 === 0 ? 'complete' : 'loading', url: 'https://93.184.216.34/page' }),
      create: async props => {
        const id = nextTabId++;
        activeTabs += 1;
        peakTabs = Math.max(peakTabs, activeTabs);
        const finish = () => { for (const fn of listeners) fn(id, { status: 'complete' }); };
        // Fast sources finish before tabs.create resolves; others take the event path.
        if (id % 2 === 0) finish();
        else setTimeout(finish, 15);
        return { id, url: props.url };
      },
      remove: async () => {
        activeTabs = Math.max(0, activeTabs - 1);
      },
      onUpdated: {
        addListener: fn => listeners.add(fn),
        removeListener: fn => listeners.delete(fn),
      },
      ...(build === 'firefox' ? {
        executeScript: async () => ([{ title: 'T', url: 'https://93.184.216.34/page', text: 'content', originalLength: 7, links: [] }]),
      } : {}),
    };
    if (build === 'chrome') {
      api.scripting = {
        executeScript: async () => ([{ result: { title: 'T', url: 'https://93.184.216.34/page', text: 'content', originalLength: 7, links: [] } }]),
      };
    }

    try {
      const results = await Promise.all([1, 2, 3, 4, 5].map(i =>
        net.researchUrl(`https://93.184.216.34/p${i}`, { timeout: 3000 }),
      ));
      assert.ok(peakTabs >= 2 && peakTabs <= 4, `expected 2..4 concurrent tabs, got ${peakTabs}`);
      assert.ok(results.every(result => result.success === true), JSON.stringify(results));
      assert.equal(listeners.size, 0);
      assert.equal(activeTabs, 0);
    } finally {
      api.tabs = origTabs;
      api.webRequest = origWebRequest;
      api.scripting = origScripting;
    }
  });

  test(`${build}: stopping a held load-state check releases the research tab and its listener`, async () => {
    const { researchUrl } = await import(`../src/${build}/src/network/network-tools.js`);
    const api = build === 'chrome' ? globalThis.chrome : globalThis.browser;
    const originalTabs = api.tabs;
    const listeners = new Set();
    const removed = [];
    const url = 'https://93.184.216.34/source';
    const abort = new AbortController();
    let finishCheck;
    api.tabs = {
      create: async () => ({ id: 77, status: 'loading', url }),
      get: () => new Promise(resolve => {
        finishCheck = resolve;
        queueMicrotask(() => abort.abort());
      }),
      onUpdated: {
        addListener: listener => listeners.add(listener),
        removeListener: listener => listeners.delete(listener),
      },
      remove: async id => { removed.push(id); },
    };
    try {
      const result = await researchUrl(url, { abortSignal: abort.signal, timeout: 100 });
      assert.equal(result.cancelled, true);
      assert.equal(listeners.size, 0);
      assert.deepEqual(removed, [77]);
    } finally {
      finishCheck?.({ status: 'complete', url });
      api.tabs = originalTabs;
    }
  });

  test(`${build}: _executeParallelSafeSpan closes all span calls on later steering and honors scheduled permission bypass`, async () => {
    const agentUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/agent.js`)).href;
    const { Agent } = await import(agentUrl);

    // 1. Steering arriving on second call closes BOTH c1 and c2.
    const a1 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a1._currentUrl = async () => 'https://example.com';
    a1._skipPermissionGate = true;
    let feedbackCalls = 0;
    a1._refreshPageFeedbackForCall = async () => {
      feedbackCalls += 1;
      return feedbackCalls === 2;
    };
    let executed = 0;
    a1.executeTool = async () => { executed += 1; return { success: true }; };
    const m1 = [];
    const c12 = [
      { id: 'c1', function: { name: 'fetch_url', arguments: '{"url":"https://a.example/1"}' } },
      { id: 'c2', function: { name: 'fetch_url', arguments: '{"url":"https://b.example/2"}' } },
    ];
    const r1 = await a1._executeToolBatchInner(201, c12, m1, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url']), 1, {}, null, { active: null });
    assert.equal(r1.action, 'continue');
    assert.equal(executed, 0);
    assert.deepEqual(m1.filter(m => m.role === 'tool').map(m => m.tool_call_id), ['c1', 'c2']);

    // 2. Scheduled run with requireConsequentialConfirmation: false skips _promptPermission.
    const a2 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a2._currentUrl = async () => 'https://example.com';
    a2._skipPermissionGate = false;
    a2._ensureGateSetting = async () => false;
    a2.scheduledRunPolicies.set(202, { requireConsequentialConfirmation: false });
    let prompts = 0;
    a2.permissions = {
      hydrate: async () => {},
      check: () => ({ allowed: false, needsPrompt: true }),
      record: async () => {},
    };
    a2._promptPermission = async () => { prompts += 1; return 'once'; };
    a2.executeTool = async (_t, _n, args) => ({ success: true, url: args.url, text: 'ok' });
    const m2 = [];
    await a2._executeToolBatchInner(202, c12, m2, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url']), 1, {}, null, { active: null });
    assert.equal(prompts, 0, 'scheduledBypassesGate must skip permission prompts');
    assert.deepEqual(m2.filter(m => m.role === 'tool').map(m => m.tool_call_id), ['c1', 'c2']);
  });

  test(`${build}: delivery exemptions preserve parallel reads and new collection evidence reopens the budget`, async () => {
    const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
    const calls = [1, 2, 3].map(i => ({
      id: String(i), function: { name: 'fetch_url', arguments: JSON.stringify({ url: `https://example.com/${i}` }) },
    }));
    for (const scenario of ['compass', 'cloud', 'no-done', 'collection-progress']) {
      const provider = { model: 'test', config: { providerName: scenario === 'compass' ? 'webbrain-cloud' : 'local' } };
      const agent = new Agent({ provider });
      agent._currentUrl = async () => 'https://example.com';
      agent._skipPermissionGate = true;
      agent.deliveryObservationStreaks.set(310, 7);
      agent._deliveryCheckpointCollectionReadProgress = (_tab, _tool, args) =>
        scenario === 'collection-progress' && args.url === 'https://example.com/1';
      const events = [];
      agent.executeTool = async (_tab, _tool, args) => {
        const id = args.url.slice(-1);
        events.push('start ' + id);
        await new Promise(resolve => setImmediate(resolve));
        events.push('finish ' + id);
        return { success: true, url: args.url, text: 'read' };
      };
      const allowed = new Set(scenario === 'no-done' ? ['fetch_url'] : ['fetch_url', 'done']);
      const messages = [];
      const result = await agent._executeToolBatch(310, calls, messages, () => {}, provider, '', allowed,
        1, { cloudRun: scenario === 'cloud' });
      assert.equal(result.action, 'continue', scenario);
      assert.deepEqual(messages.filter(m => m.role === 'tool').map(m => m.tool_call_id), ['1', '2', '3']);
      if (scenario === 'collection-progress') {
        assert.deepEqual(events.slice(0, 4), ['start 1', 'finish 1', 'start 2', 'start 3']);
        assert.equal(agent.deliveryObservationStreaks.get(310), 2);
      } else {
        assert.deepEqual(events.slice(0, 3), ['start 1', 'start 2', 'start 3'], scenario);
        assert.equal(agent.deliveryObservationStreaks.get(310), 10);
      }
    }
  });

  test(`${build}: _executeParallelSafeSpan rechecks steering before queued wave and enforces delivery observation streak`, async () => {
    const agentUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/agent.js`)).href;
    const { Agent } = await import(agentUrl);

    // 1. 8 fetch_url calls: steering flips pending while the first 6-call wave is running.
    const a1 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a1._currentUrl = async () => 'https://example.com';
    a1._skipPermissionGate = true;
    a1._refreshPageFeedbackForCall = async () => false;
    let pendingSteering = false;
    a1._hasPendingSteering = () => pendingSteering;
    const dispatchedIds = [];
    a1.executeTool = async (_t, _n, args) => {
      dispatchedIds.push(args.url);
      if (dispatchedIds.length >= 6) pendingSteering = true;
      await new Promise(r => setTimeout(r, 15));
      return { success: true, url: args.url, text: 'ok' };
    };
    const calls8 = Array.from({ length: 8 }, (_, i) => ({
      id: `s${i + 1}`,
      function: { name: 'fetch_url', arguments: JSON.stringify({ url: `https://steer.example/${i + 1}` }) },
    }));
    const m1 = [];
    const r1 = await a1._executeToolBatchInner(301, calls8, m1, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url', 'done']), 1, {}, null, { active: null });
    assert.equal(r1.action, 'continue');
    assert.equal(dispatchedIds.length, 6, 'calls 7 and 8 must not dispatch after steering arrives');
    const toolMsgs1 = m1.filter(m => m.role === 'tool');
    assert.deepEqual(toolMsgs1.map(m => m.tool_call_id), calls8.map(c => c.id));
    assert.equal(JSON.parse(toolMsgs1[6].content).skipped, true);
    assert.equal(JSON.parse(toolMsgs1[7].content).skipped, true);

    // 2. The eighth observation forces delivery; later reads and the trailing action stay queued.
    const a2 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a2._currentUrl = async () => 'https://example.com';
    a2._skipPermissionGate = true;
    a2._refreshPageFeedbackForCall = async () => false;
    a2._hasPendingSteering = () => false;
    const sent = [];
    a2.executeTool = async (_t, _n, args) => {
      sent.push(args.url);
      return { success: true, url: args.url, text: `body ${args.url}` };
    };
    const calls10AndTrail = [
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `d${i + 1}`,
        function: { name: 'fetch_url', arguments: JSON.stringify({ url: `https://obs.example/${i + 1}` }) },
      })),
      { id: 'd11', function: { name: 'click_ax', arguments: JSON.stringify({ ref_id: 'ref_1' }) } },
    ];
    const m2 = [];
    const r2 = await a2._executeToolBatchInner(302, calls10AndTrail, m2, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url', 'click_ax', 'done']), 1, {}, null, { active: null });
    assert.equal(r2.action, 'deliver');
    assert.equal(r2.status, 'delivery_required');
    const toolMsgs2 = m2.filter(m => m.role === 'tool');
    assert.deepEqual(toolMsgs2.map(m => m.tool_call_id), calls10AndTrail.map(c => c.id));
    assert.match(toolMsgs2[3].content, /DELIVERY CHECKPOINT/);
    assert.match(toolMsgs2[7].content, /DELIVERY REQUIRED/);
    assert.deepEqual(sent, calls10AndTrail.slice(0, 8).map(call => JSON.parse(call.function.arguments).url));
    for (const message of toolMsgs2.slice(8)) assert.equal(JSON.parse(message.content).skipped, true);

    // 3. When the streak starts at seven, only the first read can be dispatched.
    const a3 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a3._currentUrl = async () => 'https://example.com';
    a3._skipPermissionGate = true;
    a3._refreshPageFeedbackForCall = async () => false;
    a3._hasPendingSteering = () => false;
    a3.deliveryObservationStreaks.set(303, 7);
    const sentNearLimit = [];
    a3.executeTool = async (_t, _n, args) => {
      sentNearLimit.push(args.url);
      return { success: true, url: args.url, text: `src ${args.url}` };
    };
    const calls3 = [1, 2, 3].map(i => ({
      id: `s7_${i}`,
      function: { name: 'fetch_url', arguments: JSON.stringify({ url: `https://streak7.example/${i}` }) },
    }));
    const m3 = [];
    const r3 = await a3._executeToolBatchInner(303, calls3, m3, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url', 'done']), 1, {}, null, { active: null });
    assert.equal(r3.action, 'deliver');
    const toolMsgs3 = m3.filter(m => m.role === 'tool');
    assert.deepEqual(toolMsgs3.map(m => m.tool_call_id), ['s7_1', 's7_2', 's7_3']);
    assert.match(toolMsgs3[0].content, /DELIVERY REQUIRED/);
    assert.deepEqual(sentNearLimit, ['https://streak7.example/1']);
    for (const message of toolMsgs3.slice(1)) assert.equal(JSON.parse(message.content).skipped, true);

    // 4. Parallel reads credit _planExecutionGuards so _executionEvidenceSatisfied is true.
    const a4 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a4._currentUrl = async () => 'https://example.com';
    a4._skipPermissionGate = true;
    a4._refreshPageFeedbackForCall = async () => false;
    a4._hasPendingSteering = () => false;
    a4.conversations.set(304, [{ role: 'user', content: 'Research two URLs' }]);
    const taskKey304 = a4._progressTaskKeyHash(304);
    a4._planExecutionGuards.set(304, {
      enabled: true,
      taskKey: taskKey304,
      evidenceTaskKey: '',
      requiresStateChange: false,
      successfulTaskToolCalls: 0,
      successfulConsequentialToolCalls: 0,
      successfulDownloadToolCalls: 0,
      pendingDownloadIds: [],
      successfulRequiredSchedulingToolCalls: 0,
      taskDrifted: false,
      conditionalMutationBlocked: false,
      workflowForbiddenSubmission: false,
      socialPublishSatisfiedTargets: [],
      siteWorkflow: null,
    });
    a4.executeTool = async (_t, _n, args) => ({ success: true, url: args.url, text: `info ${args.url}` });
    const callsPlan = [1, 2].map(i => ({
      id: `p_${i}`,
      function: { name: 'fetch_url', arguments: JSON.stringify({ url: `https://plan.example/${i}` }) },
    }));
    const m4 = [];
    await a4._executeToolBatchInner(304, callsPlan, m4, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url', 'done']), 1, {}, null, { active: null });
    const guard4 = a4._planExecutionGuards.get(304);
    assert.equal(guard4.successfulTaskToolCalls, 2);
    assert.equal(guard4.evidenceTaskKey, taskKey304);
    assert.equal(a4._executionEvidenceSatisfied(guard4), true);

    // 5. Loop stop on call 1 preserves completed parallel call 2 and closes only undispatched trailing call 3.
    const a5 = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    a5._currentUrl = async () => 'https://example.com';
    a5._skipPermissionGate = true;
    a5._refreshPageFeedbackForCall = async () => false;
    a5._hasPendingSteering = () => false;
    a5.executeTool = async (_t, _n, args) => ({ success: true, url: args.url, text: `keep ${args.url}` });
    let loopCalls = 0;
    a5._checkLoop = () => {
      loopCalls += 1;
      return loopCalls === 1 ? { kind: 'stop', message: 'Repeated failure loop' } : { kind: 'none' };
    };
    const callsLoopAndTrail = [
      { id: 'l1', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://loop.example/1' }) } },
      { id: 'l2', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://loop.example/2' }) } },
      { id: 'l3', function: { name: 'click_ax', arguments: JSON.stringify({ ref_id: 'ref_1' }) } },
    ];
    const m5 = [];
    const r5 = await a5._executeToolBatchInner(305, callsLoopAndTrail, m5, () => {}, { model: 'gpt-4o' }, '', new Set(['fetch_url', 'click_ax', 'done']), 1, {}, null, { active: null });
    assert.equal(r5.action, 'recover');
    assert.equal(r5.status, 'loop_stopped');
    const toolMsgs5 = m5.filter(m => m.role === 'tool');
    assert.deepEqual(toolMsgs5.map(m => m.tool_call_id), ['l1', 'l2', 'l3']);
    assert.match(toolMsgs5[1].content, /keep https:\/\/loop\.example\/2/, 'completed parallel call 2 must be preserved on loop stop');
    assert.equal(JSON.parse(toolMsgs5[2].content).skipped, true, 'undispatched trailing call must be closed synthetically');
  });

  test(`${build}: parallel tool_call and tool_result updates correlate by callId in sidepanel compact and verbose modes`, async () => {
    const agentUrl = pathToFileURL(path.join(ROOT, `src/${build}/src/agent/agent.js`)).href;
    const { Agent } = await import(agentUrl);

    const agent = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
    agent._currentUrl = async () => 'https://example.com';
    agent._skipPermissionGate = true;
    agent._refreshPageFeedbackForCall = async () => false;
    agent._hasPendingSteering = () => false;
    agent.executeTool = async (_t, _n, args) => {
      if (args.url.endsWith('/fail')) return { success: false, error: 'HTTP 502 from fail' };
      return { success: true, url: args.url, text: 'OK from two' };
    };
    const calls = [
      { id: 'call_one', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://correlate.example/fail' }) } },
      { id: 'call_two', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://correlate.example/ok' }) } },
    ];
    const updates = [];
    await agent._executeToolBatchInner(
      306, calls, [], (type, data) => updates.push({ type, data }),
      { model: 'gpt-4o' }, '', new Set(['fetch_url']), 1, {}, null, { active: null },
    );
    const toolCalls = updates.filter(u => u.type === 'tool_call');
    const toolResults = updates.filter(u => u.type === 'tool_result');
    assert.deepEqual(toolCalls.map(u => [u.data.callId, u.data.parallel]), [['call_one', true], ['call_two', true]]);
    assert.deepEqual(toolResults.map(u => [u.data.callId, u.data.parallel]), [['call_one', true], ['call_two', true]]);

    const source = (await fs.readFile(path.join(ROOT, `src/${build}/src/ui/sidepanel.js`), 'utf8')).replace(/\r\n/g, '\n');
    const extract = fnName => {
      const start = source.search(new RegExp(`^function ${fnName}\\(`, 'm'));
      const end = source.indexOf('\n}', start);
      assert.ok(start >= 0 && end > start, `Missing ${fnName} in ${build} sidepanel.js`);
      return source.slice(start, end + 2);
    };
    const helpers = [
      'findLastActiveCompactStep',
      'appendCompactStep',
      'updateActiveToolProgress',
      'markLastStepDone',
      'appendVerboseToolCall',
      'appendVerboseToolResult',
    ].map(extract).join('\n');

    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const summary = await page.evaluate(({ helpers, updates }) => {
        document.body.innerHTML = '<div id="assistant"><div class="message-content"><div class="message-text"></div></div></div>';
        const currentAssistantEl = document.getElementById('assistant');
        let verboseMode = false;
        const getOrCreateStepsContainer = () => {
          const content = currentAssistantEl.querySelector('.message-content');
          let sc = content.querySelector('.steps-container');
          if (!sc) { sc = document.createElement('div'); sc.className = 'steps-container'; content.prepend(sc); }
          return sc;
        };
        const isTerminalDoneTool = () => false;
        const restoreStepFriendlyLabel = () => {};
        const friendlyToolLabel = (name, args) => `${name}:${args?.url || ''}`;
        const safeLabelArgs = args => JSON.stringify(args || {});
        const bindCompactStepDetailsToggle = () => {};
        const t = k => k;
        const escapeHtml = s => { const d = document.createElement('span'); d.textContent = String(s); return d.innerHTML; };
        const truncate = (s, n) => String(s).slice(0, n);

        const fns = eval(`(() => {
          ${helpers}
          return { appendCompactStep, markLastStepDone, appendVerboseToolCall, appendVerboseToolResult };
        })()`);

        // Replay in compact mode:
        for (const u of updates) {
          if (u.type === 'tool_call') fns.appendCompactStep(u.data.name, u.data.args, u.data.callId, u.data.parallel);
          if (u.type === 'tool_result') fns.markLastStepDone(u.data.name, u.data.result, u.data.callId);
        }
        const compactSteps = [...currentAssistantEl.querySelectorAll('.step-item')].map(el => ({
          callId: el.dataset.callId,
          active: el.classList.contains('active'),
          fail: el.querySelector('.step-icon')?.classList.contains('fail'),
          check: el.querySelector('.step-icon')?.classList.contains('check'),
          resultText: el.nextElementSibling?.querySelector('.detail-result')?.textContent || '',
        }));

        // Replay in verbose mode (reset container):
        verboseMode = true;
        currentAssistantEl.innerHTML = '<div class="message-content"><div class="message-text"></div></div>';
        for (const u of updates) {
          if (u.type === 'tool_call') fns.appendVerboseToolCall(u.data.name, u.data.args, u.data.callId, u.data.parallel);
          if (u.type === 'tool_result') fns.appendVerboseToolResult(u.data.name, u.data.result, u.data.callId);
        }
        const verboseTools = [...currentAssistantEl.querySelectorAll('.tool-call')].map(el => ({
          callId: el.dataset.callId,
          awaiting: el.dataset.awaitingResult,
          resultText: el.querySelector('.tool-result')?.textContent || '',
        }));
        return { compactSteps, verboseTools };
      }, { helpers, updates });

      assert.equal(summary.compactSteps.length, 2);
      assert.equal(summary.compactSteps[0].callId, 'call_one');
      assert.equal(summary.compactSteps[0].active, false);
      assert.equal(summary.compactSteps[0].fail, true);
      assert.match(summary.compactSteps[0].resultText, /HTTP 502 from fail/);
      assert.equal(summary.compactSteps[1].callId, 'call_two');
      assert.equal(summary.compactSteps[1].active, false);
      assert.equal(summary.compactSteps[1].check, true);
      assert.match(summary.compactSteps[1].resultText, /OK from two/);

      assert.equal(summary.verboseTools.length, 2);
      assert.equal(summary.verboseTools[0].callId, 'call_one');
      assert.equal(summary.verboseTools[0].awaiting, 'false');
      assert.match(summary.verboseTools[0].resultText, /HTTP 502 from fail/);
      assert.equal(summary.verboseTools[1].callId, 'call_two');
      assert.equal(summary.verboseTools[1].awaiting, 'false');
      assert.match(summary.verboseTools[1].resultText, /OK from two/);
    } finally {
      await browser.close();
    }
  });

  if (build === 'chrome') {
    test('chrome: _executeParallelSafeSpan preserves _maybePromoteChromeProtectedGalleryResult and _attachImage ordering', async () => {
      const agentUrl = pathToFileURL(path.join(ROOT, 'src/chrome/src/agent/agent.js')).href;
      const { Agent } = await import(agentUrl);

      const agent = new Agent({ provider: { model: 'gpt-4o', chat: async () => ({ content: '' }) } });
      agent._currentUrl = async () => 'https://chromewebstore.google.com/detail/sample';
      agent._skipPermissionGate = true;
      agent._refreshPageFeedbackForCall = async () => false;
      agent._hasPendingSteering = () => false;
      agent.executeTool = async (_t, _n, args) => ({
        success: false,
        error: `Could not access ${args.url}`,
      });
      const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      let promoteCalls = 0;
      agent._maybePromoteChromeProtectedGalleryResult = async (_tabId, _fnName, args, result) => {
        promoteCalls += 1;
        if (!args.url.endsWith('/2')) return result;
        return {
          ...result,
          errorCode: 'chrome_protected_page',
          protectedPage: 'chrome-web-store-gallery',
          protectedPageConfirmed: true,
          visualFallbackSucceeded: true,
          _attachImage: fakePng,
        };
      };

      const updates = [];
      const messages = [];
      const calls = [
        { id: 'pg1', function: { name: 'fetch_url', arguments: '{"url":"https://chromewebstore.google.com/detail/1"}' } },
        { id: 'pg2', function: { name: 'fetch_url', arguments: '{"url":"https://chromewebstore.google.com/detail/2"}' } },
        { id: 'pg3', function: { name: 'click_ax', arguments: '{"ref_id":"ref_1"}' } },
      ];
      const out = await agent._executeToolBatchInner(
        401,
        calls,
        messages,
        (type, data) => updates.push({ type, data }),
        { model: 'gpt-4o' },
        '',
        new Set(['fetch_url', 'click_ax', 'done']),
        1,
        {},
        null,
        { active: null },
      );

      assert.equal(promoteCalls, 2);
      assert.equal(out.action, 'deliver');
      assert.equal(out.status, 'chrome_protected_page_visual_fallback');

      const toolIdxs = messages.map((m, i) => (m.role === 'tool' ? i : -1)).filter(i => i >= 0);
      assert.deepEqual(
        toolIdxs.map(i => messages[i].tool_call_id),
        ['pg1', 'pg2', 'pg3'],
        'all sibling tool calls (including trailing skipped call) must receive role:tool before user attachments',
      );
      assert.match(messages[toolIdxs[1]].content, /\[TRUSTED RUNTIME ROUTING: Chrome blocks extension DOM\/debugger access on this Chrome Web Store page/);
      assert.equal(JSON.parse(messages[toolIdxs[2]].content).skipped, true);

      const userIdx = messages.findIndex(m => m.role === 'user');
      assert.ok(userIdx > toolIdxs[2], 'attached screenshot user message must come AFTER all role:tool messages');
      assert.match(messages[userIdx].content[0].text, /\[UNTRUSTED SCREENSHOT/);
      assert.equal(messages[userIdx].content[1].image_url.url, fakePng);
      assert.ok(updates.some(u => u.type === 'warning' && /Chrome-protected Web Store page detected/.test(u.data?.message || '')));
    });
  }
}
