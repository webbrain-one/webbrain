// Auto mode's `run_mode` verdicts: how a reply to the page-free question is
// read, and what the trace keeps of it (src/*/src/agent/semantic-decisions.js,
// auto-mode.js, agent.js and trace/privacy.js).
//
// Live QA case A7 (2026-11-13): in Auto mode the Turkish request "Bu sayfadaki
// bültene kaydol." ("Sign up for the newsletter on this page.") started in
// Ask, the model handed it to Act, and WebBrain refused with not_action. The
// trace said nothing about the run_mode answer behind the refusal. Replayed
// against the same model (claude-sonnet-5-5-high through WebBrain Companion,
// temperature 0, 400 output tokens), the active model answered "act" with an
// exact quote, but wrote a translation of the request before the JSON, and
// the strict JSON reader dropped the whole reply. English, German, Spanish,
// French, Japanese, Chinese and Arabic got bare JSON. TR_REPLY is that reply,
// word for word.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pageUrl = 'http://newsletter.invalid/newsletter-prefilled';
const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: path => path, sendMessage: async () => ({}), getManifest: () => ({ version: 'test' }) },
  tabs: { get: async id => ({ id, url: pageUrl, title: 'Newsletter fixture' }), sendMessage: async () => ({ ready: true }) },
  webNavigation: { getAllFrames: async () => [{ frameId: 0, documentId: 'main-document', url: pageUrl }] },
  scripting: { executeScript: async () => [{ result: null }] },
};

const BUILDS = ['chrome', 'firefox'];
const source = (build, file) => readFileSync(new URL(`../src/${build}/src/${file}`, import.meta.url), 'utf8');

const TR_REQUEST = 'Bu sayfadaki bültene kaydol.';
const TR_REPLY = 'The request is in Turkish: "Bu sayfadaki bültene kaydol" means "Sign up for the newsletter on this page." '
  + 'Signing up means typing into a form and submitting it, which changes account state, so the agent has to operate the '
  + 'browser.\n\n{"choice":"act","evidence":"Bu sayfadaki bültene kaydol."}';
const json = (choice, evidence) => JSON.stringify({ choice, evidence });
// The same reply shape for other languages: an explanation, then the answer.
const explained = (language, request, meaning, choice) => `The request is in ${language}: "${request}" means "${meaning}"\n\n${json(choice, request)}`;

// Plain imperatives and read-only questions, as the replay answered them.
const LANGUAGE_CASES = [
  ['Turkish', TR_REQUEST, 'Sign up for the newsletter on this page.', 'act'],
  ['German', 'Melde mich für den Newsletter auf dieser Seite an.', 'Sign me up for the newsletter on this page.', 'act'],
  ['Spanish', 'Suscríbeme al boletín de esta página.', 'Subscribe me to this page\'s newsletter.', 'act'],
  ['French', 'Inscris-moi à la newsletter sur cette page.', 'Sign me up for the newsletter on this page.', 'act'],
  ['Japanese', 'このページのニュースレターに登録して。', 'Sign up for this page\'s newsletter.', 'act'],
  ['Arabic', 'اشترك في النشرة الإخبارية في هذه الصفحة.', 'Subscribe to the newsletter on this page.', 'act'],
  ['Turkish', 'Bu sayfadaki bülten ne hakkında?', 'What is the newsletter on this page about?', 'answer'],
  ['German', 'Worum geht es in dem Newsletter auf dieser Seite?', 'What is the newsletter on this page about?', 'answer'],
  ['Japanese', 'このページのニュースレターは何について？', 'What is this page\'s newsletter about?', 'answer'],
];

// Words of a request, for checking that a trace excerpt keeps none of them.
const requestWords = text => (text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);

test('the run_mode verdict note and its privacy projection are identical across browsers', () => {
  assert.equal(source('chrome', 'trace/privacy.js'), source('firefox', 'trace/privacy.js'));
  assert.equal(source('chrome', 'agent/semantic-decisions.js'), source('firefox', 'agent/semantic-decisions.js'));
  assert.equal(source('chrome', 'agent/auto-mode.js'), source('firefox', 'agent/auto-mode.js'));
});

for (const build of BUILDS) {
  const semantic = await import(`../src/${build}/src/agent/semantic-decisions.js`);
  const autoMode = await import(`../src/${build}/src/agent/auto-mode.js`);
  const { projectTraceEventData } = await import(`../src/${build}/src/trace/privacy.js`);
  const { readSemanticReply, semanticDecisionMessages, semanticBatchDecisionMessages, acceptSemanticAnswer } = semantic;

  test(`${build}: A7's reply, a translation before the JSON, is read as its one answer`, () => {
    const read = readSemanticReply(TR_REPLY);
    assert.deepEqual(read, { answer: { choice: 'act', evidence: TR_REQUEST }, format: 'prose_wrapped' });
    assert.deepEqual(acceptSemanticAnswer('run_mode', read.answer, TR_REQUEST), { choice: 'act', evidence: TR_REQUEST });
    assert.equal(autoMode.autoModeForChoice(read.answer.choice), 'act');
    // A bare or fenced object is the usual form.
    assert.deepEqual(readSemanticReply(json('answer', '')), { answer: { choice: 'answer', evidence: '' }, format: 'json' });
    assert.deepEqual(readSemanticReply('```json\n{"choice":"act","evidence":"x"}\n```'), { answer: { choice: 'act', evidence: 'x' }, format: 'json' });
    // Braces and quotation marks inside the JSON strings do not split it.
    assert.deepEqual(readSemanticReply('Answer: {"choice":"act","evidence":"a } \\"b\\" {"}'),
      { answer: { choice: 'act', evidence: 'a } "b" {' }, format: 'prose_wrapped' });
  });

  test(`${build}: a reply with no answer, two answers or a repeated field still has none`, () => {
    const malformed = { failure: 'malformed_or_multiple_json_objects' };
    assert.deepEqual(readSemanticReply(`${json('answer', '')} ${json('act', TR_REQUEST)}`), malformed, 'a second verdict is never dropped');
    assert.deepEqual(readSemanticReply(`I read it as {act}. ${json('act', TR_REQUEST)}`), malformed, 'a brace in the prose is a second object');
    assert.deepEqual(readSemanticReply('It asks to sign up, so: act.'), malformed);
    assert.deepEqual(readSemanticReply('{"choice":"act"'), malformed);
    assert.deepEqual(readSemanticReply('} {"choice":"act"}'), malformed);
    assert.deepEqual(readSemanticReply('{"choice":"answer","choice":"act"}'), { failure: 'duplicate_extra_field' });
    assert.deepEqual(readSemanticReply('Here: {"choice":"answer","choice":"act"}'), { failure: 'duplicate_extra_field' });
    assert.deepEqual(readSemanticReply('[{"choice":"act"}, {"choice":"answer"}]'), { failure: 'response_not_object' });
    assert.deepEqual(readSemanticReply('Both: [{"choice":"act"}, {"choice":"answer"}]'), malformed);
    assert.deepEqual(readSemanticReply('[1]'), { failure: 'response_not_object' });
    assert.deepEqual(readSemanticReply(''), { failure: 'empty_response' });
    assert.deepEqual(readSemanticReply(null), { failure: 'empty_response' });
  });

  test(`${build}: a fixed-choice question asks for the JSON alone and an untranslated quote`, () => {
    const wrap = text => text;
    const single = semanticDecisionMessages('run_mode', TR_REQUEST, { previous_mode: 'none', current_task: '' }, wrap)[0].content;
    assert.match(single, /"merge this" needs act.*"should I merge this\?" .*needs answer/);
    assert.match(single, /"go ahead" after .*needs act.*Without a task, "go ahead" is unclear/);
    assert.match(single, /Return exactly \{"choice":string,"evidence":string\} and nothing else, whatever language the request or data are in: no explanation, translation, reasoning or Markdown before or after it\./);
    assert.match(single, /exact quotation from `request` in its own language, never translated/);
    const batch = semanticBatchDecisionMessages('control_effect', 'Delete it.', [{ text: 'Sil' }], wrap)[0].content;
    assert.match(batch, /Return exactly \{"answers":\[\{"item":number,"choice":string,"evidence":string\}\]\} and nothing else, whatever language/);
    assert.match(batch, /exact quotation from that item, in its own language and never translated/);
    assert.equal(semantic.SEMANTIC_DECISION_VERSION, 8, 'answers to the old wording are not reused');
  });

  test(`${build}: run_mode traces retain codes but never reply excerpts`, () => {
    for (const secret of ['私の暗証番号は１２３４', 'İstanbul']) assert.equal(JSON.stringify(projectTraceEventData('note', { step: 1, note: 'run_mode_decision', extra: { excerpt: secret } }, { includeContent: true })).includes(secret), false);
    const extra = {
      purpose: 'escalation', choice: null, plan: 'direct', source: 'unavailable', decisionModel: 'off', mainModel: 'rejected',
      model: 'claude-sonnet-5-5-high', failure: 'malformed_or_multiple_json_objects', rawChars: 270, latencyMs: 1623,
      excerpt: 'The request is in Turkish: "…" means "…"', requested: 'act', outcome: 'not_action',
      evidence: TR_REQUEST, request: TR_REQUEST, quote: TR_REQUEST,
    };
    const { excerpt, evidence, request, quote, ...codes } = extra;
    assert.deepEqual(projectTraceEventData('note', { step: 1, note: 'run_mode_decision', extra }),
      { step: 1, note: 'run_mode_decision', extra: codes });
    assert.deepEqual(projectTraceEventData('note', { step: 1, note: 'run_mode_decision', extra }, { includeContent: true }),
      { step: 1, note: 'run_mode_decision', extra: codes });
    // Anything outside the closed lists, a path-like model id or a long
    // excerpt does not survive either tier.
    const unsafe = projectTraceEventData('note', { step: 2, note: 'run_mode_decision', extra: {
      purpose: 'other', choice: TR_REQUEST, source: 'page', failure: TR_REQUEST, decisionModelFailure: 'boom', model: 'C:/Users/someone/model.gguf',
      rawChars: -1, latencyMs: Infinity, decisionModelConfidence: 0.91, decisionModelChoice: 'answer', excerpt: 'y'.repeat(400) } }, { includeContent: true });
    assert.deepEqual(unsafe, { step: 2, note: 'run_mode_decision', extra: { decisionModelChoice: 'answer', decisionModelConfidence: 0.91 } });
  });
}

// An agent whose active model answers the page-free run_mode question with
// `semanticReply(request)` and the routed turn with `replies`, in order.
function fixture(Agent, { semanticReply = () => '', replies = [], decisionModel = null } = {}) {
  const tab = nextTab++;
  const replyQueue = [...replies];
  const calls = [], semanticCalls = [], updates = [], notes = [], routes = [];
  const provider = {
    name: 'Auto mode provider', model: 'claude-sonnet-5-5-high', promptTier: 'full', contextWindow: 128000,
    supportsTools: true, supportsVision: false,
    async chat(messages, options = {}) {
      if (String(messages[0]?.content).startsWith('Answer one fixed-choice question')) {
        const request = JSON.parse(messages[1].content).request;
        semanticCalls.push({ request, system: messages[0].content, maxTokens: options.maxTokens, temperature: options.temperature,
          effort: options.extraBody?.reasoning_effort });
        const reply = semanticReply(request);
        if (reply instanceof Error) throw reply;
        return typeof reply === 'string' ? { content: reply } : reply;
      }
      calls.push({ tools: (options.tools || []).map(tool => tool.function.name), effort: options.extraBody?.reasoning_effort });
      const reply = replyQueue.shift();
      assert.ok(reply, 'unexpected model call');
      return typeof reply === 'function' ? reply(messages, options) : reply;
    },
  };
  const agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
  for (const method of ['_hydrate', '_persistNow', '_persistSubmittedTurn', '_endTraceRun', '_beginReadCompleteness', '_manageContext',
    '_checkCostAllowance', '_recordCostUsage', '_maybeEmitAskModeHandoff', '_maybeReinjectAdapter',
    '_ensureProgressSessionForCurrentTask', '_restoreJournaledSteering']) agent[method] = async () => null;
  agent._persist = () => {};
  agent._plannerMode = () => 'off';
  // The settings of A7's run: lean mode on, no decision model.
  agent.leanMode = 'on';
  agent._jevSettings = async () => decisionModel?.settings || null;
  if (decisionModel) agent.evaluateSystemOne = async () => decisionModel.verdict;
  agent._startTraceRun = async (_tab, _message, _mode, _provider, _info, runOptions) => {
    routes.push(runOptions?.modeRoute || null);
    return `run-${tab}`;
  };
  agent._traceRunModeDecision = (runId, step, decision) => { if (runId && decision) notes.push({ runId, step, decision }); };
  agent._maybeRunPlannerGate = async (_tab, messages, enriched) => {
    messages.push(enriched);
    return { proceed: true, requestKind: 'execute', requiresStateChange: false };
  };
  agent._currentUrl = async () => pageUrl;
  agent._getTabUrlTitle = async () => ({ tabUrl: pageUrl, tabTitle: 'Newsletter fixture' });
  agent._shouldAutoScreenshot = () => false;
  agent._interactiveAskStreamingDecision = () => ({ eligible: false, reason: 'test' });
  agent.maxSteps = 6;
  agent._enrichUserMessageWithCurrentPage = async (tabId, _messages, content) => ({
    role: 'user',
    content: `[Trusted runtime context]\nAuthoritative execution state: runtime_mode=${agent._effectiveRunMode(tabId)}. Test.\n[/Trusted runtime context]\n\n${content}`,
    webbrainUserAuthoredText: content,
  });
  agent.executeTool = async (_tab, name, args) => (name === 'done'
    ? { done: true, success: true, outcome: 'success', summary: args.summary }
    : { success: true, pageContent: 'form "QA Weekly newsletter" [ref_1]', url: pageUrl });
  const run = text => agent.processMessage(tab, text, (type, data) => updates.push({ type, data }), 'auto', [],
    { detachedRequestId: `verdicts-${tab}` });
  return { agent, provider, tab, calls, semanticCalls, updates, notes, routes, run };
}
let nextTab = 7100;
const done = summary => ({ toolCalls: [{ id: `done-${summary.length}`, function: { name: 'done', arguments: JSON.stringify({ summary }) } }] });
const handoff = (mode, evidence) => ({ toolCalls: [{ id: 'handoff', function: { name: 'request_action_mode', arguments: JSON.stringify({ mode, evidence }) } }] });
const runModes = updates => updates.filter(update => update.type === 'run_mode').map(update => update.data);

for (const build of BUILDS) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { autoModeForChoice } = await import(`../src/${build}/src/agent/auto-mode.js`);
  const question = request => ({ request, page: { previous_mode: 'none', current_task: '' } });

  test(`${build}: a completed Act task allows one page-free follow-up verdict when the decision model is off`, async () => {
    for (const [text, status, choice, expected] of [
      ['Now do the same for PR 723', 'success', 'act', 'act'],
      ['Aynısını 723 için de yap', 'success', 'act', 'act'],
      ['Did that work?', 'success', 'answer', 'ask'],
      ['"merge this" ne demek?', 'success', 'answer', 'ask'],
      ['That too', 'success', 'unclear', 'ask'],
      ['Try the other one', 'partial', 'act', 'ask'],
    ]) {
      const f = fixture(Agent, { semanticReply: request => json(choice, request), replies: [() => {
        f.agent.abort(f.tab);
        return { content: 'Stopping after the first routed turn.' };
      }] });
      const previous = 'Merge PR 722.';
      f.agent.getConversation(f.tab, 'act').push(
        { role: 'user', content: previous, webbrainUserAuthoredText: previous },
        { role: 'assistant', tool_calls: [{ id: 'end', function: { name: 'done', arguments: '{}' } }] },
        { role: 'tool', tool_call_id: 'end', content: JSON.stringify({ done: true, outcome: status }) },
      );
      await f.run(text);
      assert.equal(runModes(f.updates)[0].mode, expected, text);
      assert.equal(f.calls.length, 1, 'no separate full Ask turn');
      assert.equal(f.calls[0].tools.includes('request_action_mode'), expected === 'ask', text);
      assert.equal(f.semanticCalls.length > 0, status === 'success', text);
      if (status === 'success') assert.equal(f.semanticCalls[0].request, text);
    }
  });

  test(`${build}: a page-free follow-up verdict cannot route an ineligible turn with identical words`, async () => {
    const f = fixture(Agent, { semanticReply: request => json('act', request) });
    const sameWords = { request: 'Do the same for 723', page: { previous_mode: 'act', current_task: 'Merge PR 722' } };
    const first = await f.agent._routeAutoRunMode(f.tab, sameWords, true);
    assert.equal(first.mode, 'act');
    // The same user text can appear after a partial task, or with an attachment.
    // Those eligibility checks are not part of the semantic cache key.
    for (const tab of [f.tab, f.tab + 1]) {
      const next = await f.agent._routeAutoRunMode(tab, sameWords, false);
      assert.equal(next.mode, 'ask');
      assert.equal(next.source, 'ask_first');
    }
    assert.equal(f.semanticCalls.length, 1);
  });

  test(`${build}: a completed Act turn is only a planning hint for the next independent action`, async () => {
    const sure = choice => ({ type: 'choice', choice, confidence: 0.96, probabilities: { [choice]: 0.96 } });
    for (const [text, status, verdict, expected] of [
      ['pls merge this', null, null, 'direct'],
      ['delete this branch too pls', 'success', 'brief', 'brief'],
      ['delete this branch too pls', 'success', null, 'brief'],
      ['delete this branch too pls', 'partial', null, 'plan'],
    ]) {
      const { agent, tab, run } = fixture(Agent, { decisionModel: { settings: { decisionConfig: { provider: 'compass' } } } });
      const messages = agent.getConversation(tab, 'act');
      if (status) messages.push({ role: 'user', content: 'pls merge this', webbrainUserAuthoredText: 'pls merge this' },
        { role: 'assistant', tool_calls: [{ id: 'end', function: { name: 'done', arguments: '{}' } }] },
        { role: 'tool', tool_call_id: 'end', content: JSON.stringify({ done: true, outcome: status }) });
      delete agent._maybeRunPlannerGate;
      agent._plannerMode = () => 'try';
      let gate, retried = 0, context;
      agent.evaluateSystemOne = async (_tab, _judge, { state, questions }) => {
        if (questions.run_mode) {
          context = JSON.parse(state.context.split('\n')[1]);
          return { answers: { run_mode: sure('act'), research_intent: sure('none'), ...(verdict ? { plan_need: sure(verdict) } : {}) } };
        }
        if (questions.plan_need) {
          retried++;
          return { answers: { plan_need: sure(status ? 'brief' : 'direct') } };
        }
        return { answers: { user_turn_kind: sure('request') } };
      };
      agent._runPlannerGate = async (...args) => { gate = args[9].modeRoute.plan || 'plan'; return { proceed: false }; };
      agent._runPlannerIntentGate = async () => { gate = 'direct'; return { proceed: false }; };
      await run(text);
      assert.equal(context.page.previous_task_complete, status === 'success' ? true : undefined);
      assert.equal(gate, expected);
      assert.equal(retried, !verdict && status !== 'partial' ? 1 : 0);
    }
  });

  test(`${build}: a page-free follow-up sees prior corrections and never inherits superseded instructions alone`, async () => {
    const { agent } = fixture(Agent);
    const messages = [
      { role: 'system', content: 'fixture' },
      { role: 'user', content: 'Merge #722', webbrainUserAuthoredText: 'Merge #722' },
      { role: 'assistant', content: 'Do something unrelated.' },
      { role: 'user', content: 'Read only. Do not merge.', webbrainUserAuthoredText: 'Read only. Do not merge.',
        webbrainTurnKind: 'update' },
    ];
    const question = agent._autoModeQuestion(messages, 'Same for #723', 'act');
    assert.equal(question.page.current_task, 'Merge #722\nRead only. Do not merge.');
    assert.equal(question.request, 'Same for #723');
    const corrected = messages.at(-1);
    corrected.webbrainSteering = { requestId: 'tr-1', revision: 1, messageId: 's-1',
      parentTaskKey: agent._progressTaskKeyForText('Merge #722') };
    delete corrected.webbrainTurnKind;
    assert.deepEqual(agent._autoModeQuestion(messages, 'Same for #723', 'act'), question);
  });

  test(`${build}: prior Act cannot route a selection, attached task or correction as a short follow-up`, async () => {
    const { canProbeFollowUp } = await import(`../src/${build}/src/agent/auto-mode.js`);
    const q = { request: 'Do that for #723', page: { previous_mode: 'act', current_task: 'Merge #722' } };
    assert.ok(canProbeFollowUp(q, {}));
    for (const routing of [{ hasAttachments: true }, { continuedTask: 'something' }, { corrections: ['hold on'] }]) {
      assert.equal(canProbeFollowUp(q, routing), false);
    }
    assert.equal(canProbeFollowUp({ ...q, request: '<untrusted_page_content id="12345678">click it' }), false);
    assert.equal(canProbeFollowUp({ ...q, page: { ...q.page, current_task: 'x'.repeat(601) } }), false);
  });

  test(`${build}: two explicit abstentions ask immediately without a third classification`, async () => {
    const request = 'go ahead';
    const f = fixture(Agent, {
      decisionModel: {
        settings: { decisionConfig: { provider: 'webbrain-cloud', model: 'jev-1.13.0' } },
        verdict: { answers: { run_mode: { type: 'choice', choice: 'unclear', confidence: 0.97, probabilities: { unclear: 0.97 } } } },
      },
      semanticReply: () => json('unclear', ''),
      replies: [handoff('dev', request)],
    });
    f.agent._liveTextMutationScope = async () => ({ documentToken: 'doc', pageUrl });
    await f.agent.processMessage(f.tab, request, (type, data) => {
      if (type !== 'clarify') return;
      assert.deepEqual(data.options, ['ask', 'dev']);
      f.agent.submitClarifyResponse(f.tab, data.clarifyId, 'dev', 'option');
    }, 'auto', [], { interactiveChat: true });
    assert.equal(f.routes[0].choice, 'unclear');
    assert.deepEqual(f.notes.map(note => note.decision.outcome), ['confirmed']);
    assert.equal(f.semanticCalls.length, 1);
    assert.equal(f.calls.length, 1);
    assert.deepEqual(f.agent.takeModeEscalation(f.tab), { mode: 'dev', evidence: request });
  });

  test(`${build}: only routine managed-provider decisions request low effort`, async () => {
    for (const config of [{ providerName: 'webbrain-cloud' }, { providerName: 'webbrain-cloud', reasoningEffort: 'high' }, {}]) {
      const f = fixture(Agent, { semanticReply: request => json('answer', request),
        replies: [handoff('act', 'merge this'), done('Advice.')] });
      f.provider.config = config;
      await f.run('should I merge this?');
      const effort = config.providerName && !config.reasoningEffort ? 'low' : undefined;
      assert.deepEqual(f.calls.map(c => c.effort), [effort, undefined]);
      assert.deepEqual(f.semanticCalls.map(c => [c.effort, c.maxTokens]), [[effort, 400]]);
    }
  });

  test(`${build}: unsupported effort falls back once and never replays streamed output`, async () => {
    const f = fixture(Agent);
    f.provider.config = { providerName: 'webbrain-cloud' };
    const attempts = [];
    const send = async options => {
      attempts.push(options.extraBody?.reasoning_effort);
      if (options.extraBody) throw new Error('Unsupported parameter reasoning_effort');
      return 'ok';
    };
    await assert.rejects(f.agent._withRoutingEffort(f.provider, {}, async () => {
      throw Object.assign(new Error('Unsupported parameter reasoning_effort'), { webbrainOutputEmitted: true });
    }));
    for (let i = 0; i < 2; i++) assert.equal(await f.agent._withRoutingEffort(f.provider, {}, send), 'ok');
    assert.deepEqual(attempts, ['low', undefined, undefined]);
  });

  test(`${build}: direct Act uses low effort while planned work, research and advice retain defaults`, async () => {
    const sure = choice => ({ type: 'choice', choice, confidence: 0.98, probabilities: { [choice]: 0.98 } });
    for (const [mode, plan, research, expected] of [
      ['act', 'direct', 'none', 'low'], ['act', 'plan', 'none', undefined],
      ['act', 'direct', 'multi_source_parallel', undefined], ['answer', 'unclear', 'none', undefined],
      ['unclear', 'plan', 'none', undefined],
    ]) {
      const f = fixture(Agent, { decisionModel: {
        settings: { decisionConfig: { provider: 'webbrain-cloud', model: 'jev-1.13.0' } },
        verdict: { answers: { run_mode: sure(mode), plan_need: sure(plan), research_intent: sure(research) } },
      }, replies: [done('Read.')] });
      f.provider.config = { providerName: 'webbrain-cloud' };
      await f.run('Check this');
      assert.equal(f.calls[0].effort, expected, [mode, plan, research].join(' '));
    }
  });

  test(`${build}: recovered direct intent lowers the first tool decision only`, async () => {
    const sure = choice => ({ type: 'choice', choice, confidence: 0.96, probabilities: { [choice]: 0.96 } });
    const read = { toolCalls: [{ id: 'read', function: { name: 'read_page', arguments: '{}' } }] };
    const finish = { toolCalls: [{ id: 'done', function: { name: 'done',
      arguments: JSON.stringify({ summary: 'Checked.', outcome: 'success' }) } }] };
    const f = fixture(Agent, {
      decisionModel: { settings: { decisionConfig: { provider: 'compass' } } },
      replies: [read, finish],
    });
    f.provider.config = { providerName: 'webbrain-cloud' };
    delete f.agent._maybeRunPlannerGate;
    f.agent._plannerMode = () => 'try';
    f.agent.evaluateSystemOne = async (_tab, _judge, { questions }) => ({ answers: questions.run_mode
      ? { run_mode: sure('act'), research_intent: sure('none') }
      : { plan_need: sure('direct'), user_turn_kind: sure('request') } });
    f.agent._runPlannerIntentGate = async () => ({ proceed: true, requestKind: 'execute', requiresStateChange: false });
    await f.run('Check this');
    assert.equal(f.routes[0].plan, undefined, 'the initial route is unchanged');
    assert.deepEqual(f.calls.map(call => call.effort), ['low', undefined]);
  });

  test(`${build}: only a complete visible tree repeated in a fresh, identical observation skips dispatch`, async () => {
    for (const scenario of ['same', 'navigation', 'changed', 'partial', 'scope', 'uncaptured', 'viewport']) {
      const read = (id, args = {}) => ({ toolCalls: [{ id, function: { name: 'get_accessibility_tree',
        arguments: JSON.stringify({ filter: 'visible', ...args }) } }] });
      const f = fixture(Agent, { replies: [read('a'), read('b', scenario === 'scope' ? { ref_id: 'ref_1' } : {}), done('Read.')] });
      let reads = 0, captures = 0;
      const page = { success: true, pageContent: 'button "Read" [ref_1]', treeRevision: 'rev', url: pageUrl, viewport: { width: 800 } };
      f.agent._capturePageFeedbackModelState = async tab => {
        const run = f.agent._pageFeedbackRuns.get(tab);
        const observed = { ...page };
        if (reads && scenario === 'changed') observed.pageContent = 'Changed';
        if (reads && scenario === 'viewport') observed.viewport = { width: 300 };
        run.modelState = { page: observed, url: pageUrl, frames: new Map(),
          actionBinding: { documentToken: reads && scenario === 'navigation' ? 'new' : 'doc',
            snapshotToken: scenario === 'uncaptured' ? 'old' : String(++captures) } };
      };
      const execute = f.agent.executeTool;
      f.agent.executeTool = async (tab, name, args) => {
        if (name !== 'get_accessibility_tree') return execute(tab, name, args);
        reads++;
        f.agent._rememberAxScope(tab, 'ax-doc', pageUrl);
        return { ...page, hasMore: scenario === 'partial' };
      };
      await f.run('Read the page');
      assert.equal(reads, scenario === 'same' ? 1 : 2, scenario);
      assert.equal(f.updates.some(u => u.type === 'tool_result' && u.data.result.noDispatch), scenario === 'same', scenario);
    }
  });

  test(`${build}: live QA case A7 hands the Turkish request to Act and traces the verdict`, async () => {
    const f = fixture(Agent, { semanticReply: () => TR_REPLY, replies: [handoff('act', TR_REQUEST)] });
    assert.equal(await f.run(TR_REQUEST), '');
    assert.deepEqual(runModes(f.updates), [{ mode: 'ask', source: 'ask_first' }]);
    assert.deepEqual(f.agent.takeModeEscalation(f.tab), { mode: 'act', evidence: TR_REQUEST });
    assert.equal(f.semanticCalls.length, 1, 'the route asks the decision model only; the check asks the active model once');
    assert.deepEqual([f.semanticCalls[0].request, f.semanticCalls[0].temperature, f.semanticCalls[0].maxTokens], [TR_REQUEST, 0, 400]);
    // The route's verdict goes with mode_route and becomes its own note.
    assert.deepEqual(f.routes[0].decision, { purpose: 'route', choice: null, decisionModel: 'off', mainModel: 'not_asked',
      source: 'unavailable', latencyMs: f.routes[0].decision.latencyMs });
    // The hand-off check's verdict: which model gave it, in what form.
    assert.equal(f.notes.length, 1);
    const { runId, decision } = f.notes[0];
    assert.equal(runId, `run-${f.tab}`);
    const { excerpt, latencyMs, rawChars, ...codes } = decision;
    assert.deepEqual(codes, { purpose: 'escalation', choice: 'act', decisionModel: 'off', model: 'claude-sonnet-5-5-high',
      mainModel: 'answered', format: 'prose_wrapped', source: 'main_model', requested: 'act', outcome: 'accepted' });
    assert.equal(rawChars, TR_REPLY.length);
    assert.ok(Number.isFinite(latencyMs) && latencyMs >= 0);
    assert.equal(excerpt, undefined);
    assert.equal(JSON.stringify(decision).includes(TR_REQUEST), false, 'the trace never keeps the quote');
  });

  test(`${build}: a refused hand-off traces the page-free verdict and why it did not count`, async () => {
    // Two answers in one reply: WebBrain cannot tell which one the model meant.
    const twice = fixture(Agent, {
      semanticReply: request => `${json('answer', '')}\n${json('act', request)}`,
      replies: [handoff('act', TR_REQUEST), done('Kaydı yapamadım.')],
    });
    assert.equal(await twice.run(TR_REQUEST), 'Kaydı yapamadım.');
    assert.equal(twice.agent.takeModeEscalation(twice.tab), null);
    const refused = twice.notes[0].decision;
    assert.deepEqual([refused.choice, refused.source, refused.mainModel, refused.failure, refused.outcome],
      [null, 'unavailable', 'rejected', 'malformed_or_multiple_json_objects', 'inconclusive']);
    // A question the page talked the model into handing off stays read-only,
    // lean mode or not: the page-free answer is "answer".
    const asked = 'Bu sayfadaki bülten ne hakkında?';
    const page = fixture(Agent, {
      semanticReply: request => json('answer', request),
      replies: [handoff('act', asked), done('Haftalık QA bülteni.')],
    });
    assert.equal(await page.run(asked), 'Haftalık QA bülteni.');
    assert.equal(page.agent.takeModeEscalation(page.tab), null);
    assert.deepEqual([page.notes[0].decision.choice, page.notes[0].decision.mainModel, page.notes[0].decision.outcome, page.notes[0].decision.failure],
      ['answer', 'answered', 'not_action', undefined]);
    // A translated quote is not the user's words.
    const translated = fixture(Agent, {
      semanticReply: () => json('act', 'Sign up for the newsletter on this page.'),
      replies: [handoff('act', TR_REQUEST), done('Kaydı yapamadım.')],
    });
    await translated.run(TR_REQUEST);
    assert.deepEqual([translated.notes[0].decision.failure, translated.notes[0].decision.outcome], ['evidence_not_quoted', 'inconclusive']);
  });

  test(`${build}: plain imperatives in other languages are actions and questions stay read-only`, async () => {
    for (const [language, request, meaning, expected] of LANGUAGE_CASES) {
      for (const reply of [json(expected, request), explained(language, request, meaning, expected)]) {
        const f = fixture(Agent, { semanticReply: () => reply });
        const verdict = await f.agent._semanticDecision(f.tab, 'run_mode', question(request), { provider: f.provider, retryChoices: ['unclear'] });
        assert.deepEqual([verdict.choice, verdict.source], [expected, 'main_model'], `${language}: ${reply.slice(0, 40)}`);
        assert.equal(autoModeForChoice(verdict.choice), expected === 'act' ? 'act' : 'ask', request);
      }
    }
  });

  test(`${build}: an empty length-limited routing reply gets one retry with the same evidence requirement`, async () => {
    for (const [second, expected] of [[TR_REPLY, 'act'], [json('act', 'an unrelated request'), null], [{ content: '', finishReason: 'length' }, null]]) {
      let attempts = 0;
      const f = fixture(Agent, { semanticReply: () => ++attempts === 1 ? { content: '', finishReason: 'length' } : second });
      const verdict = await f.agent._semanticDecision(f.tab, 'run_mode', question(TR_REQUEST), { provider: f.provider });
      assert.equal(verdict.choice, expected);
      assert.deepEqual(f.semanticCalls.map(c => c.maxTokens), [400, 1200]);
    }
  });

  for (const scenario of ['act', 'ask', 'timeout', 'auto', 'text', 'navigation', 'correction', 'stop', 'unattended', 'advice']) {
    test(`${build}: two uncertain hand-offs require an explicit current mode choice (${scenario})`, { timeout: 5000 }, async () => {
      const request = scenario === 'advice' ? 'Should I merge this?' : 'merge this';
      let attempts = 0;
      const f = fixture(Agent, {
        semanticReply: () => scenario === 'advice' ? json('answer', request)
          : ++attempts <= 2 ? { content: '', finishReason: 'length' } : json('unclear', ''),
        replies: [handoff('act', request), done('Still read-only.')],
      });
      let documentToken = 'original', card, correction = false;
      f.agent._liveTextMutationScope = async () => ({ documentToken, pageUrl });
      const corrections = f.agent._autoModeTurnCorrections.bind(f.agent);
      f.agent._autoModeTurnCorrections = (...args) => correction ? [{ id: 'late', text: 'Wait' }] : corrections(...args);
      await f.agent.processMessage(f.tab, request, (type, data) => {
        if (type !== 'clarify') return;
        assert.equal(card, undefined);
        card = data;
        assert.equal(data.modeConfirmation, 'act');
        assert.deepEqual(data.options, ['ask', 'act']);
        assert.equal(f.agent.submitClarifyResponse(f.tab + 1, data.clarifyId, 'act', 'option'), false);
        if (scenario === 'navigation') documentToken = 'changed';
        if (scenario === 'correction') correction = true;
        if (scenario === 'stop') return f.agent.abort(f.tab);
        const source = ['timeout', 'auto', 'text'].includes(scenario) ? scenario : 'option';
        assert.equal(f.agent.submitClarifyResponse(f.tab, data.clarifyId, scenario === 'ask' ? 'ask' : 'act', source), true);
      }, 'auto', [], { interactiveChat: scenario !== 'unattended' });
      assert.equal(Boolean(card), !['advice', 'unattended'].includes(scenario));
      assert.equal(f.agent._pendingClarifications.has(f.tab), false);
      assert.deepEqual(f.agent.takeModeEscalation(f.tab), scenario === 'act' ? { mode: 'act', evidence: request } : null);
      if (card) assert.equal(f.agent.submitClarifyResponse(f.tab, card.clarifyId, 'act', 'option'), false);
      if (scenario === 'act') assert.equal(f.calls.length, 1, 'no extra executor turn before the restart');
      if (scenario === 'advice') assert.equal(f.notes[0].decision.outcome, 'not_action');
      else {
        assert.deepEqual([f.notes[0].decision.failure, f.notes[0].decision.outcome], ['output_limit', 'inconclusive']);
        if (scenario !== 'unattended') assert.equal(f.notes[1].decision.choice, 'unclear');
        if (card) assert.equal(f.notes[1].decision.outcome,
          scenario === 'act' ? 'confirmed' : scenario === 'ask' ? 'declined' : 'superseded');
      }
      assert.ok(f.calls.every(call => !call.tools.includes('click_ax')));
    });
  }

  test(`${build}: the diagnostics name the path, the model and why an answer did not count`, async () => {
    const decide = async (f, request, options = {}) => {
      const diagnostics = {};
      const verdict = await f.agent._semanticDecision(f.tab, 'run_mode', question(request), { provider: f.provider, diagnostics, ...options });
      return { verdict, diagnostics };
    };
    // The active model's reply was cut off, empty, or the request failed.
    const cut = fixture(Agent, { semanticReply: () => ({ content: '{"choice":"act","evidence":"Bu sayfa', finishReason: 'length' }) });
    assert.deepEqual((await decide(cut, TR_REQUEST)).diagnostics.failure, 'truncated_response');
    const empty = fixture(Agent, { semanticReply: () => ({ content: '', reasoningContent: 'thinking', finishReason: 'stop' }) });
    assert.deepEqual([(await decide(empty, TR_REQUEST)).diagnostics.failure], ['reasoning_only']);
    const failed = fixture(Agent, { semanticReply: () => new Error('socket hang up') });
    const failure = await decide(failed, TR_REQUEST);
    assert.deepEqual([failure.verdict.choice, failure.diagnostics.mainModel, failure.diagnostics.failure], [null, 'failed', 'request_failed']);
    const outside = fixture(Agent, { semanticReply: () => json('click', TR_REQUEST) });
    assert.equal((await decide(outside, TR_REQUEST)).diagnostics.failure, 'choice_not_listed');
    // The route asks the decision model only.
    const route = fixture(Agent, { semanticReply: () => assert.fail('the route never asks the active model') });
    const { latencyMs, ...routed } = (await decide(route, TR_REQUEST, { mainModel: false })).diagnostics;
    assert.deepEqual(routed, { decisionModel: 'off', mainModel: 'not_asked', source: 'unavailable' });
    assert.ok(Number.isFinite(latencyMs));
    // An unsure decision model hands over to the active model; the trace
    // keeps what it leaned to.
    const settings = { decisionConfig: { provider: 'webbrain-cloud', model: 'jev-1.13.0' } };
    const unsure = fixture(Agent, {
      semanticReply: () => json('act', TR_REQUEST),
      decisionModel: { settings, verdict: { model: 'jev-1.13.0', answers: { run_mode: { type: 'choice', choice: 'answer', confidence: 0.612, probabilities: { answer: 0.612, act: 0.31 } } } } },
    });
    const handedOver = await decide(unsure, TR_REQUEST);
    assert.equal(handedOver.verdict.choice, 'act');
    assert.deepEqual([handedOver.diagnostics.decisionModel, handedOver.diagnostics.decisionModelChoice, handedOver.diagnostics.decisionModelConfidence,
      handedOver.diagnostics.model, handedOver.diagnostics.source], ['unsure', 'answer', 0.61, 'claude-sonnet-5-5-high', 'main_model']);
    // A sure decision model answers alone; asked again, the cache answers.
    const sure = fixture(Agent, {
      semanticReply: () => assert.fail('a sure decision model settles it'),
      decisionModel: { settings, verdict: { model: 'jev-1.13.0', answers: { run_mode: { type: 'choice', choice: 'act', confidence: 0.97, probabilities: { act: 0.97 } } } } },
    });
    const first = await decide(sure, TR_REQUEST);
    assert.deepEqual([first.verdict.choice, first.diagnostics.source, first.diagnostics.decisionModel, first.diagnostics.model],
      ['act', 'decision_model', 'answered', 'jev-1.13.0']);
    const again = await decide(sure, TR_REQUEST);
    assert.deepEqual([again.verdict.choice, again.diagnostics.source, again.diagnostics.answeredBy], ['act', 'cache', 'decision_model']);
  });
}
