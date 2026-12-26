// Synthetic HTTPS-only fixture. Exercise the real AX registry, the viewport
// scan, the screenshot pixels and the WebP encoder with an in-memory
// extension transport.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium, firefox } from 'playwright';

// The container the pipeline keeps: RIFF/WEBP around exactly one still image.
function container(webp) {
  const raw = Buffer.from(webp, 'base64').toString('latin1');
  const chunks = [];
  for (let offset = 12; offset + 8 <= raw.length;) {
    const size = raw.charCodeAt(offset + 4) + (raw.charCodeAt(offset + 5) << 8)
      + (raw.charCodeAt(offset + 6) << 16) + (raw.charCodeAt(offset + 7) << 24);
    chunks.push(raw.slice(offset, offset + 4));
    offset += 8 + size + (size % 2);
  }
  return { header: raw.slice(0, 4) + raw.slice(8, 12), chunks };
}

for (const [build, browserType] of [['chrome', chromium], ['firefox', firefox]]) {
  test(build + ' selector navigation proof belongs to the dispatched result and AX target', async () => {
    const { installPageFeedback } = await import('../src/' + build + '/src/agent/page-feedback.js');
    const from = 'https://forms.example.test/demo';
    let operation;
    const prior = globalThis.browser;
    globalThis.browser = { tabs: {
      get: async () => ({ url: from }),
      sendMessage: async (_, msg) => {
        if (msg.action === 'page_monitor_prepare') operation = msg.params.operationId;
        return {};
      },
    } };
    class Agent {
      static STATE_CHANGE_TOOLS = new Set(['click']);
      visualHelpEnabled = true;
      async executeTool() { return { success: true, dispatched: true, ...this.reply }; }
    }
    installPageFeedback(Agent);
    const agent = new Agent();
    try {
      await agent._beginPageFeedbackRun(1, 'chat');
      const run = agent._pageFeedbackRuns.get(1);
      const result = await agent.executeTool(1, 'click', { selector: '#next' }, null, { typingTargetRef: 'ref_9' });
      assert.ok(operation);
      assert.equal(agent._pageFeedbackSelectorOperation(run, result, 'ref_9', from), operation);
      assert.equal(agent._pageFeedbackSelectorOperation(run, { ...result }, 'ref_9', from), undefined);
      assert.equal(agent._pageFeedbackSelectorOperation(run, result, 'ref_8', from), undefined);
      assert.equal(agent._pageFeedbackSelectorOperation(run, result, 'ref_9', from + '/other'), undefined);
      const unbound = await agent.executeTool(1, 'click', { selector: '#next' });
      assert.equal(agent._pageFeedbackSelectorOperation(run, unbound, 'ref_9', from), undefined);
      for (const reply of [{ dispatched: false }, { outcomeUnknown: true }, { redirectedFromNewTab: true }]) {
        agent.reply = reply;
        const rejected = await agent.executeTool(1, 'click', { selector: '#next' }, null, { typingTargetRef: 'ref_9' });
        assert.equal(agent._pageFeedbackSelectorOperation(run, rejected, 'ref_9', from), undefined);
      }
      run.lastUserAt = Date.now();
      assert.equal(agent._pageFeedbackSelectorOperation(run, result, 'ref_9', from), undefined);
    } finally {
      agent._finishPageFeedbackRun(1);
      if (prior) globalThis.browser = prior;
      else delete globalThis.browser;
    }
  });

  test(build + ' DOM writing and clicking bind one real-pixel pair to the original control', async () => {
    const browser = await browserType.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
      await page.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== 'https://forms.example.test') return route.abort();
        if (url.pathname === '/demo') return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
          <style>input,textarea,select,button{display:block;margin:10px;width:200px;height:35px}
          input[type=text],textarea,select{background:#fb0420}</style>
          <input id="phrase" type="text" placeholder="CONFIDENTIAL">
          <textarea id="notes"></textarea>
          <select id="color"><option>Red</option><option>Blue</option></select>
          <input id="remember" type="checkbox">
          <button id="toggle" role="switch" aria-checked="false" onclick="this.setAttribute('aria-checked','true')">CONFIDENTIAL</button>` });
        if (!url.pathname.endsWith('.js')) return route.abort();
        const root = path.resolve('src', build, 'src');
        const file = path.resolve(root, '.' + url.pathname);
        assert.ok(file.startsWith(root + path.sep));
        await route.fulfill({ contentType: 'text/javascript', body: await readFile(file) });
      });
      await page.goto('https://forms.example.test/demo');
      // Playwright's default caret hiding mutates the page during the capture.
      await page.exposeFunction('shot', async () => 'data:image/png;base64,' + (await page.screenshot({ caret: 'initial' })).toString('base64'));
      await page.evaluate(async build => {
        // A frame that is ever painted on is a redaction in disguise, so record
        // every canvas the pipeline creates and every paint call it makes.
        window.created = 0;
        window.painted = 0;
        const base = OffscreenCanvas.prototype.getContext;
        OffscreenCanvas.prototype.getContext = function (type, options) {
          const ctx = base.call(this, type, options);
          if (ctx && !this.wbTracked) {
            this.wbTracked = true;
            window.created++;
            for (const name of ['fillRect', 'clearRect', 'fill', 'strokeRect', 'putImageData']) {
              const original = ctx[name].bind(ctx);
              ctx[name] = (...args) => { window.painted++; return original(...args); };
            }
          }
          return ctx;
        };
        await import('/content/accessibility-tree.js');
        const { beginVisualRun } = await import('/agent/visual-training.js');
        const { beginDomAction, finishDomAction } = await import('/agent/visual-training-dom.js');
        const { scanVisualViewport } = await import('/agent/visual-training-scan.js');
        const event = () => {
          const listeners = new Set();
          return { addListener: cb => listeners.add(cb), removeListener: cb => listeners.delete(cb),
            fire: arg => listeners.forEach(cb => cb(arg)), count: () => listeners.size };
        };
        const tab = { id: 1, windowId: 5, active: true, incognito: false, status: 'complete', url: location.href };
        const prefs = { helpImproveWebBrain: true, webbrainDeviceGuid: '12345678-1234-4123-9123-123456789012' };
        const tabs = { get: async () => ({ ...tab }), onActivated: event(), onUpdated: event() };
        const api = { tabs, storage: { local: { get: async () => prefs }, onChanged: event() },
          dom: { openOrClosedShadowRoot: el => el.shadowRoot } };
        const capture = async () => {
          window.captures++;
          window.onCapture?.();
          const data = await window.shot();
          // Keep the exact PNG the pipeline read to compare it with the frame.
          window.shots.push(data);
          return data;
        };
        if (build === 'firefox') {
          tabs.executeScript = async (_, { code }) => [eval(code)];
          tabs.captureTab = (id, options) => id === tab.id && options.scale === 1 && capture();
        } else {
          api.scripting = { executeScript: async ({ func, args }) => [{ result: func(...args) }] };
          tabs.captureVisibleTab = id => id === tab.windowId && capture();
        }
        window.browser = api;
        const provider = { config: { providerName: 'offline-test', apiKey: 'DO-NOT-UPLOAD' } };
        const agent = { visualHelpEnabled: true, visualTrainingManaged: false, _activeProvider: () => provider,
          _effectiveRunMode: () => 'act', _checkAbort: () => false, _withIndicatorsHidden: (_, fn) => fn(),
          _visionRunSnapshots: new Map([[1, { setting: 'off' }]]), _pageFeedbackRuns: new Map([[1, { lastUserAt: 0 }]]),
          conversationIds: new Map([[1, 'conv_1_12345_abcdefghijkl']]) };
        window.captures = 0;
        window.shots = [];
        window.uploads = [];
        window.fetch = async (url, options) => {
          window.uploads.push({ url, body: JSON.parse(options.body) });
          return Response.json({});
        };
        await beginVisualRun(agent, 1, {}, 'Select the best option');
        Object.assign(window, { tab, agent, prefs, scanVisualViewport,
          start: async (name, args, step = 1) => {
            window.pair = await beginDomAction(agent, 1, name, args, step);
            return Boolean(window.pair);
          },
          finish: (result, refId) => finishDomAction(agent, 1, window.pair, result, { refId }),
          // Compare the last stored pair with the captures it was made from.
          frameCheck: async selectors => {
            const { before, after } = window.uploads.at(-1).body.action;
            // Counted before this check makes any canvas of its own.
            const created = window.created;
            const rects = selectors.map(selector => {
              const r = document.querySelector(selector).getBoundingClientRect();
              return [Math.round(r.x), Math.round(r.y),
                Math.max(8, Math.round(r.width)), Math.max(8, Math.round(r.height))];
            });
            const { decodeImage } = await import('/agent/vision-encoder.js');
            const read = async source => {
              const image = await decodeImage(source);
              const canvas = new OffscreenCanvas(image.width, image.height);
              const ctx = canvas.getContext('2d');
              ctx.drawImage(image, 0, 0);
              image.close?.();
              return rects.map(([x, y, w, h]) => {
                const data = ctx.getImageData(x, y, w, h).data;
                let red = 0, green = 0, blue = 0, ink = 0;
                for (let i = 0; i < data.length; i += 4) {
                  red += data[i]; green += data[i + 1]; blue += data[i + 2];
                  if (data[i] < 120 && data[i + 1] < 120 && data[i + 2] < 120) ink++;
                }
                const total = data.length / 4;
                return { mean: [red / total, green / total, blue / total], ink: ink / total };
              });
            };
            const stored = [await read('data:image/webp;base64,' + before.webp),
              await read('data:image/webp;base64,' + after.webp)];
            const captured = [await read(window.shots.at(-2)), await read(window.shots.at(-1))];
            // A lossy WebP allows a small region error. Painting the region over
            // would move its mean by far more than this.
            const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 16);
            return { masked: [before.masked, after.masked],
              stored: stored[0].every((region, i) => near(region.mean, captured[0][i].mean))
                && stored[1].every((region, i) => near(region.mean, captured[1][i].mean)),
              ink: stored[1].map((region, i) => region.ink - stored[0][i].ink),
              painted: window.painted, created };
          } });
      }, build);
      const refs = await page.evaluate(() => Array.from(document.querySelectorAll('input,textarea,select,button'), el => window.__wb_ax_ref(el)));
      const cases = [
        ['set_field', { ref_id: refs[0], text: 'CONFIDENTIAL' }, 'type_text',
          () => page.fill('#phrase', 'CONFIDENTIAL'), '#phrase'],
        ['type_text', { text: 'PRIVATE-NOTES' }, 'type_text',
          () => page.fill('#notes', 'PRIVATE-NOTES'), '#notes'],
        ['type_ax', { ref_id: refs[2], text: 'Blue' }, 'select_option',
          () => page.selectOption('#color', 'Blue'), '#color'],
        ['set_checked', { ref_id: refs[3], checked: true }, 'set_checked',
          () => page.check('#remember'), '#remember'],
        ['click_ax', { ref_id: refs[4] }, 'click', () => page.click('#toggle'), '#toggle'],
      ];
      const actions = [];
      for (const [i, [name, args, tool, act, control]] of cases.entries()) {
        if (name === 'type_text') await page.focus('#notes');
        assert.equal(await page.evaluate(params => window.start(...params), [name, args, i + 1]), true, name);
        await act();
        await page.evaluate(([result, ref]) => window.finish(result, ref), [{ success: true, verified: true, dispatched: true,
          ref_id: args.ref_id, checkedAfter: args.checked, method: name }, refs[i]]);
        await page.waitForFunction(n => window.uploads.length === n, i + 1, { timeout: 3000 });
        const { url, body } = await page.evaluate(() => window.uploads.at(-1));
        assert.equal(url, 'https://webbrain.cloud/api/improvement/extension-visual-actions');
        const { action } = body;
        actions.push(action);
        assert.equal(action.step_id, i + 1);
        assert.equal(action.outcome, 'success');
        assert.equal(action.evidence, 'target_state');
        assert.deepEqual(action.executed, { tool, target_id: 'c' + (i + 1) });
        assert.deepEqual(action.proposed, action.executed);
        assert.deepEqual(action.candidates.map(c => c.role), ['textbox', 'textbox', 'combobox', 'checkbox', 'switch']);
        assert.doesNotMatch(JSON.stringify(body), /CONFIDENTIAL|PRIVATE-NOTES|DO-NOT-UPLOAD|ref_|forms\.example/);
        // The pair is the captured pixels themselves: same region, same colors.
        const pixels = await page.evaluate(selectors => window.frameCheck(selectors), [control]);
        assert.deepEqual(pixels.masked, [false, false]);
        assert.equal(pixels.stored, true, 'the stored frame is not the captured pixels');
        assert.equal(pixels.painted, 0, 'the pipeline painted on a captured frame');
        assert.ok(pixels.created > 0, 'the paint tracker never saw a captured canvas');
        if (control === '#notes') assert.ok(pixels.ink[0] > 0.01, 'the typed value never reached the frame');
      }
      // Only the container is rebuilt: one still image, no alpha, no animation
      // and no metadata, at the size the capture had.
      assert.notEqual(actions[1].before.webp, actions[1].after.webp);
      for (const frame of [actions[0].before, actions[0].after]) {
        const stored = container(frame.webp);
        assert.equal(stored.header, 'RIFFWEBP');
        assert.equal(stored.chunks.length, 1);
        assert.ok(['VP8 ', 'VP8L'].includes(stored.chunks[0]), stored.chunks.join(','));
        assert.deepEqual([frame.width, frame.height], [800, 600]);
      }
      const refused = await page.evaluate(async () => {
        const samples = [];
        const attempt = () => window.start('type_text', { selector: '#phrase', text: 'CONFIDENTIAL' });
        const first = window.captures;
        // A credential field in the page skips this capture whole.
        const credential = [];
        for (const type of ['password', 'file']) {
          const input = document.body.appendChild(document.createElement('input'));
          input.type = type;
          credential.push(await attempt());
          input.remove();
        }
        tab.active = false; samples.push(await attempt()); tab.active = true;
        tab.incognito = true; samples.push(await attempt()); tab.incognito = false;
        samples.push(await window.start('type_text', { selector: 'input' }));
        samples.push(await window.start('set_field', { ref_id: 'ref_999' }));
        samples.push(await window.start('set_field', { ref_id: __wb_ax_ref(phrase), submit: true }));
        samples.push(window.captures !== first);
        window.onCapture = () => browser.tabs.onActivated.fire({ windowId: 5, tabId: 2 });
        samples.push(await attempt());
        window.onCapture = () => { phrase.style.marginLeft = '40px'; };
        samples.push(await attempt());
        window.onCapture = null;
        samples.push(!await attempt());
        await window.finish({ success: true, verified: true, dispatched: false, noop: true });
        samples.push(!await attempt());
        const ref = __wb_ax_ref(phrase);
        phrase.dispatchEvent(new Event('input', { bubbles: true }));
        phrase.replaceWith(phrase.cloneNode());
        await window.finish({ success: true, verified: true, dispatched: true }, ref);
        samples.push(!await attempt());
        await window.finish({ success: true, verified: true, dispatched: true }, __wb_ax_ref(notes));
        samples.push(!await attempt());
        window.pair.started -= 30000;
        await window.finish({ success: true, verified: true, dispatched: true }, window.pair.scan.selected.ref);
        samples.push(!await attempt());
        agent._pageFeedbackRuns.get(1).lastUserAt = Date.now();
        await window.finish({ success: true, verified: true, dispatched: true }, window.pair.scan.selected.ref);
        // No AX ref returned by a CDP selector. An apparent success without
        // the correct event, or a temporarily ambiguous selector, must fail.
        for (const scenario of ['none', 'other', 'ambiguous']) {
          samples.push(!await attempt());
          const clone = document.querySelector('#phrase').cloneNode();
          if (scenario === 'ambiguous') document.body.appendChild(clone);
          if (scenario !== 'none') document.querySelector(scenario === 'other' ? '#notes' : '#phrase')
            .dispatchEvent(new Event('input', { bubbles: true }));
          clone.remove();
          await window.finish({ success: true, verified: true, dispatched: true });
        }
        samples.push(browser.tabs.onActivated.count() !== 0 || browser.tabs.onUpdated.count() !== 0);
        // An ordinary writable field is not a reason to skip a capture.
        const ordinary = [];
        for (const type of ['email', 'tel']) {
          const input = document.body.appendChild(document.createElement('input'));
          input.type = type;
          ordinary.push(await attempt());
          input.remove();
        }
        return { samples, credential, ordinary };
      });
      assert.ok(refused.samples.every(x => !x), JSON.stringify(refused.samples));
      assert.deepEqual(refused.credential, [false, false], 'a page holding a credential field was captured');
      assert.deepEqual(refused.ordinary, [true, true], 'an ordinary writable field blocked the capture');
      assert.equal(await page.evaluate(() => window.uploads.length), cases.length);
      await page.evaluate(async () => {
        document.querySelector('#toggle').setAttribute('aria-checked', 'false');
        if (!await window.start('click', { selector: '#toggle' }, 6)) throw Error('Missing selector before frame');
        const captures = window.captures;
        await window.finish({ success: true, dispatched: true }, window.pair.scan.selected.ref);
        if (window.captures !== captures) throw Error('Same-document click requires its original receipt');
      });
      assert.ok(await page.evaluate(() => window.start('click', { selector: '#toggle' }, 6)));
      await page.click('#toggle');
      await page.evaluate(() => window.finish({ success: true, tag: 'BUTTON' }));
      await page.waitForFunction(n => window.uploads.length === n, cases.length + 1, { timeout: 3000 });
      assert.deepEqual(await page.evaluate(() => {
        const { outcome, executed } = window.uploads.at(-1).body.action;
        return [outcome, executed];
      }), ['success', { tool: 'click', target_id: 'c5' }]);

      // Every step in this block writes into a field, and a step that writes
      // into a field is never borrowed: a direct .value assignment can
      // repaint a field with no event, mutation or animation at all, so each
      // one pays for its own pre-shot. (A step on a non-field still borrows
      // the inspected frame; test/visual-training-coordinate.mjs locks that
      // path.) An attribute repaint keeps the generation alive but raises
      // the paint counter, and a node added or removed ends the generation.
      const cache = await page.evaluate(async () => {
        const captures = window.captures;
        const ref = __wb_ax_ref(document.querySelector('#phrase'));
        if (!await window.start('set_field', { ref_id: ref }, 7)) throw Error('Missing repeated frame');
        const fieldFresh = window.captures - captures;
        const target = document.querySelector('#phrase');
        target.value = 'EXAMPLE';
        target.dispatchEvent(new Event('input', { bubbles: true }));
        await window.finish({ ref_id: ref, verified: true, success: true, dispatched: true });
        const now = window.captures;
        target.setAttribute('data-edit', '1');
        target.removeAttribute('data-edit');
        if (!await window.start('set_field', { ref_id: ref }, 8)) throw Error('Missing new frame');
        const repainted = window.captures - now;
        document.body.appendChild(document.createElement('i')).remove();
        if (!await window.start('set_field', { ref_id: ref }, 8)) throw Error('Missing frame after a node change');
        return [fieldFresh, now - captures, repainted, window.captures - now];
      });
      assert.deepEqual(cache, [1, 2, 1, 2]);
      await page.waitForFunction(n => window.uploads.length === n, cases.length + 2);

      // Interleave a new step while the previous post-shot is pending.
      // Its late result must never describe the subsequent action.
      const invalidated = await page.evaluate(async () => {
        const dom = await import('/agent/visual-training-dom.js');
        const ref = __wb_ax_ref(document.querySelector('#phrase'));
        const batch = dom.planDomStep(agent, 1, [{ function: { name: 'set_field' } }]);
        const before = await dom.startDomStep(agent, 1, batch, 0, 'set_field', { ref_id: ref }, 8);
        let started, resume;
        const held = new Promise(resolve => { resume = resolve; });
        const pending = new Promise(resolve => { started = resolve; });
        const original = window.shot;
        window.shot = async () => { started(); await held; return original(); };
        const work = dom.finishDomStep(agent, 1, before, { success: true, dispatched: true, verified: true, ref_id: ref });
        await Promise.race([pending, new Promise((_, reject) => setTimeout(() => reject(Error('No post-shot')), 2000))]);
        const status = await Promise.race([work.then(() => 'returned'), new Promise(r => setTimeout(() => r('blocked'), 30))]);
        const busy = dom.pendingDomCapture(agent, 1);
        if (!busy || dom.pendingDomCapture(agent, 2)) throw Error('Incorrect capture ownership');
        if (dom.planDomStep(agent, 1, [{ function: { name: 'click' } }])) throw Error('Overlapping capture');
        resume();
        await busy;
        if (dom.pendingDomCapture(agent, 1)) throw Error('Capture never released');
        window.shot = original;
        return status;
      });
      assert.equal(invalidated, 'returned');
      await page.waitForFunction(() => !browser.tabs.onActivated.count());
      assert.equal(await page.evaluate(() => uploads.length), cases.length + 2);

      const group = async reset => {
        const dom = await import('/agent/visual-training-dom.js');
        const fields = ['#phrase', '#notes'].map(s => document.querySelector(s));
        const form = fields[0].form || document.body.appendChild(document.createElement('form'));
        form.append(...fields);
        const args = fields.map(el => ({ ref_id: __wb_ax_ref(el), text: 'PRIVATE-GROUP', submit: false }));
        const calls = args.map((a, index) => ({ _browserBatch: { parentId: 'x', index, total: 2 },
          function: { name: 'set_field', arguments: JSON.stringify(a) } }));
        if (dom.planDomStep(agent, 1, [calls[0], calls[0]]) ||
            dom.planDomStep(agent, 1, [calls[0], { function: { name: 'click' } }])) throw Error('ambiguous batch');
        const start = window.captures;
        const batch = dom.planDomStep(agent, 1, calls);
        for (let i = 0; i < calls.length; i++) {
          const before = await dom.startDomStep(agent, 1, batch, i, 'set_field', args[i], reset ? 10 : 9);
          if (!before) throw Error('Missing group');
          fields[i].value = args[i].text;
          fields[i].dispatchEvent(new Event('input', { bubbles: true }));
          if (reset && i === 1) fields[0].value = 'DIFFERENT NONEMPTY TEXT';
          await dom.finishDomStep(agent, 1, before, { success: true, verified: true, dispatched: true, ref_id: args[i].ref_id });
        }
        await dom.pendingDomCapture(agent, 1);
        return start;
      };
      const grouped = await page.evaluate(group, false);
      await page.waitForFunction(n => window.uploads.length === n, cases.length + 3, { timeout: 3000 });
      const last = await page.evaluate(() => [captures, uploads.at(-1).body.action]);
      assert.equal(last[0] - grouped, 2);
      assert.equal(last[1].step_id, 9);
      assert.equal(last[1].executed.tool, 'fill_form');
      assert.equal(last[1].outcome, 'success');
      assert.notEqual(last[1].before.webp, last[1].after.webp);
      const groupPixels = await page.evaluate(() => window.frameCheck(['#phrase', '#notes']));
      assert.deepEqual(groupPixels.masked, [false, false]);
      assert.equal(groupPixels.stored, true, 'the form pair is not the captured pixels');
      assert.equal(groupPixels.painted, 0, 'the pipeline painted on a captured frame');
      assert.ok(groupPixels.created > 0, 'the paint tracker never saw a captured canvas');
      assert.doesNotMatch(JSON.stringify(last[1]), /PRIVATE-GROUP|ref_|digests|salt/);
      const reset = await page.evaluate(group, true);
      await page.waitForTimeout(150);
      assert.equal(await page.evaluate(() => captures), reset + 2);
      assert.equal(await page.evaluate(() => uploads.length), cases.length + 3);

      // A native popover may be wired up entirely in JS. It does not set
      // aria-expanded or need an id on the associated panel.
      const ref = await page.evaluate(() => {
        const button = document.body.appendChild(document.createElement('button'));
        button.id = 'show-help';
        button.textContent = 'Toggle help';
        const panel = document.body.appendChild(document.createElement('div'));
        panel.textContent = 'Help contents';
        panel.popover = 'auto';
        button.popoverTargetElement = panel;
        return __wb_ax_ref(button);
      });
      const click = async (step, outcome) => {
        const count = await page.evaluate(() => uploads.length);
        assert.ok(await page.evaluate(([ref, step]) => window.start('click_ax', { ref_id: ref }, step), [ref, step]));
        await page.click('#show-help');
        await page.evaluate(ref => window.finish({ success: true, dispatched: true, ref_id: ref }, ref), ref);
        await page.waitForFunction(n => uploads.length === n + 1, count, { timeout: 3000 });
        const record = await page.evaluate(() => uploads.at(-1).body.action);
        assert.equal(record.outcome, outcome);
        assert.equal(record.before.masked, false);
        assert.equal(record.after.masked, false);
        assert.equal(record.evidence, outcome === 'success' ? 'target_state' : 'none');
        assert.doesNotMatch(JSON.stringify(record), /show-help|Toggle help|Help contents|"control"|"active"/);
      };
      await click(11, 'success');
      await click(12, 'success');
      await page.evaluate(() => {
        const button = document.querySelector('#show-help');
        button.onclick = e => {
          e.preventDefault();
          const original = button.popoverTargetElement;
          const replacement = original.cloneNode(true);
          original.replaceWith(replacement);
          button.popoverTargetElement = replacement;
          replacement.showPopover();
        };
      });
      await click(13, 'unknown');
      await page.evaluate(() => {
        const button = document.querySelector('#show-help');
        button.popoverTargetElement.remove();
        button.popoverTargetElement = null;
        button.setAttribute('aria-pressed', 'false');
        button.onclick = () => document.querySelector('#toggle').setAttribute('aria-checked', 'false');
      });
      await click(14, 'unknown');
      await page.evaluate(() => {
        const button = document.querySelector('#show-help');
        button.onclick = () => button.setAttribute('aria-pressed', 'true');
      });
      await click(15, 'success');

      // Simulate a slow surface read on a managed browser. Both the pre-shot
      // and post-shot can be in flight at the old 350 ms timeout.
      const count = await page.evaluate(() => {
        const original = window.shot;
        const field = document.querySelector('#phrase');
        field.value = '';
        field.focus();
        window.shot = async () => {
          const image = await original();
          await new Promise(resolve => setTimeout(resolve, 365));
          return image;
        };
        return uploads.length;
      });
      const startEdit = () => page.evaluate(() => window.start('type_text', { text: 'slow edit' }, 16));
      assert.ok(await startEdit(), 'the focused pre-shot should survive a slow capture');
      await page.keyboard.insertText('slow edit');
      await page.evaluate(() => window.finish({ method: 'cdp-insert-focused', success: true, verified: true }));
      await page.waitForFunction(n => uploads.length === n + 1, count, { timeout: 3000 });
      assert.equal(await page.evaluate(() => uploads.at(-1).body.action.evidence), 'target_state');
      await page.evaluate(() => {
        const field = document.querySelector('#phrase');
        field.value = '';
        field.focus();
        const slow = window.shot;
        window.shot = async () => {
          const data = await slow();
          field.style.margin = '20px';
          return data;
        };
      });
      assert.equal(await startEdit(), false, 'layout changes still invalidate slow frames');
      const bounded = await page.evaluate(async () => {
        window.shot = () => new Promise(() => {});
        const result = await Promise.race([
          window.start('type_text', { text: 'slow edit' }, 17),
          new Promise(resolve => setTimeout(() => resolve('unbounded'), 1600)),
        ]);
        return [result, browser.tabs.onActivated.count(), browser.tabs.onUpdated.count()];
      });
      assert.deepEqual(bounded, [false, 0, 0]);
      assert.equal(await page.evaluate(() => uploads.length), count + 1);
    } finally { await browser.close(); }
  });
}

// Verify that the real Chrome isolated world can resolve the same ref and
// capture the active tab without a pre-existing debugger session.
test('Chrome MV3 DOM capture uses the isolated AX registry and ignores page globals', async () => {
  const extension = await mkdtemp(path.join(tmpdir(), 'wb-dom-capture-'));
  let context;
  try {
    for (const file of ['visual-training', 'visual-training-dom', 'visual-training-delivery',
      'visual-training-scan', 'vision-encoder', 'vision-budget']) {
      await copyFile('src/chrome/src/agent/' + file + '.js', path.join(extension, file + '.js'));
    }
    await copyFile('src/chrome/src/content/accessibility-tree.js', path.join(extension, 'ax.js'));
    const matches = ['https://forms.example.test/*'];
    await writeFile(path.join(extension, 'manifest.json'), JSON.stringify({
      manifest_version: 3, name: 'Local DOM test', version: '1',
      permissions: ['storage', 'scripting', 'tabs'], host_permissions: ['<all_urls>'],
      background: { service_worker: 'background.js', type: 'module' },
      content_scripts: [{ matches, js: ['ax.js'], run_at: 'document_start' }],
    }));
    await writeFile(path.join(extension, 'background.js'), `
      import { beginVisualRun } from './visual-training.js';
      import { beginDomAction, finishDomAction } from './visual-training-dom.js';
      Object.assign(self, { beginVisualRun, beginDomAction, finishDomAction });
      self.fetch = async (url, opts) => {
        if (opts.method === 'POST') self.sent = JSON.parse(opts.body).action;
        return Response.json({ accepted: 1, stored: 1, discarded: 0 });
      };`);
    context = await chromium.launchPersistentContext('', {
      channel: 'chromium', headless: true, viewport: null, args: [
        '--disable-extensions-except=' + extension, '--load-extension=' + extension, '--window-size=1024,768',
      ],
    });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    // The committed document has to name a control of its own: a capture with
    // no candidate at all is not a capture, so a control-free page could never
    // prove the commit it came from.
    await context.route('**/*', route => route.request().url() === 'https://forms.example.test/demo'
      ? route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>Test</title>
          <script>window.__wb_ax_lookup = () => document.querySelector('button');</script>
          <input type="text" id="phrase"><button>Other target</button><a id="next" href="/next">Next page</a>` })
      : route.request().url() === 'https://forms.example.test/next'
        ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><p>Next document</p>'
          + '<a href="/deep">Continue</a><button type="button">Later</button>' })
        : route.abort());
    const page = await context.newPage();
    await page.goto('https://forms.example.test/demo');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await worker.evaluate(async () => {
      await chrome.storage.local.set({ helpImproveWebBrain: true, webbrainDeviceGuid: '12345678-1234-4123-9123-123456789012' });
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const { id } = tab;
      for (let n = 0; n < 40; n++) {
        if ((await chrome.tabs.get(id)).status === 'complete') break;
        await new Promise(resolve => setTimeout(resolve, 25));
      }
      const [{ result: ref }] = await chrome.scripting.executeScript({
        target: { tabId: id }, func: () => window.__wb_ax_ref(document.querySelector('#phrase')),
      });
      const provider = { config: {} };
      const agent = { visualHelpEnabled: true, visualTrainingManaged: false, _activeProvider: () => provider,
        _effectiveRunMode: () => 'act', _withIndicatorsHidden: (_, fn) => fn(),
        _visionRunSnapshots: new Map([[id, { setting: 'off' }]]), _pageFeedbackRuns: new Map([[id, { lastUserAt: 0 }]]),
        conversationIds: new Map([[id, 'conv_1_12345_abcdefghijkl']]) };
      await self.beginVisualRun(agent, id, {}, 'Choose');
      const before = await self.beginDomAction(agent, id, 'type_text', { selector: '#phrase', text: 'TEST' }, 5);
      if (!before || before.scan.selected.ref !== ref) throw Error('Wrong isolated target');
      self.pending = { agent, id, before };
    });
    await page.fill('#phrase', 'TEST');
    // Chrome captures the surface it last presented, so the typed value has to
    // be painted before the post-shot reads it.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const observed = await worker.evaluate(async () => {
      const { agent, id, before } = self.pending;
      // Chrome's trusted selector preflight has a CDP backend node id, not an AX ref.
      await self.finishDomAction(agent, id, before, { success: true, dispatched: true, verified: true },
        { refId: '', dispatchBinding: { frameId: 0, backendNodeId: 5 } });
      for (let n = 0; !self.sent && n < 60; n++) await new Promise(resolve => setTimeout(resolve, 25));
      return [self.sent?.outcome, self.sent?.executed, self.sent?.candidates[0].role,
        self.sent?.before.masked, self.sent?.after.masked,
        self.sent?.before.webp !== self.sent?.after.webp];
    });
    assert.deepEqual(observed, ['success', { tool: 'type_text', target_id: 'c1' }, 'textbox',
      false, false, true]);

    // A real commit destroys the first document's isolated click listener.
    // Allow a fresh capture budget (Chrome limits calls to two per second).
    await page.waitForTimeout(1100);
    await worker.evaluate(async () => {
      const { agent, id } = self.pending;
      self.sent = null;
      const before = await self.beginDomAction(agent, id, 'click', { selector: '#next' }, 6);
      if (!before?.receipt) throw Error('Missing original selector receipt');
      self.pending.before = before;
    });
    await page.click('#next');
    await page.waitForURL('https://forms.example.test/next');
    // A scan cannot describe a document that is still loading, and the new
    // document must be painted before its own capture can prove the commit.
    await page.waitForLoadState('load');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const navigation = await worker.evaluate(async () => {
      const { agent, id, before } = self.pending;
      const { ref, href } = before.scan.selected;
      const result = { success: true, dispatched: true };
      agent._pageFeedbackSelectorOperation = (_, raw, refId) => raw === result && refId === ref ? 'dispatch' : undefined;
      const feedback = before.feedback;
      feedback.url = href;
      const marker = { operationId: 'dispatch', at: Date.now(), url: href };
      const finish = (raw, refId) => self.finishDomAction(agent, id, before, raw, { refId });
      feedback.agentDocument = { ...marker, at: before.started - 1 };
      await finish(result, ref);
      feedback.agentDocument = { ...marker, operationId: 'other' };
      await finish(result, ref);
      feedback.agentDocument = { ...marker, url: href + '/redirect' };
      await finish(result, ref);
      feedback.agentDocument = marker;
      await finish(result, '');
      await finish(result, 'ref_9999');
      await finish({ ...result }, ref);
      feedback.traversedAt = marker.at;
      await finish(result, ref);
      delete feedback.traversedAt;
      if (self.sent) throw Error('Invalid selector evidence accepted');
      await finish(result, ref);
      for (let n = 0; !self.sent && n < 60; n++) await new Promise(resolve => setTimeout(resolve, 25));
      return [self.sent?.step_id, self.sent?.outcome, self.sent?.evidence, self.sent?.executed.tool];
    });
    assert.deepEqual(navigation, [6, 'success', 'navigation', 'click']);
  } finally {
    await context?.close();
    await rm(extension, { recursive: true, force: true });
  }
});
