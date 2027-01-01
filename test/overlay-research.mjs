import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const url = 'https://arxiv.org/abs/1706.03762v7?ref=private-marker';
const sender = { id: 'self', tab: { id: 7, url, title: 'private-title' }, frameId: 0,
  documentId: 'doc', documentLifecycle: 'active', url };
const request = (text, extra = {}) => ({
  type: 'WB_OVERLAY_RUN', requestId: 'initial', text, displayQuestion: text,
  mode: 'ask', uiMode: 'act', research: true, ...extra,
});
const offer = { recoveryId: 'live', retryMode: 'retry' };
const retry = { type: 'WB_OVERLAY_RECOVER', requestId: 'next', failedRequestId: 'initial',
  recoveryId: 'live', choice: 'retry' };

test('Chrome and Firefox ship the same overlay run boundary', async () => {
  for (const file of ['overlay-runs.js', 'ui/research-catalog.js']) {
    const source = build => readFile(new URL('../src/' + build + '/src/' + file, import.meta.url), 'utf8');
    assert.equal(await source('chrome'), await source('firefox'));
  }
});

for (const build of ['chrome', 'firefox']) {
  const base = new URL('../src/' + build + '/src/', import.meta.url);
  const { createOverlayRuns } = await import(new URL('overlay-runs.js', base));
  const { compactRunUiData } = await import(new URL('run-ui-journal.js', base));
  const { createResearchAction } = await import(new URL('ui/research-commands.js', base));

  function fixture({ fail = false, pending = null } = {}) {
    const calls = [], messages = [], choices = [], approvals = [];
    const states = new Map(), active = new Set(), selectionGroundingScopes = new Map();
    const live = { running: true, runId: 'run' };
    const runs = createOverlayRuns({
      states, active, assertIdle() {}, isOverlaySender: from => from.id === sender.id,
      getOwner: tab => ({ requestId: states.get(tab).requestId, overlay: true }),
      tabs: { sendMessage: async (id, data) => { messages.push(data); return { ok: true }; } },
      agent: {
        selectionGroundingScopes, activeRunState: () => live,
        _pendingFailureRecoveryForUi: () => offer,
        requestFailureRecovery(...args) { choices.push(args); return { ok: true, continue: args[2] === 'retry' }; },
        submitClarifyResponse(...args) { approvals.push(args); return true; },
      },
      clarificationAnswered() {},
      launch(action, msg) {
        calls.push({ action, ...msg });
        return Promise.resolve().then(() => {
          if (fail && action === 'chat') runs.update(7, msg.requestId, 'failure_recovery', offer);
          return pending?.promise || { content: 'Reply', updates: ['private-trace'] };
        });
      },
    });
    return { runs, calls, messages, choices, approvals, states, active, selectionGroundingScopes, live };
  }

  test(build + ' shares only links from successful public reads and preserves the measured page on retry', async () => {
    const f = fixture({ fail: true });
    const running = f.runs.run(request('/paper --verify [9]'), sender);
    const source = 'https://arxiv.org/pdf/1705.03122v2';
    function read(link, page, success = true, requestId = 'initial') {
      f.runs.update(7, requestId, 'tool_call', { name: 'read_pdf', args: { url: link } });
      f.runs.update(7, requestId, 'tool_result', { name: 'read_pdf', evidencePage: page,
        result: { success, totalPages: 15, pages: ['private text'] } });
    }
    read(source + '#page=11');
    read(source, 7);
    read(source, 4);
    read('https://arxiv.org/pdf/1706.03762v7?token=private', 5);
    read('https://arxiv.org/pdf/1705.03122v3', 7, false);
    read('https://arxiv.org/pdf/1705.03122v1', 7, true, 'old');
    const expected = [{ url: source + '#page=7', title: '' }];
    assert.deepEqual((await running).sources, expected);
    assert.deepEqual(f.messages.at(-1).sources, expected);
    assert.deepEqual((await f.runs.run(retry, sender)).sources, expected);
    assert.deepEqual(f.states.get(7).turns.at(-1).sources, expected);
    assert.doesNotMatch(JSON.stringify(f.states.get(7).turns), /private/);
    const lit = await f.runs.run(request('/lit vision', { requestId: 'new' }), sender);
    assert.equal(lit.sources, undefined);
  });

  test(build + ' paper summary keeps only measured excerpt locations across replay and retry', async () => {
    const f = fixture({ fail: true });
    const running = f.runs.run(request('/paper'), sender);
    const pdf = 'https://arxiv.org/pdf/1706.03762v7';
    const locations = [{ page: 1, label: 'abstract' }, { page: 8, label: 'results table' }, { page: 8, label: 'results prose' }];
    function read(url, evidencePages, success = true) {
      f.runs.update(7, 'initial', 'tool_call', { name: 'read_pdf', args: { url } });
      const compact = event => compactRunUiData('tool_result', event);
      f.runs.update(7, 'initial', 'tool_result', compact(compact({ name: 'read_pdf', evidencePages,
        result: { success, totalPages: 12, pages: ['private PDF text'] } })));
    }
    read(pdf + '#page=12');
    read(pdf, [...locations.map(row => ({ ...row, text: 'private quote' })), { page: 13, label: 'method' },
      { page: 9, label: 'private label' }]);
    read(pdf, locations);
    read(pdf);
    read(pdf + '?token=private', locations);
    read('https://arxiv.org/pdf/1706.03762v6', locations, false);
    const expected = [{ url: pdf, title: '', evidencePages: locations }];
    assert.deepEqual((await running).sources, expected);
    assert.deepEqual(f.messages.at(-1).sources, expected);
    assert.deepEqual((await f.runs.run(retry, sender)).sources, expected);
    assert.deepEqual(f.states.get(7).turns.at(-1).sources, expected);
    assert.doesNotMatch(JSON.stringify(f.states.get(7).turns), /private/);
  });

  test(build + ' paper commands use the extension action and current tab, with no hidden text in the overlay transcript', async () => {
    for (const [text, flag, input, tool] of [
      ['/paper', '', '', 'read_page'],
      ['/paper --verify', 'verify', '', 'get_selection'],
      ['/paper --verify Table 2, ConvS2S Ensemble [9], EN-DE', 'verify', 'Table 2, ConvS2S Ensemble [9], EN-DE', 'read_page'],
      ['/paper --compare https://arxiv.org/abs/2001.00001v2', 'compare', 'https://arxiv.org/abs/2001.00001v2', 'read_page'],
    ]) {
      const f = fixture();
      const running = f.runs.run(request(text), sender);
      assert.equal(f.calls.length, 1, 'reserve the run before yielding');
      const expected = createResearchAction({ command: 'paper', flag, input, pageInfo: { url } });
      assert.deepEqual(f.calls[0], { action: 'chat', tabId: 7, requestId: 'initial', mode: 'ask',
        overlayResearch: 'paper', text: expected.prompt, recommendedAction: expected.runOptions });
      assert.equal(f.calls[0].recommendedAction.tool, tool);
      assert.match(f.calls[0].text, /arxiv\.org\/pdf\/1706\.03762v7/);
      assert.doesNotMatch(JSON.stringify(f.calls), /private-marker|private-title/);
      const state = f.states.get(7);
      assert.equal(state.research, 'paper');
      assert.equal(state.mode, 'ask');
      assert.equal(state.uiMode, 'act');
      assert.equal(state.question, text);
      assert.equal(state.turns.at(-1).question, text);
      assert.ok((await running).ok);
      assert.doesNotMatch(JSON.stringify([state.turns, f.messages]), /private-trace|read_page|candidatePassages|private-marker/);
    }
  });

  test(build + ' literature retains Crossref metadata after an OpenAlex rate limit and a retry', async () => {
    const f = fixture({ fail: true });
    const running = f.runs.run(request('/lit self supervised speech recognition'), sender);
    const work = { url: 'https://doi.org/10.5220/0012396300003654', title: 'Speech recognition', access: 'metadata-only' };
    const read = data => f.runs.update(7, 'initial', 'tool_result', { name: 'fetch_url', ...data });
    read({ result: { status: 429, success: false }, openAlex: [work] });
    read({ result: { success: true }, crossref: [work, work, { ...work, url: 'https://openalex.org/W1' },
      { ...work, url: 'https://doi.org/10.1122/else', access: 'abstract-only' }] });
    const expected = [{ ...work, index: 'Crossref' }];
    assert.deepEqual((await running).sources, expected);
    assert.deepEqual((await f.runs.run(retry, sender)).sources, expected);
    assert.deepEqual(f.states.get(7).turns.at(-1).sources, expected);
  });

  test(build + ' literature uses web-only Ask for the original draft and a recovery with no page data or new authority', async () => {
    const f = fixture({ fail: true });
    const text = '/lit --author Kai Han';
    const running = f.runs.run(request(text, { uiMode: 'auto' }), { ...sender, tab: { id: 7 } });
    const work = { url: 'https://doi.org/10.1109/tpami.2022.3152247', title: 'A Survey on Vision Transformer', access: 'abstract-only' };
    for (const url of [work.url, work.url.toUpperCase(), 'https://doi.org.evil.org/10.1234/abcd']) {
      f.runs.update(7, 'initial', 'tool_result', { name: 'fetch_url', result: { success: true }, openAlex: [{ ...work, url }] });
    }
    const first = await running;
    assert.deepEqual(first.sources, [work]);
    assert.deepEqual(first.recovery, offer);
    const expected = createResearchAction({ command: 'lit', flag: 'author', input: 'Kai Han' });
    const policy = { tabId: 7, mode: 'ask', overlayResearch: 'lit', standaloneChat: true, standaloneWebTools: true };
    assert.deepEqual(f.calls[0], { ...policy, action: 'chat', requestId: 'initial', text: expected.prompt });
    assert.doesNotMatch(f.calls[0].text, /1706\.03762|private-marker|private-title/);
    assert.equal(f.states.get(7).research, 'lit');
    assert.equal(f.states.get(7).question, text);
    f.selectionGroundingScopes.set(7, {});
    assert.equal((await f.runs.run(retry, sender)).ok, false);
    assert.equal(f.choices.length, 0);
    f.selectionGroundingScopes.clear();
    const result = await f.runs.run({ ...retry, mode: 'dev', text: 'Different task', tabId: 100,
      standaloneChat: false, research: 'paper', recommendedAction: { tool: 'read_page' } }, sender);
    assert.ok(result.ok);
    assert.deepEqual(result.sources, [work]);
    assert.deepEqual(f.calls[1], { ...policy, action: 'continue', requestId: 'next' });
    assert.deepEqual(f.choices, [[7, 'live', 'retry', 'next']]);
    assert.equal(f.states.get(7).turns.length, 1);
    assert.equal(f.states.get(7).turns[0].question, text);
    assert.equal(f.states.get(7).uiMode, 'auto');
    await f.runs.run({ type: 'WB_OVERLAY_RUN', requestId: 'plain', text: 'Regular question', mode: 'act' }, sender);
    assert.deepEqual(f.calls[2], { action: 'chat', tabId: 7, mode: 'act', requestId: 'plain', text: 'Regular question' });
    assert.equal(f.states.get(7).research, undefined);
  });

  test(build + ' research rejects malformed payloads, stale paper sources and selection-bound conversations before launch', async () => {
    const f = fixture();
    for (const draft of ['/paper --bad', '/lit', '/lit --author', '/lit --deep --draft topic', '/lit --help',
      '/paper --verify --cite', '/paper --compare https://example.org/?token=secret', '/paper --audit http://localhost/repo',
      '/ask /lit topic', 'Ordinary question']) {
      assert.equal((await f.runs.run(request(draft), sender)).ok, false, draft);
    }
    for (const patch of [{ mode: 'act' }, { uiMode: 'dev' }, { displayQuestion: '/paper' },
      { research: 'lit' }, { research: false }, { tabId: 100 }, { workflowId: 'x' }, { workflowHandle: 'x' },
      { attachments: [{ name: 'private' }] }, { recommendedAction: { id: 'summarize-paper' } },
      { standaloneChat: false }, { apiMutationsAllowed: true }, { overlayResearch: 'lit' },
      { prompt: 'Alternate prompt' }, { pageInfo: { url: 'https://example.org' } }]) {
      assert.equal((await f.runs.run(request('/lit topic', patch), sender)).ok, false, JSON.stringify(patch));
    }
    for (const patch of [{ frameId: 2 }, { id: 'foreign' }, { documentLifecycle: 'cached' },
      { tab: { id: 7 } }, { tab: { id: 7, url: 'https://example.org' } }]) {
      assert.equal((await f.runs.run(request('/paper'), { ...sender, ...patch })).ok, false);
    }
    f.selectionGroundingScopes.set(7, {});
    for (const draft of ['/paper', '/lit vision transformers']) {
      assert.equal((await f.runs.run(request(draft), sender)).ok, false);
    }
    assert.equal(f.calls.length, 0);
    assert.equal(f.states.size, 0);
    assert.equal(f.active.size, 0);
  });

  test(build + ' a paper retry cannot silently switch to a different document URL', async () => {
    const f = fixture({ fail: true });
    await f.runs.run(request('/paper --verify'), sender);
    const other = 'https://arxiv.org/abs/1706.03762v3';
    const moved = { ...sender, url: other, tab: { id: 7, url: other }, documentId: 'new' };
    f.runs.stateForSender(moved);
    assert.equal((await f.runs.run(retry, moved)).ok, false);
    assert.equal(f.choices.length, 0);
    assert.ok((await f.runs.run(retry, sender)).ok);
    assert.deepEqual(f.calls[1], { action: 'continue', tabId: 7, mode: 'ask', overlayResearch: 'paper', requestId: 'next' });
  });

  test(build + ' a research launch keeps network permission tied to the live overlay and an offered button', async () => {
    const pending = Promise.withResolvers();
    const f = fixture({ pending });
    const running = f.runs.run(request('/lit vision transformers'), sender);
    const data = { promptKind: 'permission', clarifyId: 'approval', permission: { host: 'api.openalex.org' },
      options: ['once', 'deny'] };
    f.live.pendingCurrentClarification = { requestId: 'initial', runId: 'run', clarifyId: 'approval' };
    f.runs.update(7, 'initial', 'clarify', data);
    const response = { action: 'clarify_response', source: 'option', answer: 'once', requestId: 'initial', clarifyId: 'approval' };
    assert.equal(f.runs.respond(response, { ...sender, documentId: 'stale' }).ok, false);
    assert.equal(f.runs.respond({ ...response, source: 'text' }, sender).ok, false);
    assert.equal(f.runs.respond({ ...response, answer: 'always' }, sender).ok, false);
    assert.equal(f.runs.respond(response, sender).ok, true);
    assert.equal(f.runs.respond(response, sender).ok, false);
    assert.deepEqual(f.approvals, [[7, 'approval', 'once', 'option']]);
    pending.resolve({ content: 'Complete' });
    await running;
  });
}
