import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

// Reproduce the two read calls in the X group trace. All content is synthetic,
// including the virtualized rows, their accessible labels and the inbox decoy.
const url = 'https://x.com/i/chat/g123';
const html = `<!doctype html><nav aria-label="Primary"><a href="/home">Home</a></nav>
<span hidden id="a-sender">Wrong document</span><main><div id="host"></div><div id="widget"></div></main>`;
const row = (id, author, body, outgoing = false) => `
  <div data-dm-message-row="${id}" data-testid="message-${id}" data-send-status="sent"
       class="${outgoing ? 'justify-end' : 'justify-start'}">
    <span hidden id="${id}-sender">${author}</span><span hidden id="${id}-time">12:00</span>
    <div data-message-content-column="${outgoing ? 'sent' : 'received'}">
      <div data-testid="message-reply-quote"><button>Other author</button></div>
      <div role="article" tabindex="-1" data-dm-message-focus-target="${id}:content"
           aria-labelledby="${id}-sender ${id}-time"><span>${body}</span></div>
    </div>
  </div>`;
const route = `<div data-xchat-root="route"><div data-xchat-app="route">
  <div data-testid="dm-container"><aside><textarea>Unrelated draft</textarea><div role="log">Inbox</div></aside>
  <section data-testid="dm-conversation-panel" aria-label="Conversation">
    <div data-testid="dm-conversation-content">
      <button data-testid="dm-conversation-username">Study group</button>
      <div data-testid="dm-screen-capture-scope" style="display:contents">
        <div data-testid="dm-message-list-container">
          <div role="log" data-testid="dm-message-scroller" aria-label="Messages">
            ${row('a', 'Alex', 'First message')}${row('b', 'You', 'Second message', true)}
          </div>
        </div>
        <form data-testid="dm-composer-form"><textarea aria-label="Message"></textarea></form>
      </div>
    </div>
  </section></div>
</div></div>`;

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);
  const { getActiveAdapter, getMessageRecipientGuardPolicy } = await import(`../src/${build}/src/agent/adapters.js`);
  const { buildPlannerMessages, buildPlannerIntentMessages, buildReadScopeMessages } =
    await import(`../src/${build}/src/agent/planner.js`);
  const { recordReadCompleteness } = await import(`../src/${build}/src/agent/read-completeness.js`);
  const sources = await Promise.all(['accessibility-tree', 'rich-text-toolbar-heuristic', 'chat-observation', 'content']
    .map(name => readFile(new URL(`../src/${build}/src/content/${name}.js`, import.meta.url), 'utf8')));

  test(`${build}: membership keeps vision, historical authors keep the full-thread requirement`, async () => {
    const agent = new Agent({ getActive: () => ({ supportsVision: true }) });
    agent._currentUrl = async () => url;
    agent.visionMode = 'auto';
    const checkInstruction = prompt => {
      assert.match(prompt, /visible_page .*member list.*follow everyone in this thread/);
      assert.match(prompt, /complete_thread .*message history.*posted or replied/);
      assert.match(prompt, /Never expand an author request/);
    };
    for (const [task, scope] of [
      ['follow everyone in this thread', 'visible_page'],
      ["bu chat'teki herkesi takibe al", 'visible_page'],
      ['Follow everyone who posted in the full conversation', 'complete_thread'],
    ]) {
      for (const buildMessages of [buildPlannerMessages, buildPlannerIntentMessages, buildReadScopeMessages]) {
        checkInstruction(buildMessages(task, url, 'Study group')[0].content);
      }
      const tab = 3;
      agent.conversationModes.set(tab, 'act');
      await agent._beginReadCompleteness(tab, task);
      agent._beginVisionRun(tab);
      agent._jevClassify = async (_, prompt, criteria, input) => {
        checkInstruction(prompt);
        assert.ok(criteria[scope]);
        assert.equal(input.task, task);
        return scope;
      };
      const result = await agent._runReadScopeClassifier(tab, task, () => {}, {}, null, '', { tabUrl: url });
      assert.equal(result.readScope, scope);
      assert.equal(agent._visionRunState(tab).active, scope === 'visible_page');
      assert.equal(agent.readCompletenessStates.get(tab).required, scope === 'complete_thread');
    }
  });

  test(`${build}: X profile navigation retires stale targets and preserves the remaining participants`, () => {
    const agent = new Agent({ getActive: () => ({ supportsVision: true }) });
    function notice(before, after) {
      const messages = [];
      agent._injectNavNotices(messages, [{ before, after, viaTool: 'click_at' }], () => {}, 1);
      return messages[0].content;
    }
    const profile = notice(url, 'https://x.com/alex');
    assert.match(profile, /refs and coordinates are stale/);
    assert.match(profile, /verify the exact handle .*return to the chat for any remaining targets/);
    assert.doesNotMatch(profile, /re-plan from scratch/);
    assert.match(notice(url, 'https://x.com.example.org/alex'), /re-plan from scratch/);
    assert.match(notice('https://x.com/home', 'https://x.com/alex'), /re-plan from scratch/);
  });

  test(`${build}: X Chat observation and page reads`, async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 1488, height: 753 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', req => req.fulfill({ contentType: 'text/html', body: html }));
    async function mount(address = url, mode = 'open') {
      await page.goto(address);
      await page.evaluate(({route, mode}) => {
        const runtime = { onMessage: { addListener: fn => { window.receive = fn; } }, getURL: path => path };
        window.chrome = window.browser = { runtime };
        window.root = document.querySelector('#host').attachShadow({ mode });
        window.root.innerHTML = route;
        document.querySelector('#widget').attachShadow({ mode: 'open' }).innerHTML =
          '<div role="dialog"><button>Unrelated extension</button></div>';
      }, { route, mode });
      for (const content of sources) await page.addScriptTag({ content });
    }
    const call = (action, params) => page.evaluate(({ action, params }) => new Promise(resolve => {
      window.receive({ target: 'content', action, params }, {}, resolve);
    }), { action, params });
    if (build === 'firefox') {
      globalThis.browser = { tabs: { sendMessage: (_, msg) => call(msg.action, msg.params) } };
      t.after(() => { delete globalThis.browser; });
    }
    const tree = (params = {}) => call('get_accessibility_tree', { filter: 'visible', ...params });
    const observe = () => call('observe_chat', { adapterName: 'twitter' });
    const unverified = async () => {
      const result = await observe();
      assert.equal(result.reason, 'chat_root_unverified', JSON.stringify(result).slice(0, 250));
      assert.equal(result.messages, undefined);
      assert.match(result.error, /inspect_viewport/);
    };

    await t.test('reads only the current transcript, keeps quotes separate and grants no send authority', async () => {
      await mount();
      const agent = new Agent({ getActive: () => ({ supportsVision: true }) });
      agent._persist = () => {};
      agent._currentUrl = async () => page.url();
      agent._sendDevContentAction = (_, action, params) => call(action, params);
      const result = await agent._observeChatWorkflow(1);
      assert.equal(result.success, true, result.error);
      assert.equal(result.threadKey, 'dom:xchat:g123');
      assert.equal(result.conversationIdentity, 'Study group');
      assert.deepEqual(result.composer, { available: false, empty: true });
      assert.deepEqual(result.chatWorkflow.newMessages.map(m => m.id), ['a']);
      assert.equal(result.chatWorkflow.initialOutgoingHistoryCount, 1);
      assert.deepEqual((await observe()).messages.map(m => [m.id, m.direction, m.author, m.text]), [
        ['a', 'incoming', 'Alex', 'First message'], ['b', 'outgoing', 'You', 'Second message'],
      ]);
      const { pageContent: visible, xChatTranscriptMissing } = await tree();
      assert.equal(xChatTranscriptMissing, undefined);
      assert.match(visible, /article "Alex 12:00"/);
      assert.match(visible, /textbox "Message"/);
      assert.doesNotMatch(visible, /Wrong document|Unrelated extension/);
      const logRef = visible.match(/log "Messages" \[(ref_\d+)\]/)?.[1];
      assert.ok(logRef, visible);
      const transcript = await tree({ filter: 'all', ref_id: logRef });
      assert.match(transcript.pageContent, /First message/);
      assert.doesNotMatch(transcript.pageContent, /Inbox|Unrelated draft/);
      assert.deepEqual((await agent._observeChatWorkflow(1)).chatWorkflow.newMessages, []);
      await page.evaluate(next => root.querySelector('[data-testid="dm-message-scroller"]').insertAdjacentHTML('beforeend', next),
        row('c', 'Blair', 'First message'));
      const delta = await agent._observeChatWorkflow(1);
      assert.deepEqual(delta.chatWorkflow.newMessages.map(m => m.author), ['Blair']);
      assert.equal(getMessageRecipientGuardPolicy(url).verifyActiveRecipient, true);
    });

    await t.test('member details have stable, usable refs and are cleared on route changes', async () => {
      await mount();
      await observe();
      await page.evaluate(() => {
        root.querySelector('[data-xchat-root]').insertAdjacentHTML('beforeend',
          '<div role="dialog" aria-label="Members"><a href="/alex">Alex</a></div>');
      });
      const content = (await tree()).pageContent;
      const ref = content.match(/link "Alex" \[(ref_\d+)\] href="\/alex"/)?.[1];
      assert.ok(ref, content);
      assert.equal(content.split(ref).length, 2);
      assert.ok((await tree()).pageContent.includes(ref));
      assert.equal(await page.evaluate(id => window.__wb_ax_lookup(id).getAttribute('href'), ref), '/alex');
      await page.evaluate(() => history.pushState({}, '', '/i/chat/g456'));
      await unverified();
      assert.equal(await page.evaluate(id => window.__wb_ax_lookup(id), ref), null);
      await page.evaluate(markup => { root.innerHTML = markup; }, route.replaceAll('Study group', 'Different group'));
      assert.equal((await observe()).threadKey, 'dom:xchat:g456');
    });

    await t.test('rejects multiple panels, conflicting thread data, missing editors and hidden chats', async () => {
      await mount();
      for (const mutation of ['duplicate', 'routes', 'rows', 'mismatch', 'missing', 'hidden', 'busy']) {
        await page.evaluate(({route, mutation}) => {
          root.innerHTML = route;
          const panel = root.querySelector('section');
          if (mutation === 'duplicate') panel.after(panel.cloneNode(true));
          if (mutation === 'routes') root.append(root.firstElementChild.cloneNode(true));
          if (mutation === 'rows') {
            const bubble = panel.querySelector('[data-dm-message-row]');
            bubble.after(bubble.cloneNode(true));
          }
          if (mutation === 'mismatch') panel.dataset.conversationId = 'other';
          if (mutation === 'missing') panel.querySelector('textarea').remove();
          if (mutation === 'hidden') panel.setAttribute('aria-hidden', 'true');
          if (mutation === 'busy') panel.querySelector('[role="log"]').setAttribute('aria-busy', 'true');
        }, { route, mutation });
        await unverified();
      }
    });

    await t.test('only a matching conversation route admits the open X app and visual recovery instructions', async () => {
      for (const address of ['https://x.com/home', 'https://x.com/i/chat', 'https://x.com.example.org/i/chat/g123']) {
        await mount(address);
        assert.doesNotMatch((await tree()).pageContent, /Study group|Unrelated extension/);
        assert.notEqual((await observe()).success, true);
        assert.notEqual(getActiveAdapter(address)?.guidanceVariant, 'xchat');
      }
      await mount(url, 'closed');
      await unverified();
      assert.doesNotMatch((await tree()).pageContent, /Study group/);
      assert.match(getActiveAdapter(url).notes, /inspect_viewport once/);
    });

    await t.test('light DOM X transcripts still count as present', async () => {
      await mount(url, 'closed');
      await page.evaluate(() => {
        document.querySelector('main').innerHTML = '<div role="log" data-testid="dm-message-scroller">'
          + '<div data-testid="message-old">Earlier message</div></div>';
      });
      const result = await tree({ filter: 'all' });
      assert.equal(result.xChatTranscriptMissing, undefined);
      assert.match(result.pageContent, /Earlier message/);
    });

    await t.test('Vision Auto gets one budgeted frame when both X readers miss a complete thread', async () => {
      await mount(url, 'closed');
      const provider = { model: 'fixture', supportsVision: true, promptTier: 'full' };
      const agent = new Agent({ getActive: () => provider });
      const tab = 2;
      agent._currentUrl = async () => page.url();
      agent._persist = () => {};
      agent.visionMode = 'auto';
      agent.autoScreenshot = 'state_change';
      agent.maxScreenshotsPerTurn = 3;
      agent.conversationModes.set(tab, 'act');
      agent._leanRuns.set(tab, { active: true, enforceActionGuards: false });
      await agent._beginReadCompleteness(tab, 'Follow everyone who posted in this thread');
      agent._beginVisionRun(tab);
      assert.equal(agent._visionRunState(tab).active, true);
      agent._armReadCompletenessFromPlan(tab, { request_kind: 'execute', read_scope: 'complete_thread' });
      assert.equal(agent._visionRunState(tab).reason, 'complete_thread_read');
      const messages = [];
      const allowed = new Set(['chat_observe', 'get_accessibility_tree', 'inspect_viewport']);
      agent._ensureGateSetting = async () => true;
      agent._skipPermissionGate = true;
      agent._chromeProtectedPageFailure = async () => null;
      agent._refreshPageFeedbackForCall = async () => false;
      agent._getVisibleInteractiveElements = async () => [];
      agent._sendDevContentAction = (_, action, params) => call(action, params);
      agent._captureAutoScreenshot = async () => ({
        width: 1488, height: 753,
        dataUrl: 'data:image/png;base64,' + (await page.screenshot()).toString('base64'),
      });
      agent.executeTool = async (_, name, args) => {
        if (name === 'chat_observe') return agent._observeChatWorkflow(tab);
        assert.equal(name, 'get_accessibility_tree');
        const result = await tree(args);
        agent._rememberAxScope(tab, result.documentToken, result.refScopeUrl);
        return result;
      };
      let seq = 0;
      async function read(name, args) {
        const calls = [{ id: 'r' + ++seq, type: 'function', function: { name, arguments: JSON.stringify(args) } }];
        messages.push({ role: 'assistant', content: null, tool_calls: calls });
        await agent._executeToolBatch(tab, calls, messages, () => {}, provider, null, allowed, seq);
      }
      const images = () => messages.flatMap(m => Array.isArray(m.content) ? m.content.filter(c => c.type === 'image_url') : []).length;
      await read('chat_observe', {});
      assert.equal(images(), 0);
      await read('get_accessibility_tree', { filter: 'visible' });
      assert.equal(images(), 1, JSON.stringify(messages).slice(0, 800));
      assert.equal(agent.autoScreenshotCount.get(tab), 1);
      agent.lastAutoScreenshotTs.delete(tab);
      await read('chat_observe', {});
      await read('get_accessibility_tree', { filter: 'all' });
      assert.equal(images(), 1);
      assert.equal(agent.readCompletenessStates.get(tab).complete, false);

      const miss = await observe();
      const empty = await tree();
      assert.equal(empty.xChatTranscriptMissing, true);
      const full = await tree({ filter: 'all' });
      assert.equal(recordReadCompleteness(agent.readCompletenessStates.get(tab),
        'get_accessibility_tree', { filter: 'all' }, full).complete, false);
      for (const constraint of ['off', 'disabled', 'budget', 'route', 'interrupted', 'recovered']) {
        agent.visionMode = constraint === 'off' ? 'off' : 'auto';
        agent.autoScreenshot = constraint === 'disabled' ? 'off' : 'state_change';
        agent.maxScreenshotsPerTurn = constraint === 'budget' ? 1 : 0;
        agent._beginVisionRun(tab);
        agent._rememberAxScope(tab, empty.documentToken, constraint === 'route' ? url + '4' : url);
        agent._visionXChatFallback(tab, 'chat_observe', miss);
        if (constraint === 'interrupted') agent._visionXChatFallback(tab, 'get_window_info', {});
        const result = constraint === 'recovered' ? { pageContent: 'xChatTranscriptMissing' } : empty;
        assert.equal(agent._visionXChatFallback(tab, 'get_accessibility_tree', result), '', constraint);
      }
    });

    assert.deepEqual(errors, []);
  });
}
