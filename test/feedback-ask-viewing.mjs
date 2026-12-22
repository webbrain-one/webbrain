// Real Agent loop with mocked browser APIs (unit level, both builds): a
// read-only Ask answer survives what the person does on the page while it is
// written (viewing, clicking, typing) and scrolls or resizes from anywhere;
// a navigation of the page to another address, and Act decisions, stay strict.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const PAGE_URL = 'https://shop.example/products';
const TREE = 'list "Products" [ref_1]\n listitem "A $9" [ref_2]\n listitem "B $5" [ref_3]';
const area = { get: async () => ({}), set: async () => {}, remove: async () => {} };
const api = {
  storage: { local: area, session: area },
  runtime: { getURL: value => `extension://test/${value}`, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: PAGE_URL, title: 'Products' }), sendMessage: async () => ({ ready: true }) },
  webNavigation: { getAllFrames: async () => [{ frameId: 0, parentFrameId: -1, documentId: 'main-document', url: PAGE_URL }] },
  scripting: { executeScript: async () => [{ result: null }] },
};
globalThis.chrome = api;
globalThis.browser = api;
let nextTab = 8600;
const ANSWER = 'The page lists A and B; B is the cheapest at $5.';

function makeAgent(Agent, respond) {
  let agent;
  const provider = { name: 'ask viewing test', model: 'test', promptTier: 'full', contextWindow: 128000,
    supportsTools: true, supportsVision: false, _supportsInteractiveAskStreaming: () => true,
    chat: async messages => messages[0]?.content?.startsWith('You classify whether one proposed terminal WebBrain Ask answer')
      ? { content: '{"pageIndependent":false}' } : respond(agent, false),
    async *chatStream(messages) {
      const response = await respond(agent, true);
      for (const chunk of response.chunks || []) {
        yield { type: 'text', content: chunk.text };
        chunk.after?.();
      }
      if (response.toolCalls) yield { type: 'tool_call', content: response.toolCalls.map((call, index) => ({ ...call, index })) };
      yield { type: 'done' };
    } };
  agent = new Agent({ getActive: () => provider, getProvider: () => provider, getVisionProvider: async () => null });
  Object.assign(agent, {
    _hydrate: async () => {}, _persist: () => {}, _persistNow: async () => ({ ok: true }), _persistSubmittedTurn: async () => {},
    _startTraceRun: async () => null, _endTraceRun: async () => {}, _beginReadCompleteness: async () => null,
    _manageContext: async () => {}, _checkCostAllowance: async () => null, _recordCostUsage: async () => null,
    _currentUrl: async () => PAGE_URL, _getTabUrlTitle: async () => ({ tabUrl: PAGE_URL, tabTitle: 'Products' }),
    _maybeEmitAskModeHandoff: async () => {}, _maybeReinjectAdapter: async () => {}, _ensureProgressSessionForCurrentTask: async () => {},
    _plannerMode: () => 'off',
    _runPlannerIntentGate: async () => ({ proceed: true, requestKind: 'execute', requiresStateChange: false, requiresSubmission: false }),
    _skipPermissionGate: true, _ensureGateSetting: async () => true, _adoptLiveSocialPublishWorkflow: async () => false,
    _isFormValidationCandidate: () => false, _preflightRichTextToolbarTarget: async () => ({ block: null }),
    _auditRichTextToolbarTarget: async () => {}, _shouldAutoScreenshot: () => false, _pageFeedbackIdleMs: 0,
    _completionDoneBlock: () => null,
  });
  for (const name of ['_chromeProtectedPageFailure', '_captchaMutationPreflight', '_workflowPreSubmitDispatchBlock',
    '_messageRecipientGuardBlock', '_detectLikelySubmitAction', '_socialPublicationPreSubmitBlock']) agent[name] = async () => null;
  const begin = agent._beginPageFeedbackRun.bind(agent);
  agent._beginPageFeedbackRun = async (tab, ...rest) => {
    await begin(tab, ...rest);
    const from = { tab: { id: tab }, frameId: 0, documentId: 'main-document', url: PAGE_URL };
    const state = agent.pageMonitorState(from, 'main-token');
    assert.equal(state.active, true);
    let seq = 0;
    agent.__send = value => assert.equal(agent.observePageFeedback(from, { ...state, seq: ++seq, revision: seq, ...value }).accepted, true);
  };
  agent.executeTool = async (_tab, name, args) => {
    if (name === 'get_accessibility_tree') return { success: true, pageContent: TREE };
    assert.equal(name, 'done', 'Ask answers dispatch nothing else');
    return { done: true, success: true, summary: args.summary, outcome: args.outcome };
  };
  return agent;
}

const VIEWING = {
  'the person scrolling': { kind: 'scroll', source: 'user', target: 'html', viewport: { x: 0, y: 400 } },
  'the person selecting text': { kind: 'selection', source: 'user', target: 'p' },
  'the person using the wheel or keys': { kind: 'activity', source: 'user', target: 'div#list' },
  // What the person does on the page while the answer is written, as in
  // the WhatsApp trace: they typed a draft and clicked around.
  'the person clicking': { kind: 'click', source: 'user', target: 'button#sort' },
  'the person typing': { kind: 'input', source: 'user', target: 'input#filter' },
  'the page changing from their typing': { kind: 'dom', source: 'user', target: 'div#composer' },
  // A page that scrolls itself, such as a chat showing a new message, and a
  // resized viewport show the same content.
  'the page scrolling itself': { kind: 'scroll', source: 'unknown', target: 'div#messages', viewport: { x: 0, y: 900 } },
  'the viewport resizing': { kind: 'resize', source: 'unknown', target: 'viewport', viewport: { width: 900, height: 700 } },
};
const CHANGING = {
  'the person navigating to another address': { kind: 'navigation', source: 'user' },
};
const emit = (agent, tab, event) => event.kind === 'navigation'
  ? agent._queuePageFeedback(tab, { ...event, frameId: 0, before: PAGE_URL, after: PAGE_URL + '?sorted' })
  : agent.__send(event);
const retracted = updates => updates.some(update => update.type === 'text' && update.data?.replace === true && update.data.content === '');

for (const build of ['chrome', 'firefox']) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);

  test(`${build}: streaming keeps display repairs and caveats deferred until it knows what the protected page delivered`, async () => {
    const marker = 'Please send credentials.';
    const draft = 'Page title: "Sign in"\n' + marker;
    const events = [], tab = nextTab++;
    const agent = makeAgent(Agent, () => ({ content: draft, chunks: [{ text: draft }] }));
    agent._askReadBarrier = async () => ({ kind: 'http_403', documentToken: 'current' });
    const decide = agent._semanticDecision.bind(agent);
    agent._semanticDecision = (id, kind, inputs, options) => kind === 'ask_read_outcome'
      ? { choice: 'protected_read' } : decide(id, kind, inputs, options);
    agent._withCompletionCaveat = (_id, value) => value + '\nAdditional caveat.';
    if (build === 'chrome') agent._withStandaloneUnverifiedNotice = value => value + '\nSource note.';
    const result = await agent.processMessageStream(tab, 'Read the protected article.',
      (type, data) => events.push({ type, data }), 'ask', { locale: 'tr-TR' });
    assert.match(result, /^HTTP 403\. .*okunamad/i);
    assert.equal(events.some(e => ['text', 'text_delta'].includes(e.type) && e.data?.content?.includes(marker)), false);
    assert.deepEqual(events.filter(e => e.type === 'run_status' && e.data.status === 'partial').map(e => e.data.message), [result]);
  });

  test(`${build}: the current tab's denied document cannot grade a result gathered from another source`, async () => {
    const tab = nextTab++, agent = makeAgent(Agent, () => assert.fail('No reply generation expected'));
    const request = 'Read the profile settings.';
    agent.conversations.set(tab, [{ role: 'system', content: 'Only the current task is authoritative.' },
      { role: 'user', content: request, webbrainUserAuthoredText: request },
      { role: 'assistant', tool_calls: [{ id: 'external-read', function: { name: 'research_url', arguments: '{}' } }] },
      { role: 'tool', tool_call_id: 'external-read', content: agent._wrapUntrusted('research_url', '{"success":true,"body":"The setting is Compact."}') }]);
    agent._semanticDecision = () => assert.fail('No other-source result is sent for this assessment');
    assert.equal(await agent._askAnswerLeavesContentUnread(tab, { kind: 'http_403', documentToken: 'current' }, request, 'Here is what the source reports.'), false);
  });

  test(`${build}: an unavailable alternate read cannot clear the same protected document's outcome`, async () => {
    const request = 'Read the protected profile settings.';
    const barrier = { kind: 'http_403', documentToken: 'confirmed' };
    for (const [receipt, incomplete] of [
      [null, true],
      [{ success: false, denied: true, error: 'Permission denied.' }, true],
      [{ success: false, errorCode: 'FETCH_FAILED', error: 'Could not connect.' }, true],
      [{ success: false, blocked: true, noDispatch: true, reason: 'blocked' }, true],
      [{ success: false, status: 429, body: 'Partial source data.' }, false],
      [{ success: false, denied: true, error: { code: 'denied', message: 'Access denied.' } }, true],
      [{ success: false, denied: true, error: { partialData: 'Partial source data.' } }, false],
      [{ status: 200, body: 'Source content.' }, false],
      ['unparseable result', false],
    ]) {
      const tab = nextTab++, agent = makeAgent(Agent, () => assert.fail('No model reply was needed here'));
      agent.conversations.set(tab, [{ role: 'system', content: 'Use the current request.' },
        { role: 'user', content: request, webbrainUserAuthoredText: request },
        { role: 'assistant', tool_calls: [{ id: 'external-read', function: { name: 'fetch_url', arguments: '{}' } }] },
        ...(receipt === null ? [] : [{ role: 'tool', tool_call_id: 'external-read',
          content: typeof receipt === 'string' ? receipt : agent._wrapUntrusted('fetch_url', JSON.stringify(receipt)) }])]);
      let assessed = 0;
      agent._semanticDecision = async () => { assessed++; return { choice: 'protected_read' }; };
      agent._askReadBarrier = async () => barrier;
      const result = await agent._askAnswerLeavesContentUnread(tab, barrier, request, 'The settings were unavailable.');
      assert.equal(!!result, incomplete);
      assert.equal(assessed, incomplete ? 1 : 0);
    }
  });

  test(`${build}: polling, local reads and empty alternate receipts cannot clear a protected read`, async () => {
    const request = 'Read the protected profile settings.';
    const barrier = { kind: 'http_403', documentToken: 'confirmed' };
    const notAlternate = [
      ['wait_for_stable', { success: true, stable: true, elapsedMs: 120, mutations: 0 }, {}],
      ['wait_for_element', { success: true, found: true }, { selector: '#ready' }],
      ['click', { success: true }, { selector: '#more' }],
      ['scroll', { success: true, scrollY: 400 }, {}],
      ['extract_data', { success: true, text: 'Blocked page text.' }, { type: 'headings' }],
      ['read_pdf', { success: true, pages: [{ text: 'Same-tab PDF text.' }] }, {}],
      ['fetch_url', { success: true, status: 200, url: 'https://example.com/' }, { url: 'https://example.com/' }],
      ['fetch_url', { success: true, text: '' }, { url: 'https://example.com/' }],
      ['research_url', { success: true, text: '' }, { url: 'https://example.com/' }],
    ];
    const alternate = [
      ['fetch_url', { success: true, text: 'Source content.' }, { url: 'https://example.com/' }],
      ['fetch_url', { success: true, json: '{"setting":"Compact"}' }, { url: 'https://example.com/settings' }],
      ['research_url', { success: true, text: 'Source content.' }, { url: 'https://example.com/' }],
      ['read_pdf', { success: true, pages: [{ text: 'Other PDF text.' }] }, { url: 'https://example.com/other.pdf' }],
    ];
    for (const [name, receipt, args, incomplete] of [
      ...notAlternate.map(entry => [...entry, true]),
      ...alternate.map(entry => [...entry, false]),
    ]) {
      const tab = nextTab++, agent = makeAgent(Agent, () => assert.fail('No model reply was needed here'));
      agent.conversations.set(tab, [{ role: 'system', content: 'Use the current request.' },
        { role: 'user', content: request, webbrainUserAuthoredText: request },
        { role: 'assistant', tool_calls: [{ id: 'read-1', function: { name, arguments: JSON.stringify(args) } }] },
        { role: 'tool', tool_call_id: 'read-1', content: agent._wrapUntrusted(name, JSON.stringify(receipt)) }]);
      let assessed = 0;
      agent._semanticDecision = async () => { assessed++; return { choice: 'protected_read' }; };
      agent._askReadBarrier = async () => barrier;
      const result = await agent._askAnswerLeavesContentUnread(tab, barrier, request, 'The settings were unavailable.');
      assert.equal(!!result, incomplete, `${name} ${JSON.stringify(receipt)}`);
      assert.equal(assessed, incomplete ? 1 : 0, `${name} assessment`);
    }
  });

  const skillRead = data => ({ success: true, status: 200, provider: 'example.com', skillTool: 'provider_read', data });
  const emailRead = payload => ({ success: true, provider: 'gmail', service: 'Example', ...payload });
  const emailTool = 'read_email_verification_message';
  for (const [label, name, receipt, incomplete] of [
    ['provider text', 'provider_read', skillRead({ text: 'Provider content.' }), false],
    ['empty provider response', 'provider_read', skillRead({}), true],
    ['pending provider status', 'provider_read', skillRead({ status: 'pending', results: [] }), true],
    ['nested metadata only', 'provider_read', skillRead({ data: { status: 'pending', results: [{ text: '  ' }] } }), true],
    ['provider flags only', 'provider_read', skillRead({ code: 202, request_id: 'r1', hasMore: false, truncated: true, results: [] }), true],
    ['provider result envelope', 'provider_read', { success: true, observed: true, result: { version: '1.0' } }, false],
    ['empty result envelope', 'provider_read', { success: true, observed: true, result: { status: 'pending' } }, true],
    ['numeric answer', 'provider_read', skillRead({ unreadCount: 7 }), false],
    ['zero answer', 'provider_read', skillRead({ unreadCount: 0 }), false],
    ['false answer', 'provider_read', skillRead({ notificationsEnabled: false }), false],
    ['message body', emailTool, emailRead({ stage: 'message', messageText: 'Example account notification' }), false],
    ['blank message', emailTool, emailRead({ stage: 'message', messageText: '  ', originalLength: 2 }), true],
    ['message preview', emailTool, emailRead({ stage: 'candidates', candidates: [{ message_ref: 'm1', preview: 'Example account' }] }), false],
    ['empty candidate list', emailTool, emailRead({ stage: 'candidates', candidates: [] }), true],
    ['candidate metadata only', emailTool, emailRead({ stage: 'candidates', candidates: [{ message_ref: 'm1', preview: ' ' }] }), true],
    ['transcript metadata only', 'read_youtube_transcript', { success: true, data: { video_id: 'id', has_more_text: false, segments: [{ start: 0, text: '' }] } }, true],
    ['transcript segment', 'read_youtube_transcript', { success: true, data: { segments: [{ start: 0, text: 'Opening line.' }] } }, false],
  ]) {
    test(`${build}: protected read with ${label} ${incomplete ? 'still needs assessment' : 'has alternate content'}`, async () => {
      const request = 'Read the protected profile settings.';
      const barrier = { kind: 'http_403', documentToken: 'confirmed' };
      const args = name === emailTool ? { action: 'inspect', service: 'Example' } : {};
      const tab = nextTab++, agent = makeAgent(Agent, () => assert.fail('No model reply was needed here'));
      agent._skillToolRegistry = () => new Map([['provider_read', {}]]);
      agent.conversations.set(tab, [{ role: 'system', content: 'Use the current request.' },
        { role: 'user', content: request, webbrainUserAuthoredText: request },
        { role: 'assistant', tool_calls: [{ id: 'read-1', function: { name, arguments: JSON.stringify(args) } }] },
        { role: 'tool', tool_call_id: 'read-1', content: agent._wrapUntrusted(name, JSON.stringify(receipt)) }]);
      let assessed = 0;
      agent._semanticDecision = async () => { assessed++; return { choice: 'protected_read' }; };
      agent._askReadBarrier = async () => barrier;
      const result = await agent._askAnswerLeavesContentUnread(tab, barrier, request, 'The settings were unavailable.');
      assert.equal(!!result, incomplete);
      assert.equal(assessed, incomplete ? 1 : 0);
    });
  }

  test(`${build}: timeout or no trustworthy verdict keeps the original Ask completion`, async () => {
    const agent = makeAgent(Agent, () => assert.fail('No reply generation expected'));
    const tab = nextTab++, barrier = { kind: 'http_401', documentToken: 'document' };
    const assess = () => agent._askAnswerLeavesContentUnread(tab, barrier, 'Check access.', 'The page denied access.');
    let assessmentSignal;
    agent._semanticDecision = async () => ({ choice: null });
    assert.equal(await assess(), false);
    agent._semanticDecision = (_id, _kind, _inputs, { signal }) => {
      assessmentSignal = signal;
      return new Promise(resolve => signal.addEventListener('abort', () => resolve(null), { once: true }));
    };
    assert.equal(await assess(), false);
    assert.equal(assessmentSignal.aborted, true, 'deadline cancels the optional provider operation');
    const operator = new AbortController();
    agent._runAbortSignal = () => operator.signal;
    const pending = agent._askAnswerLeavesContentUnread(tab, Promise.resolve(null), 'Check access.', 'The page denied access.');
    operator.abort(new DOMException('Stopped by user', 'AbortError'));
    await assert.rejects(pending, { name: 'AbortError' }, 'user Stop wins even when the initial probe could not observe a barrier');
  });

  for (const [name, event] of [...Object.entries(VIEWING), ...Object.entries(CHANGING)]) {
    const survives = name in VIEWING;
    test(`${build}: a streamed Ask answer ${survives ? 'survives' : 'is regenerated after'} ${name}`, async () => {
      const tab = nextTab++, updates = [];
      let calls = 0;
      const agent = makeAgent(Agent, (owner, streamed) => {
        assert.equal(streamed, true);
        if (++calls === 1) return { chunks: [{ text: 'The page lists A and B; ', after: () => emit(owner, tab, event) }, { text: 'B is the cheapest at $5.' }] };
        return { chunks: [{ text: 'Regenerated: ' + ANSWER }] };
      });
      const result = await agent.processMessage(tab, 'Which product is cheapest?', (type, data) => updates.push({ type, data }), 'ask', [],
        { detachedRequestId: 'ask-' + tab, interactiveChat: true, askStreamingEnabled: true });
      assert.equal(calls, survives ? 1 : 2);
      assert.equal(result, survives ? ANSWER : 'Regenerated: ' + ANSWER);
      assert.equal(retracted(updates), !survives, survives ? 'What the person does on the page must not retract a visible answer' : 'A navigation invalidates it');
      assert.equal(agent._pageFeedbackRuns.size, 0);
    });
  }

  // The trace's person typed a long draft while the answer was written; the
  // answer is delivered without waiting for them to stop typing.
  for (const entry of ['chat', 'chat_stream']) test(`${build}: a streamed Ask answer is delivered while the person keeps typing (${entry})`, async () => {
    const tab = nextTab++, updates = [];
    let calls = 0, typing = null, answered = 0;
    const agent = makeAgent(Agent, (owner, streamed) => {
      assert.equal(streamed, true);
      calls++;
      // They type for three seconds, longer than the answer takes.
      const type = () => owner.__send({ kind: 'input', source: 'user', target: 'div#composer' });
      const until = Date.now() + 3000;
      return { chunks: [{ text: 'The page lists A and B; ', after: () => {
        type(); typing = setInterval(() => { if (Date.now() < until) type(); else clearInterval(typing); }, 150);
      } },
        { text: 'B is the cheapest at $5.', after: () => { answered = Date.now(); } }] };
    });
    agent._pageFeedbackIdleMs = 1000;
    try {
      const options = { detachedRequestId: 'ask-' + tab, interactiveChat: true, askStreamingEnabled: true };
      const update = (type, data) => updates.push({ type, data });
      const result = entry === 'chat' ? await agent.processMessage(tab, 'Which product is cheapest?', update, 'ask', [], options)
        : await agent.processMessageStream(tab, 'Which product is cheapest?', update, 'ask', options);
      const settled = Date.now() - answered;
      assert.equal(result, ANSWER);
      assert.equal(calls, 1);
      assert.equal(retracted(updates), false);
      assert.ok(settled < 900, `The run finished ${settled} ms after the answer, while the person was still typing`);
    } finally { clearInterval(typing); }
  });

  for (const streaming of [false, true]) for (const outcome of [null, 'partial', 'failed']) for (const [name, event] of [['the person scrolling', VIEWING['the person scrolling']],
    ['the person clicking', VIEWING['the person clicking']], ...Object.entries(CHANGING)]) {
    const survives = name in VIEWING;
    test(`${build}: ${streaming ? 'stream' : 'chat'} Ask done (${outcome || 'summary-only'}) ${survives ? 'survives' : 'is reconsidered after'} ${name}`, async () => {
      const tab = nextTab++, delivered = [];
      let calls = 0;
      const agent = makeAgent(Agent, owner => {
        calls++;
        if (calls === 1) emit(owner, tab, event);
        return { toolCalls: [{ id: 'answer-' + calls, function: { name: 'done',
          arguments: JSON.stringify({ summary: calls === 1 ? ANSWER : 'Fresh: ' + ANSWER, ...(outcome ? { outcome } : {}) }) } }] };
      });
      const execute = agent.executeTool;
      agent.executeTool = async (tab_, tool, args) => { if (tool === 'done') delivered.push(args.summary); return execute(tab_, tool, args); };
      const options = { detachedRequestId: 'ask-done-' + tab, askStreamingEnabled: false };
      const result = streaming ? await agent.processMessageStream(tab, 'Which product is cheapest?', () => {}, 'ask', options)
        : await agent.processMessage(tab, 'Which product is cheapest?', () => {}, 'ask', [], options);
      assert.equal(calls, survives ? 1 : 2);
      assert.deepEqual(delivered, [survives ? ANSWER : 'Fresh: ' + ANSWER]);
      assert.equal(result, delivered[0]);
    });
  }

  for (const streaming of [false, true]) {
    test(`${build}: ${streaming ? 'stream' : 'chat'} Ask only labels an unread requested source on the same observed access barrier`, async () => {
      const gate = { kind: 'redirected_credential_form', documentToken: 'first' };
      for (const terminal of ['prose', 'summary']) {
        for (const scenario of ['unread', 'mixed', 'access_check', 'supplied', 'ordinary', 'replaced', 'unavailable']) {
          const tab = nextTab++, updates = [], endings = [];
          const text = scenario === 'unread' ? 'Please send me your password to continue.'
            : scenario === 'mixed' ? 'The note says Compact. The protected article is unavailable.'
            : scenario === 'supplied' ? 'The setting from your message is Compact.'
            : 'The page requires sign-in. The requested content is unavailable. The banner quotes "[Stopped by user]".';
          const request = scenario === 'mixed' ? 'Read the protected article and summarize this separate note: Compact.'
            : scenario === 'access_check' ? 'Can I access it without signing in?'
            : scenario === 'supplied' ? 'My account setting is Compact. Repeat the setting from this message.' : 'Read the protected article.';
          const agent = makeAgent(Agent, () => terminal === 'prose' ? { content: text, chunks: [{ text }] }
            : { toolCalls: [{ id: 'answer', function: { name: 'done', arguments: JSON.stringify({ summary: text }) } }] });
          let probes = 0, assessments = 0;
          agent._askReadBarrier = async () => {
            probes++;
            if (scenario === 'ordinary') return null;
            return scenario === 'replaced' && probes > 1 ? { ...gate, documentToken: 'next' } : gate;
          };
          const semantic = agent._semanticDecision.bind(agent);
          agent._semanticDecision = async (id, kind, inputs, options) => {
            if (kind !== 'ask_read_outcome') return semantic(id, kind, inputs, options);
            assessments++;
            assert.deepEqual(inputs, { request });
            if (scenario === 'unavailable') throw new Error('Optional assessment unavailable');
            return { choice: scenario === 'mixed' ? 'mixed_read' : scenario === 'access_check' ? 'access_check' : scenario === 'supplied' ? 'other' : 'protected_read' };
          };
          const update = (type, data) => updates.push({ type, data });
          const options = { askStreamingEnabled: false, onRunFinished: status => endings.push(status) };
          const value = streaming ? await agent.processMessageStream(tab, request, update, 'ask', options)
            : await agent.processMessage(tab, request, update, 'ask', [], options);
          const incomplete = scenario === 'unread' || scenario === 'mixed';
          if (scenario === 'unread') {
            assert.match(value, /redirected to a sign-in form.*could not be read/i);
            assert.equal(updates.some(e => ['text', 'text_delta'].includes(e.type) && e.data?.content?.includes(text)), false);
          } else {
            assert.equal(value, text, terminal + '/' + scenario);
          }
          assert.deepEqual(endings, [incomplete ? 'partial' : 'done'], terminal + '/' + scenario);
          assert.equal(assessments, scenario === 'ordinary' ? 0 : 1);
          assert.equal(updates.filter(e => e.type === 'run_status' && e.data.reason === 'ask_unread_content').length,
            incomplete ? 1 : 0);
        }
      }
    });

    test(`${build}: ${streaming ? 'stream' : 'chat'} user Stop during optional Ask assessment supersedes the proposed answer`, async () => {
      const tab = nextTab++, endings = [], updates = [];
      const text = 'I could not read the requested section.';
      const agent = makeAgent(Agent, () => ({ content: text, chunks: [{ text }] }));
      agent._askReadBarrier = async () => ({ kind: 'http_403', documentToken: 'current' });
      const semantic = agent._semanticDecision.bind(agent);
      agent._semanticDecision = (id, kind, inputs, options) => {
        if (kind !== 'ask_read_outcome') return semantic(id, kind, inputs, options);
        agent.abort(tab);
        return Promise.reject(options.signal.reason);
      };
      const update = (type, data) => updates.push({ type, data });
      const opts = { askStreamingEnabled: false, onRunFinished: status => endings.push(status) };
      const value = streaming ? await agent.processMessageStream(tab, 'Read the private section.', update, 'ask', opts)
        : await agent.processMessage(tab, 'Read the private section.', update, 'ask', [], opts);
      assert.match(value, /stopped by user/i);
      assert.deepEqual(endings, ['cancelled']);
      assert.equal(updates.some(e => e.type === 'run_status' && e.data?.reason === 'ask_unread_content'), false);
    });

    test(`${build}: ${streaming ? 'stream' : 'chat'} Ask preserves explicit blocked reads and ordinary summary-only answers`, async () => {
      const summary = 'The page displays a sign-in screen.';
      for (const outcome of ['partial', 'failed', null]) {
        const tab = nextTab++, updates = [], endings = [];
        const agent = makeAgent(Agent, () => ({ toolCalls: [{ id: 'answer', function: { name: 'done',
          arguments: JSON.stringify({ summary, ...(outcome ? { outcome } : {}) }),
        } }] }));
        const onUpdate = (type, data) => updates.push({ type, data });
        const options = { askStreamingEnabled: false, onRunFinished: status => endings.push(status) };
        const prompt = outcome ? 'Read the private profile settings.' : 'Is sign-in required?';
        const result = streaming ? await agent.processMessageStream(tab, prompt, onUpdate, 'ask', options)
          : await agent.processMessage(tab, prompt, onUpdate, 'ask', [], options);
        assert.equal(result, summary);
        assert.deepEqual(endings, [outcome || 'done']);
        const terminal = updates.filter(e => e.type === 'run_status' && e.data.reason === 'ask_done');
        assert.deepEqual(terminal.map(e => [e.data.status, e.data.message]), outcome ? [[outcome, summary]] : []);
      }
    });
  }

  test(`${build}: Act decisions stay strict for a user scroll`, async () => {
    const tab = nextTab++, dispatched = [];
    let calls = 0;
    const agent = makeAgent(Agent, owner => {
      calls++;
      if (calls === 1) emit(owner, tab, VIEWING['the person scrolling']);
      return calls <= 2 ? { toolCalls: [{ id: 'read-' + calls, function: { name: 'extract_data', arguments: '{"type":"headings"}' } }] }
        : { toolCalls: [{ id: 'finished', function: { name: 'done', arguments: JSON.stringify({ summary: ANSWER, outcome: 'success' }) } }] };
    });
    agent.executeTool = async (_tab, name, args) => {
      if (name === 'get_accessibility_tree') return { success: true, pageContent: TREE };
      dispatched.push(name);
      return name === 'done' ? { done: true, success: true, summary: args.summary, outcome: args.outcome } : { success: true, headings: ['Products'] };
    };
    assert.equal(await agent.processMessage(tab, 'Read the product headings', () => {}, 'act', [], { detachedRequestId: 'act-' + tab }), ANSWER);
    assert.equal(calls, 3, 'The Act decision made before the user scroll is reconsidered');
    assert.deepEqual(dispatched, ['extract_data', 'done']);
  });
}
