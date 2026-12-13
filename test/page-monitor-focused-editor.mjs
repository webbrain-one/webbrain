// A deep split-pane page (Discord forum drawer shape): a long navigation rail
// fills the bounded AX prefix before the focused post editor. The monitor must
// still observe and certify the focused editor so selectorless typing stays
// bound across passive churn instead of being superseded every turn.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

const RUN = 'focused-editor-run';
const railButtons = Array.from({ length: 24 }, (_, i) =>
  `<input type="search" aria-label="Filter channel group ${i}">`).join('');
const rail = Array.from({ length: 120 }, (_, i) =>
  `<a href="/channels/1/${1000 + i}">channel-number-${i}-with-a-long-descriptive-forum-topic-name</a>`).join(' ');
const html = `<!doctype html><style>
body { margin:0; display:flex; height:900px; font-size:10px; line-height:11px; }
nav { width:700px; height:900px; }
nav input { width:24px; height:12px; padding:0; margin:0; }
main { flex:1; padding:8px; }
</style>
<nav aria-label="Channels"><div>${railButtons}</div><div>${rail}</div></nav>
<main><h1>showcase</h1><span id="online">3 online</span>
<div class="forum-composer"><h2>New post</h2>
<label>Post Title <textarea id="title"></textarea></label>
<label>Tags <input id="tags"></label>
<div id="body" role="textbox" aria-label="Message" contenteditable="true"></div>
<button type="button" id="post">Post</button>
</div></main>`;

// WB_PAGE_MONITOR_FILE lets a bisect load another monitor build.
const monitorSource = build => fs.readFileSync(process.env.WB_PAGE_MONITOR_FILE
  || new URL(`../src/${build}/src/content/page-monitor.js`, import.meta.url), 'utf8');

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: a superseded PR draft is offered once to the same empty editor only`, { timeout: 60000 }, async () => {
    const { pageFeedbackMethods } = await import(`../src/${build}/src/agent/page-feedback.js`);
    const browser = await engine.launch({ headless: true });
    const originalChrome = globalThis.chrome;
    try {
      const page = await browser.newPage();
      const url = 'https://github.com/example/project/compare/main...feature';
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: `<!doctype html>
        <main><form action="/example/project/pull"><h1>Create pull request</h1>
        <label>Title<input id="pull_request_title" value="Sync"></label>
        <input type="hidden" name="pull_request[head]" value="feature">
        <label>Description<textarea name="pull_request[body]" id="pull_request_body"></textarea></label>
        <button>Create pull request</button></form></main>
        <div class="file-header" data-path="docs/actual.md"></div>` }));
      await page.goto(url);
      await page.evaluate(RUN => {
        const listeners = [];
        window.chrome = window.browser = { runtime: {
          onMessage: { addListener: fn => listeners.push(fn), removeListener() {} },
          sendMessage: async msg => msg.action === 'get_page_monitor_state'
            ? { active: true, runToken: RUN, documentToken: msg.documentToken } : { accepted: true },
        } };
        window.capture = params => new Promise(resolve => {
          for (const listener of listeners) listener({ target: 'content', action: 'page_monitor_capture_model',
            params: { runToken: RUN, ...params } }, {}, resolve);
        });
      }, RUN);
      await page.addScriptTag({ content: fs.readFileSync(new URL(`../src/${build}/src/content/accessibility-tree.js`, import.meta.url), 'utf8') });
      await page.addScriptTag({ content: monitorSource(build) });
      await page.waitForFunction(() => window.__wbPageMonitor?.active && window.__wb_ax_installed);
      const editor = page.locator('textarea');
      await editor.focus();
      const initial = await page.evaluate(() => capture({ includeTree: true }));
      assert.equal(initial.pullRequest, undefined);
      globalThis.chrome = { tabs: { get: async () => ({ url }), sendMessage: async (_, msg) => {
        assert.equal(msg.action, 'page_monitor_capture_model');
        return page.evaluate(params => capture(params), msg.params);
      } } };
      const run = { token: RUN, url, documents: new Map(), events: new Map(), revision: 0,
        frames: new Map([[0, { token: initial.documentToken }]]), ownedMessages: new WeakSet() };
      const host = { ...pageFeedbackMethods, _pageFeedbackRuns: new Map([[1, run]]), useSiteAdapters: true,
        _visionSessions: new Map([[1, { keyframe: { url } }]]), _visionRunState: () => ({ active: true }),
        _checkAbort: () => false, _throwIfAborted() {}, _runAbortSignal: () => null, _persist() {},
        _effectiveRunMode: () => 'act', _waitForPageFeedbackIdle: async () => {},
        _appOwnedUserMessage: (content, webbrainAppOwnedKind) => ({ role: 'user', content, webbrainAppOwnedKind }),
        _wrapUntrusted: (name, value) => '<untrusted:' + name + '>' + value + '</untrusted>',
        _validatePageFeedbackAction: async () => false };
      const history = [];
      const observe = async () => {
        await host._capturePageFeedbackModelState(1, history);
        return host._withPullRequestGuidance(1, history).at(-1)?.content || '';
      };
      const defer = async () => {
        run.events.set('dom', { kind: 'dom', source: 'page', frameId: 0, target: 'span#status' });
        const call = { id: 'pr', function: { name: 'type_text', arguments: JSON.stringify({ text: 'Sync 16 commits.' }) } };
        assert.equal(await host._applyPendingPageFeedback(1, history, () => {}, { responseToolCalls: [call] }), true);
      };
      assert.match(await observe(), /short sync summary/);
      await defer();
      assert.match(await observe(), /<untrusted:page_feedback>.*unsentDraft.*Sync 16 commits/);
      assert.equal(await editor.inputValue(), '');
      assert.doesNotMatch(JSON.stringify(history), /Sync 16 commits/);
      host.strictSecretMode = true;
      assert.equal(host._withPullRequestGuidance(1, history), history);
      host.strictSecretMode = false;
      host._hasPendingSteering = () => true;
      assert.equal(host._withPullRequestGuidance(1, history), history);
      host._hasPendingSteering = () => false;
      assert.doesNotMatch(await observe(), /unsentDraft/);
      await defer();
      await page.evaluate(() => { document.querySelector('input[type=hidden]').value = 'other'; });
      assert.doesNotMatch(await observe(), /unsentDraft/);
      await defer();
      await editor.evaluate(field => { field.replaceWith(field.cloneNode()); document.querySelector('textarea').focus(); });
      assert.doesNotMatch(await observe(), /unsentDraft/);
      await defer();
      await editor.evaluate(field => { field.value = 'See docs/benches.md'; });
      const warning = await observe();
      assert.match(warning, /verify generated claims/);
      assert.doesNotMatch(warning, /unsentDraft|docs\/benches/);
      await editor.evaluate(field => { field.value = 'See docs/actual.md'; });
      assert.doesNotMatch(await observe(), /verify generated claims/);
      await editor.evaluate(field => { field.defaultValue = field.value = 'Template docs/missing.md'; });
      assert.doesNotMatch(await observe(), /verify generated claims|unsentDraft/);
    } finally {
      globalThis.chrome = originalChrome;
      await browser.close();
    }
  });

  test(`${build}: a focused editor past a long navigation rail is observed and certified for selectorless typing`, { timeout: 120000 }, async () => {
    const browser = await engine.launch({ headless: true });
    try {
      const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
      await context.route('https://forum.test/**', route => route.fulfill({ contentType: 'text/html', body: html }));
      await context.addInitScript(RUN => {
        window.listeners = [];
        window.chrome = window.browser = { runtime: {
          onMessage: { addListener: fn => listeners.push(fn), removeListener() {} },
          sendMessage: async msg => msg.action === 'get_page_monitor_state'
            ? { active: true, runToken: RUN, documentToken: msg.documentToken } : { accepted: true },
        } };
        window.send = (action, params = {}) => new Promise(resolve => {
          let answered = false;
          for (const listener of listeners) {
            const isAsync = listener({ target: 'content', action, params: { runToken: RUN, ...params } }, {}, value => { answered = true; resolve(value); });
            if (answered || isAsync === true) return;
          }
          resolve(null);
        });
      }, RUN);
      await context.addInitScript({ content: fs.readFileSync(new URL(`../src/${build}/src/content/accessibility-tree.js`, import.meta.url), 'utf8') });
      await context.addInitScript({ content: monitorSource(build) });
      const page = await context.newPage();
      await page.goto('https://forum.test/channels/1/2');
      await page.waitForFunction(() => window.__wbPageMonitor?.active && window.__wb_ax_installed);
      await page.waitForTimeout(200);
      await page.locator('#title').focus();
      const snapshot = await page.evaluate(() => send('page_monitor_capture_model', { includeTree: true }));
      assert.equal(snapshot.ready, true, JSON.stringify({ ...snapshot, page: undefined }));
      assert.equal(snapshot.focusedTargetAvailable, true, 'the focused editor must be certified even after the rail fills the prefix');
      assert.match(snapshot.page.pageContent, /\[CURRENT FOCUSED ACTION CONTEXT\]/);
      assert.match(snapshot.page.pageContent, /Post Title/);
      assert.ok(JSON.stringify(snapshot.page).length <= 16000, 'the observation stays within the 16k model budget');
      // Passive churn elsewhere does not invalidate the bound selectorless write.
      await page.evaluate(() => { document.getElementById('online').textContent = '4 online'; });
      await page.waitForTimeout(180);
      const valid = await page.evaluate(token => send('page_monitor_validate_model', { tool: 'type_text', snapshotToken: token }), snapshot.snapshotToken);
      assert.equal(valid.ready, true, JSON.stringify(valid));
      // Focus moved to another editor: the binding no longer holds.
      await page.locator('#body').focus();
      const moved = await page.evaluate(token => send('page_monitor_validate_model', { tool: 'type_text', snapshotToken: token }), snapshot.snapshotToken);
      assert.equal(moved.ready, false);
      // An editor already inside the observed prefix gets no duplicate section.
      await page.evaluate(() => document.querySelector('nav').remove());
      await page.waitForTimeout(180);
      await page.locator('#title').focus();
      const shallow = await page.evaluate(() => send('page_monitor_capture_model', { includeTree: true }));
      assert.equal(shallow.focusedTargetAvailable, true);
      assert.doesNotMatch(shallow.page.pageContent, /\[CURRENT FOCUSED ACTION CONTEXT\]/);
      await context.close();
    } finally { await browser.close(); }
  });
}
