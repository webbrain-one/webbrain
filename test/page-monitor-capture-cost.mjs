import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox } from 'playwright';

// A page whose main landmark holds many controls, each deep in wrappers, the
// way a GitHub README holds anchors and copy buttons. Every visible control is
// certified in each capture, and each one's owner is the main landmark.
const CONTROLS = 40;
const DEPTH = 12;
const url = 'https://capture-cost.invalid/readme';
const control = index => `${'<div class="w">'.repeat(DEPTH)}<button type="button" aria-label="Copy snippet ${index}">Copy</button><span>Snippet ${index} text</span>${'</div>'.repeat(DEPTH)}`;
const body = `<!doctype html><meta charset="utf-8"><style>body{margin:8px;font:12px sans-serif}.w{display:inline}button{padding:1px 4px}</style>
<main><h1>Readme</h1>${Array.from({ length: CONTROLS }, (_, index) => control(index)).join('')}</main>`;

async function fixture(engine, build, markup = body) {
  const { installPageFeedback } = await import(`../src/${build}/src/agent/page-feedback.js`);
  const browser = await engine.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await context.route('https://capture-cost.invalid/**', route => route.fulfill({ contentType: 'text/html', body: markup }));
  let page;
  class Host {
    static STATE_CHANGE_TOOLS = new Set(['click_ax']);
    isRunning() { return true; }
    _checkAbort() { return false; }
    _throwIfAborted() {}
    _persist() {}
    _effectiveRunMode() { return 'ask'; }
    _appOwnedUserMessage(content, webbrainAppOwnedKind) { return { role: 'user', content, webbrainAppOwnedKind }; }
    _wrapUntrusted(_kind, content) { return content; }
  }
  installPageFeedback(Host);
  const host = new Host();
  const captures = [];
  globalThis.chrome = { runtime: {}, tabs: {
    get: async () => ({ url: page?.url() || url }),
    sendMessage: async (_tab, message) => {
      if (!page) return {};
      const before = await page.evaluate(() => window.qaStyleReads);
      const result = await page.evaluate(message => qaSend(message.action, message.params || {}, message), message);
      if (message.action === 'page_monitor_capture_model') {
        captures.push({ result, styleReads: await page.evaluate(() => window.qaStyleReads) - before });
      }
      return result;
    },
  }, webNavigation: { getAllFrames: async () => [{ frameId: 0, documentId: await page.evaluate(() => String(performance.timeOrigin)), url: page.url() }] } };
  delete globalThis.browser;
  await context.addInitScript(() => {
    // Count style reads: the capture's cost on a deep page is style reads.
    const getComputedStyle = window.getComputedStyle;
    window.qaStyleReads = 0;
    window.getComputedStyle = function countedComputedStyle(...args) {
      window.qaStyleReads += 1;
      return getComputedStyle.apply(this, args);
    };
    const listeners = [];
    const runtime = { getURL: value => value, onMessage: { addListener: fn => listeners.push(fn), removeListener: fn => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); } },
      async sendMessage(message) {
        if (message.action === 'get_page_monitor_state') return qaState(message.documentToken, String(performance.timeOrigin), location.href);
        if (message.action === 'page_feedback') return qaFeedback(message.feedback, String(performance.timeOrigin));
        return {};
      } };
    window.chrome = { runtime }; window.browser = window.chrome;
    window.qaSend = (action, params = {}, original = {}) => new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Missing production content response ${action}`)), 30000);
      let answered = false;
      const respond = result => { answered = true; clearTimeout(timeout); resolve(result); };
      for (const listener of listeners) {
        const async = listener({ ...original, target: 'content', action, params }, {}, respond);
        if (answered || async === true) break;
      }
    });
  });
  for (const file of ['page-monitor-shadow.js', 'rich-text-toolbar-heuristic.js', 'accessibility-tree.js', 'page-monitor.js', 'content.js'])
    await context.addInitScript({ content: await fs.readFile(new URL(`../src/${build}/src/content/${file}`, import.meta.url), 'utf8') });
  page = await context.newPage();
  await page.exposeFunction('qaState', (token, documentId, pageUrl) => host.pageMonitorState({ tab: { id: 1 }, frameId: 0, documentId, url: pageUrl }, token));
  await page.exposeFunction('qaFeedback', (feedback, documentId) => host.observePageFeedback({ tab: { id: 1 }, frameId: 0, documentId }, feedback));
  await page.goto(url);
  await host._beginPageFeedbackRun(1, 'interactive');
  await page.waitForFunction(() => __wbPageMonitor?.active);
  await page.waitForTimeout(200);
  return { browser, page, host, captures };
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  test(`${build}: one capture reads each element's style a bounded number of times, however many controls it binds`, { timeout: 60000 }, async () => {
    const f = await fixture(engine, build);
    try {
      const messages = [];
      await f.host._capturePageFeedbackModelState(1, messages);
      const capture = f.captures.find(item => item.result?.ready === true);
      assert.ok(capture, 'capture did not complete');
      assert.equal(capture.result.targetCount, CONTROLS, 'every copy button is bound to the main landmark');
      const elements = await f.page.evaluate(() => document.querySelectorAll('*').length);
      // Collateral controls share immutable signatures in this one capture.
      assert.ok(capture.styleReads < 40 * elements, `${capture.styleReads} style reads for ${elements} elements`);
    } finally {
      await f.browser.close();
    }
  });
  test(`${build}: a PR form above a large diff shares collateral reads, then rechecks the live target`, { timeout: 60000 }, async () => {
    const { visionDomProbe } = await import(`../src/${build}/src/agent/vision-dom-probe.js`);
    const file = '<article><h3>File</h3>' + '<div><span>Code</span><button>Comment</button></div>'.repeat(8) + '</article>';
    const f = await fixture(engine, build, `<!doctype html><main><h1>Compare</h1>
      <form><h2>Open a pull request</h2><input placeholder="Title"><textarea placeholder="Description"></textarea>
        <div role="toolbar">${Array.from({ length: 20 }, (_, i) => `<button type="button">Tool ${i}</button>`).join('')}</div>
        <button id="create">Create pull request</button><input type="hidden" id="base" value="main"></form>
      <div style="margin-top:1200px" id="diff">${file.repeat(114)}</div></main>`);
    try {
      const { page } = f;
      await page.evaluate(() => {
        const style = window.getComputedStyle;
        window.qaCollateral = window.qaOffscreen = 0;
        window.getComputedStyle = function (el, ...args) {
          if (el.id === 'base') window.qaCollateral++;
          if (el.closest?.('#diff')) window.qaOffscreen++;
          return style.call(this, el, ...args);
        };
      });
      await f.host._capturePageFeedbackModelState(1, []);
      const { runToken, snapshotToken, targetCount } = f.captures.find(c => c.result.ready).result;
      assert.ok(targetCount >= 23, `only ${targetCount} controls observed`);
      // The monitor can also sample the hidden input outside a capture.
      // It must not reread it for every toolbar control.
      assert.ok(await page.evaluate(() => qaCollateral > 0 && qaCollateral < 8));
      const probe = () => page.evaluate(visionDomProbe, { listCandidates: true, candidatePool: true, clickMarks: true });
      const labels = (await probe()).candidates.map(c => c.label);
      assert.ok(labels.includes('Create pull request'));
      assert.ok(!labels.includes('Comment'));
      assert.equal(await page.evaluate(() => qaOffscreen), 0);
      const validate = () => page.evaluate(({ runToken, snapshotToken }) => qaSend('page_monitor_validate_model',
        { runToken, snapshotToken, tool: 'click_ax', ref_id: __wb_ax_ref(document.getElementById('create')) }),
      { runToken, snapshotToken });
      assert.equal((await validate()).ready, true);
      await page.evaluate(() => { document.getElementById('base').value = 'different'; });
      assert.equal((await validate()).ready, false, 'stale collateral must not authorize the click');
      await page.evaluate(() => document.getElementById('diff').scrollIntoView());
      assert.ok((await probe()).candidates.some(c => c.label === 'Comment'));
      // An offscreen ancestor may still host a visible fixed control.
      await page.evaluate(() => {
        const host = document.createElement('div');
        document.querySelector('main').prepend(host);
        host.attachShadow({ mode: 'open' }).innerHTML =
          '<button style="position:fixed;right:20px;top:20px">Open review</button>';
      });
      assert.ok((await probe()).candidates.some(c => c.label === 'Open review'));
      await page.evaluate(() => {
        const dialog = document.body.appendChild(document.createElement('dialog'));
        dialog.style.padding = '64px';
        dialog.appendChild(document.createElement('div')).attachShadow({ mode: 'open' }).innerHTML =
          '<button>Confirm review</button>';
        dialog.showModal();
      });
      assert.deepEqual((await probe()).candidates.map(c => c.label), ['Confirm review']);
    } finally {
      await f.browser.close();
    }
  });
}
