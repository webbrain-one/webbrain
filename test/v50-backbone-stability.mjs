// Regression coverage for the v50 decision-backbone stability fixes (Dec 2026
// Discord forum traces): focused-editor certification on deep split panes,
// bound browser_batch retention, auto-mode grace/research intent, remote
// decision concurrency + 429 cooldown, external-source gating of the vision
// router, and Stage-2 compose escalation guidance.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storage = {};
const area = { get: async () => ({ ...storage }), set: async values => Object.assign(storage, values) };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: x => x, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: 'https://example.com/' }), sendMessage: async () => ({}) },
};

test('backbone stability shared modules stay byte-identical across Chrome and Firefox', () => {
  for (const rel of ['src/agent/page-feedback-policy.js', 'src/agent/page-feedback.js', 'src/content/page-monitor.js', 'src/agent/auto-mode.js']) {
    const a = readFileSync(path.join(ROOT, 'src/chrome', rel));
    const b = readFileSync(path.join(ROOT, 'src/firefox', rel));
    assert.equal(Buffer.compare(a, b), 0, `${rel} must match byte-for-byte`);
  }
});

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const toolDef = name => ({ type: 'function', function: { name, parameters: { type: 'object', properties: {} } } });

for (const build of ['chrome', 'firefox']) {
  const { pageFeedbackCallPolicy, canRetainPageFeedbackCalls } = await import(`../src/${build}/src/agent/page-feedback-policy.js`);
  const autoMode = await import(`../src/${build}/src/agent/auto-mode.js`);
  const { STAGE2_ESCALATIONS } = await import(`../src/${build}/src/agent/decision-router.js`);
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const newAgent = (provider = { name: 'test', model: 'active-model', config: {} }) =>
    new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });

  // ─── P0-1: bound browser_batch survives passive churn ─────────────────────
  const page = {
    success: true,
    pageContent: 'region "Forum" [ref_1]\n form "New post" [ref_2]\n  textbox "Post Title" [ref_3] value=""\n'
      + '  textbox "Message" [ref_4] value=""\n  button "Post" [ref_5] type="button"\nregion "Rail" [ref_6]\n text "3 online"',
  };
  const passive = [{ kind: 'dom', source: 'page', frameId: 0, target: 'span#online' }];
  const bound = { url: 'https://discord.com/channels/1/2', page,
    actionBinding: { snapshotToken: 'private-snapshot', runToken: 'private-run', documentToken: 'private-doc', focusedTargetAvailable: true } };
  const batch = actions => ({ function: { name: 'browser_batch', arguments: JSON.stringify({ actions }) } });

  test(`${build}: a browser_batch of certified bound actions is a bound_target batch and survives passive churn`, () => {
    const actions = [
      { name: 'type_text', input: { text: 'Release notes' } },
      { name: 'click_ax', input: { ref_id: 'ref_4' } },
      { name: 'type_ax', input: { ref_id: 'ref_4', text: 'Body text' } },
      { name: 'get_accessibility_tree', input: {} },
    ];
    assert.deepEqual(pageFeedbackCallPolicy('browser_batch', { actions }, bound, page), { kind: 'bound_target', batch: true });
    assert.equal(canRetainPageFeedbackCalls([batch(actions)], bound, page, passive), true);
  });

  test(`${build}: bound batches keep every fence: no snapshot, unsafe children, extra selectorless input or user input`, () => {
    const ok = [{ name: 'click_ax', input: { ref_id: 'ref_4' } }];
    // Without a private snapshot nothing certifies the batch.
    assert.notEqual(pageFeedbackCallPolicy('browser_batch', { actions: ok }, { page }, page).kind, 'bound_target');
    for (const actions of [
      [{ name: 'click', input: { x: 10, y: 10 } }],
      [{ name: 'click_ax', input: { ref_id: 'ref_4' } }, { name: 'execute_js', input: { code: 'post()' } }],
      [{ name: 'click_ax', input: { ref_id: 'ref_4' } }, { name: 'type_text', input: { text: 'late focus input' } }],
      [{ name: 'type_text', input: { text: 'a' } }, { name: 'press_keys', input: { keys: 'Enter' } }],
      [{ name: 'browser_batch', input: { actions: ok } }],
      [{ name: 'get_accessibility_tree', input: {} }, { name: 'click_ax', input: { ref_id: 'ref_4' } }],
      [{ name: 'click_ax', input: { ref_id: 'ref_4' }, extra: true }],
    ]) {
      assert.notEqual(pageFeedbackCallPolicy('browser_batch', { actions }, bound, page).kind, 'bound_target', JSON.stringify(actions));
      assert.equal(canRetainPageFeedbackCalls([batch(actions)], bound, page, passive), false, JSON.stringify(actions));
    }
    assert.equal(canRetainPageFeedbackCalls([batch(ok)], bound, page, [{ kind: 'input', source: 'user', frameId: 0 }]), false,
      'A human gesture still supersedes a bound batch');
  });

  // ─── P0-2: auto-mode grace and research intent ─────────────────────────────
  test(`${build}: remote decision providers get the longer auto-mode route grace`, async t => {
    assert.equal(autoMode.AUTO_MODE_ROUTE_GRACE_MS, 250);
    assert.equal(autoMode.AUTO_MODE_REMOTE_ROUTE_GRACE_MS, 1200);
    const agent = newAgent();
    for (const [settings, expected] of [
      [null, 250],
      [{ decisionConfig: { enabled: false, provider: 'typesafe' } }, 250],
      [{ decisionConfig: { enabled: true, provider: 'webgpu_d1' } }, 250],
      [{ decisionConfig: { enabled: true, provider: 'local' } }, 250],
      [{ decisionConfig: { enabled: true, provider: 'typesafe' } }, 1200],
      [{ decisionConfig: { enabled: true, provider: 'compass' } }, 1200],
      [{ decisionConfig: { enabled: true, provider: 'openrouter' } }, 1200],
    ]) {
      agent._jevSettings = async () => settings;
      assert.equal(await agent._autoModeRouteGraceMs(1), expected, JSON.stringify(settings));
    }
    agent._jevSettings = async () => null;
    assert.equal(await agent._autoModeRouteGraceMs(1, true), 2500);
    agent._jevSettings = () => new Promise(() => {});
    t.mock.timers.enable({ apis: ['setTimeout'] });
    for (const probe of [false, true]) {
      const grace = agent._autoModeRouteGraceMs(1, probe);
      t.mock.timers.tick(50);
      assert.equal(await grace, 250, 'a hung settings read falls back to the short grace');
    }
    agent._jevSettings = async () => { throw new Error('storage down'); };
    assert.equal(await agent._autoModeRouteGraceMs(1), 250);
  });

  test(`${build}: an accepted Ask→Act hand-off carries research_intent to the restarted run`, async () => {
    const agent = newAgent();
    const request = 'Read https://a.example/x and https://b.example/y then post a summary in this forum';
    const asked = [];
    agent._autoModeTurnCorrections = () => [];
    agent._semanticDecision = async (_tab, kind, _q, options) => {
      asked.push({ kind, alongside: options.alongside });
      return { choice: 'act', evidence: '', source: 'decision_model',
        alongside: { plan_need: null, research_intent: 'multi_source_parallel' } };
    };
    const calls = [{ function: { name: 'request_action_mode', arguments: JSON.stringify({ mode: 'act', evidence: request }) } }];
    const result = await agent._autoModeEscalation(1, calls, { role: 'user', content: request, webbrainUserAuthoredText: request },
      { name: 'test', model: 'active-model', config: {} }, null, []);
    assert.deepEqual(asked[0].alongside, ['plan_need', 'research_intent']);
    assert.equal(result.accepted?.mode, 'act', JSON.stringify(result));
    assert.equal(result.accepted.researchIntent, 'multi_source_parallel');
  });

  test(`${build}: the read-scope fast classifier reads the user's text, never a multimodal content array`, async () => {
    const agent = newAgent();
    const seen = [];
    agent._readCompletenessNeedsScopeClassification = () => true;
    agent._armReadCompletenessFromPlan = () => {};
    agent._jevClassify = async (_tab, _q, _choices, context) => { seen.push(context.task); return 'none'; };
    const info = { tabUrl: 'https://example.com/', tabTitle: 'Example' };
    const multimodal = { role: 'user', content: [{ type: 'text', text: '[Trusted runtime context]\nX\n[/Trusted runtime context]\n\nSummarize this thread' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } }] };
    await agent._runReadScopeClassifier(1, { ...multimodal, webbrainUserAuthoredText: 'Summarize this thread' }, () => {}, null, null, '', info);
    await agent._runReadScopeClassifier(1, multimodal, () => {}, null, null, '', info);
    await agent._runReadScopeClassifier(1, 'Plain request', () => {}, null, null, '', info);
    assert.equal(seen[0], 'Summarize this thread');
    assert.equal(typeof seen[1], 'string');
    assert.match(seen[1], /Summarize this thread/);
    assert.doesNotMatch(seen[1], /image_url|base64/);
    assert.equal(seen[2], 'Plain request');
  });

  // ─── P1-1: remote decision concurrency, priority and 429 cooldown ─────────
  test(`${build}: remote decision slots cap at three and grant foreground waiters before low-priority ones`, async () => {
    const agent = newAgent();
    const remote = { provider: 'typesafe' };
    const held = await Promise.all([0, 1, 2].map(() => agent._acquireRemoteSystemOneSlot(remote, {}, null)));
    assert.equal(agent._systemOneRemoteInFlight, 3);
    const order = [];
    const low = agent._acquireRemoteSystemOneSlot(remote, { lowPriority: true }, null).then(release => { order.push('low'); return release; });
    const bg = agent._acquireRemoteSystemOneSlot(remote, { background: true }, null).then(release => { order.push('background'); return release; });
    const fg = agent._acquireRemoteSystemOneSlot(remote, {}, null).then(release => { order.push('foreground'); return release; });
    await tick();
    assert.deepEqual(order, []);
    held[0](); held[0]();
    await tick();
    assert.deepEqual(order, ['foreground'], 'a released slot goes to the foreground waiter, and a double release frees nothing more');
    held[1]();
    await tick();
    assert.deepEqual(order, ['foreground', 'low']);
    (await fg)(); (await low)(); held[2]();
    (await bg)();
    await tick();
    assert.equal(agent._systemOneRemoteInFlight, 0);
    assert.equal(agent._systemOneRemoteQueue.length, 0);
    // In-browser decision models never queue.
    for (const cfg of [{ provider: 'webgpu_d1' }, { provider: 'webgpu_chat' }, { provider: 'local', local: true }, null]) {
      const release = await agent._acquireRemoteSystemOneSlot(cfg, {}, null);
      release();
      assert.equal(agent._systemOneRemoteInFlight, 0);
    }
  });

  test(`${build}: an aborted waiter leaves the remote decision queue`, async () => {
    const agent = newAgent();
    const remote = { provider: 'typesafe' };
    const held = await Promise.all([0, 1, 2].map(() => agent._acquireRemoteSystemOneSlot(remote, {}, null)));
    const controller = new AbortController();
    const waiting = agent._acquireRemoteSystemOneSlot(remote, {}, controller.signal);
    controller.abort();
    await assert.rejects(waiting, { name: 'AbortError' });
    assert.equal(agent._systemOneRemoteQueue.length, 0);
    held.forEach(release => release());
    assert.equal(agent._systemOneRemoteInFlight, 0);
  });

  test(`${build}: an HTTP 429 from the decision service starts a cooldown and frees its slot`, async () => {
    const agent = newAgent();
    const limited = Object.assign(new Error('Too Many Requests'), { status: 429 });
    await assert.rejects(agent.evaluateSystemOne(1, { evaluate: async () => { throw limited; } }, { config: { provider: 'typesafe' } }), limited);
    assert.ok(agent._systemOneRateLimitedUntil > Date.now());
    assert.equal(agent._systemOneRemoteInFlight, 0);
    const other = new Error('boom');
    agent._systemOneRateLimitedUntil = 0;
    await assert.rejects(agent.evaluateSystemOne(1, { evaluate: async () => { throw other; } }, { config: { provider: 'typesafe' } }), other);
    assert.equal(agent._systemOneRateLimitedUntil, 0, 'only a rate limit starts the cooldown');
  });

  test(`${build}: caption pre-reads are capped, sequential, low priority and paused during a cooldown`, async () => {
    const agent = newAgent();
    const reads = [];
    agent._readPageTexts = async (_tab, kind, texts, _ctx, options) => { reads.push({ kind, count: texts.length, options }); };
    const content = Array.from({ length: 40 }, (_, i) => ` button "Caption ${i}" [ref_${i}]`).join('\n');
    agent._systemOneRateLimitedUntil = Date.now() + 5000;
    agent._preReadControlCaptions(1, content, 'https://example.com/');
    await tick();
    assert.equal(reads.length, 0);
    agent._systemOneRateLimitedUntil = 0;
    agent._preReadControlCaptions(1, content, 'https://example.com/');
    await tick();
    assert.equal(reads.length, 1);
    assert.equal(reads[0].kind, 'control_effect');
    assert.equal(reads[0].count, 16);
    assert.equal(reads[0].options.mainModel, false);
    assert.equal(reads[0].options.maxDecisionConcurrency, 1);
    assert.equal(reads[0].options.lowPriority, true);
  });

  test(`${build}: control-effect readings no model answered are not re-asked on every click`, async () => {
    const agent = newAgent();
    const options = [];
    agent._readPageTexts = async (_tab, _kind, _texts, _ctx, opts) => { options.push(opts); };
    agent._joinBackgroundPageTextReads = async () => {};
    await agent._readControlEffect(1, 'Post');
    await agent._readControlEffects(1, ['Post', 'Cancel']);
    for (const opts of options) assert.equal(opts.retryUnansweredAfterMs, 30_000);
  });

  test(`${build}: overlapping foreground probes share only identical captions in the same observation`, async () => {
    const agent = newAgent();
    let release;
    const held = new Promise(resolve => { release = resolve; });
    const reads = [];
    agent._pageFeedbackRuns = new Map([[1, { modelState: {} }]]);
    agent._readPageTexts = async (_tab, _kind, texts) => { reads.push(texts); await held; };
    const one = agent._readControlEffect(1, '  Merge   request');
    const two = agent._readControlEffects(1, ['Merge request', 'Confirm merge']);
    const three = agent._readControlEffect(1, 'Confirm merge');
    await tick();
    assert.deepEqual(reads, [['Merge request'], ['Confirm merge']]);
    agent._pageFeedbackRuns.get(1).modelState = {};
    const four = agent._readControlEffect(1, 'Confirm merge');
    release();
    await Promise.all([one, two, three, four]);
    assert.deepEqual(reads[2], ['Confirm merge']);
    assert.equal(agent._foregroundCaptionReads.size, 0);
  });

  test(`${build}: visible submit controls get a slot even after sixteen navigation controls`, async () => {
    const agent = newAgent();
    const reads = [];
    agent._readPageTexts = async (_tab, _kind, texts) => { reads.push(texts); };
    const tree = Array.from({ length: 32 }, (_, i) => `button "Item ${i}" [ref_${i}]`).join('\n');
    agent._preReadControlCaptions(1, tree + '\nbutton "Save" [ref_40] type="submit"');
    await tick();
    assert.equal(reads[0].length, 16);
    assert.equal(reads[0][0], 'Save');
  });

  test(`${build}: a submit probe joins its parallel caption read and keeps a new caption independent`, async () => {
    const agent = newAgent();
    const calls = [];
    let release;
    const held = new Promise(resolve => { release = resolve; });
    agent._semanticDecisions = async (_tab, _kind, { items }, opts) => {
      calls.push({ captions: items.map(i => i.text), main: opts.mainModel });
      if (!opts.mainModel) await held;
      return items.map(item => ({ choice: item.text === 'Confirm merge' ? 'commit' : 'view' }));
    };
    agent._preReadControlCaptions(1, 'button "Confirm merge" [ref_1]');
    const pending = agent._readControlEffects(1, ['Confirm   merge', 'Cancel']);
    await tick();
    assert.equal(calls.length, 1);
    release();
    await pending;
    assert.deepEqual(calls, [
      { captions: ['Confirm merge'], main: false },
      { captions: ['Cancel'], main: true },
    ]);
    assert.deepEqual(agent._controlEffectReadingsForProbe(), { 'Confirm merge': 'commit', Cancel: 'view' });
  });

  test(`${build}: caption attempts evict the oldest entry when a long run reaches its cap`, async () => {
    const agent = newAgent();
    const attempts = new Map(Array.from({ length: 512 }, (_, i) => ['ce:Button ' + i, {}]));
    agent._preReadAttemptedCaptions = new Map([[1, attempts]]);
    agent._semanticDecisions = async () => [{ choice: 'view' }];
    agent._preReadControlCaptions(1, 'button "Details" [ref_1]');
    await tick();
    assert.equal(attempts.size, 512);
    assert.equal(attempts.has('ce:Button 0'), false);
    assert.ok(attempts.has('ce:Details'));
  });

  test(`${build}: a stalled pre-read cannot hold a click or overwrite its foreground verdict`, { timeout: 5000 }, async () => {
    const agent = newAgent();
    let release, signal;
    const held = new Promise(resolve => { release = resolve; });
    agent._semanticDecisions = async (_tab, _kind, _items, opts) => {
      if (opts.mainModel) return [{ choice: 'commit' }];
      signal = opts.background.signal;
      await held;
      return [{ choice: 'view' }];
    };
    agent._preReadControlCaptions(1, 'button "Save" [ref_1]');
    await agent._readControlEffects(1, ['Save']);
    assert.equal(signal.aborted, true);
    release();
    await tick();
    assert.equal(agent._controlEffectReading('Save'), 'commit');
  });

  test(`${build}: recent same-run low confidence sends only the requested label to the active fallback`, async () => {
    for (const scenario of ['same', 'different model', 'new run', 'provider error', 'timeout', 'invalid evidence']) {
      const provider = { name: 'mock', model: 'webbrain-cloud 1.0', config: { providerName: 'webbrain-cloud' }, chat: async () => {} };
      const agent = newAgent(provider);
      const config = { provider: 'compass', model: 'decision' };
      agent._jevSettings = async () => ({ decisionConfig: config });
      let decisions = 0;
      const mains = [];
      agent.evaluateSystemOne = async () => {
        decisions++;
        if (scenario === 'timeout' && decisions === 1) throw new Error('request timed out');
        if (scenario === 'provider error' && decisions === 1) throw new Error('unavailable');
        const unsure = { type: 'choice', choice: 'view', confidence: 0.52, probabilities: { view: 0.52 } };
        return { answers: { item_0: unsure, item_1: unsure } };
      };
      agent._chatWithCostAllowance = async (_provider, messages, opts) => {
        mains.push({ body: JSON.stringify(messages.slice(1)), effort: opts.extraBody?.reasoning_effort });
        const entry = scenario === 'invalid evidence'
          ? { item: 0, choice: 'view', evidence: 'Wrong button' }
          : { item: 0, choice: 'commit', evidence: 'Save changes' };
        return { content: JSON.stringify({ answers: [entry] }) };
      };
      agent._preReadControlCaptions(1, 'button "Save changes" [ref_1]\nbutton "Extra caption" [ref_2]');
      await tick();
      assert.equal(decisions, 1);
      assert.equal(mains.length, 0, 'decision-only background read');
      assert.equal(agent._controlEffectReading('Save changes'), null);
      if (scenario === 'different model') config.model = 'new-decision';
      if (scenario === 'new run') agent._preReadAttemptedCaptions.delete(1);
      const timings = {};
      agent._predispatchTimings = new Map([[1, timings]]);
      await agent._readControlEffects(1, ['Save changes']);
      assert.ok(timings.submitCaptionMainMs >= 0);
      assert.equal('submitCaptionDecisionMs' in timings, decisions === 2);
      assert.equal(decisions, ['same', 'timeout', 'invalid evidence'].includes(scenario) ? 1 : 2, scenario);
      assert.equal(mains.length, 1, scenario);
      assert.equal(mains[0].effort, 'low');
      assert.match(mains[0].body, /Save changes/);
      assert.doesNotMatch(mains[0].body, /Extra caption/);
      assert.equal(agent._controlEffectReading('Save changes'), scenario === 'invalid evidence' ? null : 'commit');
    }
  });

  test(`${build}: a stopped caption read cannot publish its late result or launch a fallback`, async () => {
    const agent = newAgent();
    let release, signal;
    const held = new Promise(resolve => { release = resolve; });
    agent._semanticDecisions = async (_tab, _kind, _items, opts) => {
      signal = opts.background.signal;
      await held;
      return [{ choice: 'view' }];
    };
    agent._preReadControlCaptions(1, 'button "Stop" [ref_1]');
    await agent._settleSocialPublicationBackground(1);
    assert.ok(signal.aborted);
    release();
    await tick();
    assert.equal(agent._controlEffectReading('Stop'), null);
    assert.equal(agent._socialPublicationBackgroundRuns.has(1), false);
  });

  test(`${build}: semantic questions ask without thinking and fall back when a relay rejects the switch`, async () => {
    const agent = newAgent();
    const seen = [];
    agent._chatWithCostAllowance = async (_provider, _messages, options) => {
      seen.push(options);
      if (options.extraBody) throw new Error('400: unsupported parameter: thinking');
      return { content: '{}' };
    };
    const anthropic = { name: 'anthropic', model: 'claude', config: { providerName: 'anthropic', model: 'claude' } };
    await agent._chatSemanticNoThink(anthropic, [], { maxTokens: 512 }, null, {});
    assert.equal(seen.length, 2);
    assert.deepEqual(seen[0].extraBody.thinking, { type: 'disabled' });
    assert.equal(seen[1].extraBody, undefined);
    assert.equal(seen[1].temperature, 0);
    agent._chatWithCostAllowance = async () => { throw new Error('500 upstream'); };
    await assert.rejects(agent._chatSemanticNoThink(anthropic, [], { maxTokens: 512 }, null, {}), /500 upstream/,
      'unrelated failures are not retried');
  });

  // ─── P1-2: vision router gating and Stage-2 guidance ───────────────────────
  test(`${build}: the vision router defers to the main model while a routed external source URL is unread`, () => {
    const agent = newAgent();
    const task = 'Read https://github.com/acme/tool and post a showcase entry about it in this forum.';
    const here = 'https://discord.com/channels/1/2';
    const allowed = new Set(['fetch_url', 'click_at']);
    const routed = { modeRoute: { researchIntent: 'single_source' } };
    assert.equal(agent._visionHasUnreadExternalSource(task, [], here, allowed, routed), true);
    assert.equal(agent._visionHasUnreadExternalSource('Go to https://composer.example/draft and type hello', [], here, allowed, {}), false,
      'plain navigation URLs without research_intent keep vision active on the source page');
    assert.equal(agent._visionHasUnreadExternalSource(task, [], here, allowed, { modeRoute: { researchIntent: 'none' } }), false);
    assert.equal(agent._visionHasUnreadExternalSource('Post hello in https://discord.com/channels/1/2', [], here, allowed, routed), false,
      'a URL of the current site is not an external source');
    assert.equal(agent._visionHasUnreadExternalSource(task, [], here, new Set(['click_at', 'navigate']), routed), false,
      'without fetch_url/research_url there is nothing to defer for');
    const read = (ok) => [
      { role: 'assistant', tool_calls: [{ id: 'f1', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://github.com/acme/tool' }) } }] },
      { role: 'tool', tool_call_id: 'f1', content: JSON.stringify({ success: ok, text: 'readme' }) },
    ];
    assert.equal(agent._visionHasUnreadExternalSource(task, read(false), here, allowed, routed), true, 'a failed read does not count');
    assert.equal(agent._visionHasUnreadExternalSource(task, read(true), here, allowed, routed), false);
    // Multi-URL on the same host stays pending until every distinct path is read.
    const multiSameHost = 'Compare https://github.com/acme/one and https://github.com/acme/two and post the winner.';
    const multiRoute = { modeRoute: { researchIntent: 'multi_source_parallel' } };
    const oneRead = [
      { role: 'assistant', tool_calls: [{ id: 'f1', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://github.com/acme/one' }) } }] },
      { role: 'tool', tool_call_id: 'f1', content: JSON.stringify({ success: true, text: 'one' }) },
    ];
    assert.equal(agent._visionHasUnreadExternalSource(multiSameHost, oneRead, here, allowed, multiRoute), true);
    const bothRead = [
      ...oneRead,
      { role: 'assistant', tool_calls: [{ id: 'f2', function: { name: 'fetch_url', arguments: JSON.stringify({ url: 'https://github.com/acme/two' }) } }] },
      { role: 'tool', tool_call_id: 'f2', content: JSON.stringify({ success: true, text: 'two' }) },
    ];
    assert.equal(agent._visionHasUnreadExternalSource(multiSameHost, bothRead, here, allowed, multiRoute), false);
  });

  test(`${build}: initial viewport resize waits for the actual route and preserves interruption fences`, async () => {
    const tab = 7;
    const allowed = new Set(['click_at', 'get_accessibility_tree']);
    for (const scenario of ['vision', 'override', 'ax', 'user', 'unknown_navigation', 'pending', 'steer']) {
      const agent = newAgent();
      const run = { kind: 'interactive', events: new Map(), revision: 0 };
      agent.currentRunId.set(tab, 'test-initial-resize');
      agent._pageFeedbackRuns = new Map([[tab, run]]);
      let providerReady = scenario !== 'override';
      agent._visionRunState = (_tab, mode) => ({ active: providerReady && scenario !== 'ax' && (mode || agent._effectiveRunMode(tab)) === 'act' });
      const events = [];
      agent.recordSystemOneVerdict = (_tab, event) => events.push(event);
      let settingsReads = 0;
      agent._jevSettings = async () => {
        settingsReads++;
        return { decisionConfig: { enabled: true, features: { browser: true }, capabilities: { images: true } } };
      };
      agent._visionLatestDecisionFrame = async () => null;
      // A mode override can land while the provider is still starting up.
      if (scenario === 'override') agent._runModeOverrides.set(tab, 'act');
      agent._queuePageFeedback(tab, { kind: 'activity', source: 'page', frameId: 0 });
      agent._queuePageFeedback(tab, { kind: 'resize', source: 'unknown', frameId: 0 });
      providerReady = true;
      if (scenario === 'user') agent._queuePageFeedback(tab, { kind: 'scroll', source: 'user', frameId: 0 });
      if (scenario === 'unknown_navigation') agent._queuePageFeedback(tab, { kind: 'navigation', source: 'unknown', frameId: 0 });
      if (scenario === 'steer') agent._steeringRuns.set(tab, { acceptedIds: new Set(['accepted']) });
      if (scenario !== 'pending') run.events.clear();
      agent._runModeOverrides.set(tab, 'act');
      const result = await agent._maybeJevFastTurn(tab, 'Read the current form', [], 'act', allowed, {}, null, { v50AxRouter: true });
      assert.equal(result, null);
      assert.equal(settingsReads, ['vision', 'override'].includes(scenario) ? 1 : 0, scenario);
      assert.equal(events.at(-1)?.reason, {
        vision: 'no_decision_frame', override: 'no_decision_frame', ax: 'initial_viewport_resize', user: 'page_interruption',
        unknown_navigation: 'page_interruption', pending: 'pending_intervention', steer: 'steering_accepted',
      }[scenario], scenario);
    }
  });

  test(`${build}: new frames and page style changes never release user or ambiguous interventions`, () => {
    const tab = 7;
    for (const event of [
      { kind: 'activity', source: 'user' },
      { kind: 'scroll', source: 'user' },
      { kind: 'resize', source: 'user' },
      { kind: 'navigation', source: 'unknown' },
      { kind: 'dom', source: 'unknown', target: 'style#theme' },
      { kind: 'dom', source: 'page', target: 'base' },
      { kind: 'dom', source: 'page', target: 'link#next' },
    ]) {
      const agent = newAgent();
      const run = { kind: 'interactive', events: new Map(), revision: 0 };
      const screen = { keyframe: {}, epoch: 1, updateSeq: 1 };
      agent._pageFeedbackRuns = new Map([[tab, run]]);
      agent._visionSessions.set(tab, screen);
      agent._visionRunState = () => ({ active: true });
      agent._queuePageFeedback(tab, { frameId: 0, ...event });
      run.events.clear();
      agent._queuePageFeedback(tab, { frameId: 0, kind: 'dom', source: 'page', target: 'style#theme' });
      run.events.clear();
      screen.epoch++;
      assert.equal(agent._jevBrowserInterruption(tab, true), 'page_interruption', JSON.stringify(event));
    }
  });

  test(`${build}: a disabled backbone reports its origin once without reading settings or sending a decision`, async () => {
    const agent = newAgent();
    const tab = 7;
    const events = [];
    agent.currentRunId.set(tab, 'test-disabled');
    agent._pageFeedbackRuns = new Map([[tab, { events: new Map() }]]);
    agent._visionRunState = () => ({ active: true });
    agent._jevSettings = async () => assert.fail('disabled backbone read decision settings');
    agent.recordSystemOneVerdict = (_tab, event) => events.push(event);
    for (const choice of ['composer_off', 'composer_off', 'default_off']) {
      assert.equal(await agent._maybeJevFastTurn(tab, 'Finish the form', [], 'act', new Set(), {}, null,
        { v50AxRouter: false, browserDecisionPreference: choice }), null);
    }
    assert.deepEqual(events.map(({ phase, decision, reason, protocol, preference }) => [phase, decision, reason, protocol, preference]), [
      ['browser_decision_gate', 'skip', 'backbone_off', 'vision', 'composer_off'],
      ['browser_decision_gate', 'skip', 'backbone_off', 'vision', 'default_off'],
    ]);
  });

  test(`${build}: browser decision eligibility reports disabled settings without including their values`, async t => {
    const { browserDecisionRunOptions } = await import(`../src/${build}/src/agent/decision-config.js`);
    const agent = newAgent();
    agent.currentRunId.set(7, 'test-settings');
    agent._pageFeedbackRuns = new Map([[7, { events: new Map() }]]);
    agent._visionRunState = () => ({ active: true });
    const events = [];
    agent.recordSystemOneVerdict = (_tab, event) => events.push(event);
    let stored = {};
    t.mock.method(area, 'get', async () => stored);
    for (const [settings, preference, reason] of [
      [null, 'settings_unavailable', 'backbone_off'],
      [{}, 'default_off', 'backbone_off'],
      [{ decisionMode: 'off' }, 'settings_off', 'backbone_off'],
      [{ decisionMode: 'on', systemOneFastBrowser: true, v50DecisionBackbone: false }, 'composer_off', 'backbone_off'],
      [{ v50DecisionBackbone: true, decisionMode: 'off' }, 'composer_on', 'decision_mode_off'],
      [{ v50DecisionBackbone: true, decisionMode: 'on', decisionProvider: 'typesafe', typesafeApiKey: 'private-test-key', systemOneFastBrowser: false }, 'composer_on', 'decision_feature_off'],
      [{ decisionMode: 'on', decisionProvider: 'typesafe', systemOneFastBrowser: true }, 'settings_on', 'decision_provider_unavailable'],
    ]) {
      stored = settings;
      await agent._maybeJevFastTurn(7, 'Open the form', [], 'act', new Set(), {}, null, browserDecisionRunOptions(settings));
      assert.equal(events.at(-1).reason, reason);
      assert.equal(events.at(-1).preference, preference);
      assert.equal(JSON.stringify(events).includes('private-test-key'), false);
    }
  });

  test(`${build}: the vision and AX routers skip during a decision cooldown and for unread external sources`, async () => {
    const agent = newAgent();
    const verdicts = [];
    agent.recordSystemOneVerdict = (_tab, verdict) => verdicts.push(verdict);
    agent._jevSettings = async () => ({ decisionConfig: { enabled: true, features: { browser: true }, capabilities: { images: true } } });
    const allowed = new Set(['click_at', 'fetch_url', 'get_accessibility_tree']);
    agent._systemOneRateLimitedUntil = Date.now() + 5000;
    assert.equal(await agent._maybeV50VisionDecisionTurn(1, 'Click New Post', [], 'act', allowed, {}, null), null);
    assert.equal(verdicts.at(-1).reason, 'rate_limit_cooldown');
    assert.equal(await agent._maybeJevFastTurn(1, 'Click New Post', [], 'act', allowed, {}, null), null);
    assert.equal(verdicts.at(-1).reason, 'rate_limit_cooldown');
    agent._systemOneRateLimitedUntil = 0;
    agent._visionSessions = new Map([[1, { keyframe: { url: 'https://discord.com/channels/1/2' } }]]);
    assert.equal(await agent._maybeV50VisionDecisionTurn(1, 'Summarize https://github.com/acme/tool in a new post', [], 'act', allowed, {}, null,
      { modeRoute: { researchIntent: 'single_source' } }), null);
    assert.equal(verdicts.at(-1).reason, 'external_source_pending');
    // The composer's lightning switch still wins over everything, and clears any stale lastEscalation.
    agent._jevSessions = new Map([[1, { lastEscalation: { stage2: STAGE2_ESCALATIONS.LLM_COMPOSE_VALUES, reason: 'stale' } }]]);
    verdicts.length = 0;
    assert.equal(await agent._maybeJevFastTurn(1, 'Click New Post', [], 'act', allowed, {}, null, { v50AxRouter: false }), null);
    assert.equal(agent._jevSessions.get(1).lastEscalation, null);
  });

  test(`${build}: Stage-2 direct typing requires the same live focused receiver when monitoring is available`, () => {
    const agent = newAgent();
    const frame = { token: 'document', id: 'frame' };
    const binding = { runToken: 'run', documentToken: 'document', snapshotToken: 'snapshot', focusedTargetAvailable: false };
    const state = { token: 'run', url: 'https://example.com/', frames: new Map([[0, frame]]), steeringRevision: 0, actionBinding: binding };
    const run = { token: 'run', url: state.url, frames: new Map(state.frames), modelState: state, events: new Map() };
    agent._pageFeedbackRuns = new Map([[1, run]]);
    const escalation = { stage2: STAGE2_ESCALATIONS.LLM_COMPOSE_VALUES, reason: 'focused_empty_textbox', focusSnapshotToken: 'snapshot' };
    const hint = (tool = 'type_text', e = escalation) => agent._stage2EscalationGuidance(1, e, [toolDef(tool)], [], true).hint;
    const explicitTarget = value => {
      assert.match(value, /target that editor explicitly/);
      assert.match(value, /fresh observation/);
      assert.doesNotMatch(value, /already focused|directly with type_text/);
    };
    explicitTarget(hint());
    binding.focusedTargetAvailable = true;
    assert.match(hint(), /directly with type_text/);
    explicitTarget(hint('type_ax'));
    assert.equal(hint('done'), '');
    explicitTarget(hint('type_text', { ...escalation, focusSnapshotToken: 'older-snapshot' }));
    run.frames.set(0, { token: 'new-document', id: 'frame' });
    explicitTarget(hint());
    run.frames.set(0, frame);
    run.events.set('click', { kind: 'click', source: 'user' });
    explicitTarget(hint());
    agent._pageFeedbackRuns.clear();
    explicitTarget(hint());
    assert.match(hint('type_text', { ...escalation, focusSnapshotToken: undefined }), /directly with type_text/);
  });

  test(`${build}: a Stage-2 compose escalation is consumed once and narrows peripheral tools`, () => {
    const agent = newAgent();
    agent._jevSessions = new Map([[1, { lastEscalation: { stage2: STAGE2_ESCALATIONS.LLM_COMPOSE_VALUES, reason: 'focused_empty_textbox' } }]]);
    const esc = agent._consumeStage2Escalation(1);
    assert.equal(esc.stage2, STAGE2_ESCALATIONS.LLM_COMPOSE_VALUES);
    assert.equal(agent._consumeStage2Escalation(1), null);
    assert.equal(agent._consumeStage2Escalation(2), null);
    const tools = ['type_text', 'click_ax', 'fetch_url', 'chat_observe', 'chat_send', 'schedule_task', 'generate_image', 'read_pdf', 'done'].map(toolDef);
    const plan = agent._stage2EscalationGuidance(1, esc, tools, [], true);
    assert.match(plan.hint, /llm_compose_values/);
    assert.match(plan.hint, /fetch_url or research_url/);
    const names = plan.tools.map(t => t.function.name);
    assert.deepEqual(names, ['type_text', 'click_ax', 'fetch_url', 'chat_observe', 'chat_send', 'done']);
    const failures = [{ role: 'tool', content: JSON.stringify({ success: false, code: 'chat_root_unverified' }) }];
    assert.deepEqual(agent._stage2EscalationGuidance(1, esc, tools, failures, true).tools.map(t => t.function.name),
      ['type_text', 'click_ax', 'fetch_url', 'done'], 'a failed chat root drops the chat tools during composition');
    // Navigating to a new page resets the chat_root_unverified failure window.
    const afterNav = [...failures, { role: 'assistant', tool_calls: [{ id: 'n1', function: { name: 'navigate', arguments: '{"url":"https://discord.com/channels/@me/1"}' } }] }];
    assert.deepEqual(agent._stage2EscalationGuidance(1, esc, tools, afterNav, true).tools.map(t => t.function.name),
      ['type_text', 'click_ax', 'fetch_url', 'chat_observe', 'chat_send', 'done']);
    const pinned = agent._stage2EscalationGuidance(1, esc, tools, failures, false);
    assert.equal(pinned.tools, tools, 'a forced tool policy is never narrowed');
    assert.match(pinned.hint, /llm_compose_values/);
    // Without an escalation only repeated chat-root failures drop chat_observe.
    assert.equal(agent._stage2EscalationGuidance(1, null, tools, failures, true).tools, tools);
    const twice = [...failures, ...failures];
    assert.deepEqual(agent._stage2EscalationGuidance(1, null, tools, twice, true).tools.map(t => t.function.name).includes('chat_observe'), false);
    assert.equal(agent._stage2EscalationGuidance(1, null, tools, twice, true).hint, '');
    // Read-only Ask has no typing tool, and chat_observe is dropped there too.
    const readOnly = ['read_page', 'chat_observe', 'done'].map(toolDef);
    assert.equal(agent._stage2EscalationGuidance(1, null, readOnly, failures, true).tools, readOnly);
    assert.deepEqual(agent._stage2EscalationGuidance(1, null, readOnly, twice, true).tools.map(t => t.function.name), ['read_page', 'done']);
    // No typing tool: nothing to compose with, nothing narrowed.
    const noTyping = ['click_ax', 'schedule_task'].map(toolDef);
    assert.equal(agent._stage2EscalationGuidance(1, esc, noTyping, [], true).tools, noTyping);
  });
}
