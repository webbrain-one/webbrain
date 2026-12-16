// Offline Chrome MV3. A coordinate click gives focus to a native field. The
// following type_text can run alone or as part of the same vision response.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright';

test('Chrome records verified focused typing after a coordinate click and rejects stale dispatches', async () => {
  const extension = await mkdtemp(path.join(tmpdir(), 'wb-focused-typing-'));
  let context;
  try {
    for (const name of ['visual-training', 'visual-training-dom', 'visual-training-delivery',
      'visual-training-scan', 'vision-encoder', 'vision-budget']) {
      await copyFile('src/chrome/src/agent/' + name + '.js', path.join(extension, name + '.js'));
    }
    await copyFile('src/chrome/src/content/accessibility-tree.js', path.join(extension, 'ax.js'));
    await writeFile(path.join(extension, 'manifest.json'), JSON.stringify({
      manifest_version: 3, name: 'Coordinate typing test', version: '1',
      permissions: ['storage', 'scripting', 'tabs'], host_permissions: ['<all_urls>'],
      background: { service_worker: 'worker.js', type: 'module' },
      content_scripts: [{ matches: ['https://forms.example.test/*'], js: ['ax.js'], run_at: 'document_start' }],
    }));
    await writeFile(path.join(extension, 'worker.js'), `
      import { beginVisualRun } from './visual-training.js';
      import { planDomStep, startDomStep, finishDomStep, pendingDomCapture } from './visual-training-dom.js';
      Object.assign(self, { beginVisualRun, planDomStep, startDomStep, finishDomStep, pendingDomCapture, sent: [] });
      self.fetch = async (url, options) => {
        self.sent.push(JSON.parse(options.body).action);
        return Response.json({ accepted: 1 });
      };`);
    context = await chromium.launchPersistentContext('', {
      channel: 'chromium', headless: true, viewport: null, args: [
        '--disable-extensions-except=' + extension, '--load-extension=' + extension, '--window-size=1024,768',
      ],
    });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    await context.route('**/*', route => route.request().url() === 'https://forms.example.test/find'
      ? route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>Find</title>
          <style>input{display:block;margin:25px;width:300px;height:40px;background:red}</style>
          <input type="search" id="phrase" aria-label="Quick search"><input type="text" id="other">` })
      : route.abort());
    const page = await context.newPage();
    await page.goto('https://forms.example.test/find');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await worker.evaluate(async () => {
      await chrome.storage.local.set({ helpImproveWebBrain: true, webbrainDeviceGuid: '12345678-1234-4123-9123-123456789012' });
      const [{ id }] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      for (let n = 0; n < 40 && (await chrome.tabs.get(id)).status !== 'complete'; n++) {
        await new Promise(resolve => setTimeout(resolve, 25));
      }
      const provider = { config: {} };
      const agent = { visualHelpEnabled: true, visualTrainingManaged: false, _activeProvider: () => provider,
        _effectiveRunMode: () => 'act', _withIndicatorsHidden: (_, fn) => fn(),
        _visionRunSnapshots: new Map([[id, { setting: 'auto' }]]), _pageFeedbackRuns: new Map([[id, { lastUserAt: 0 }]]),
        conversationIds: new Map([[id, 'conv_1_12345_abcdefghijkl']]) };
      await self.beginVisualRun(agent, id, {}, 'Search');
      Object.assign(self, { agent, id });
    });
    const text = 'PRIVATE-VALUE-7';
    const box = await page.locator('#phrase').boundingBox();
    const start = async (step, paired = false) => {
      // Chrome limits captureVisibleTab calls to two per second.
      if (step > 2) await wait(1100);
      await page.evaluate(() => { document.querySelector('#phrase').value = ''; });
      await page.mouse.click(box.x + 20, box.y + 20);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'phrase');
      await worker.evaluate(async ({ text, step, paired, point }) => {
        const { agent, id } = self;
        const args = { text };
        const edit = { function: { name: 'type_text', arguments: JSON.stringify(args) } };
        const feedback = agent._pageFeedbackRuns.get(id);
        let calls = [edit];
        if (paired) {
          feedback.frames = new Map([[0, { token: 'document-1' }]]);
          const click = { function: { name: 'click', arguments: JSON.stringify(point) },
            _vision: { tool: 'click_at', internalName: 'click', cssPoint: point, button: 'left', clickCount: 1 } };
          edit._vision = { tool: 'type_text', focusFollowUp: point };
          calls = [click, edit];
          if (self.planDomStep(agent, id, [...calls, edit])) throw Error('ambiguous batch');
          if (self.planDomStep(agent, id, [click, { ...edit, _vision: { tool: 'type_text', focusFollowUp: { x: 5, y: 6 } } }])) {
            throw Error('wrong focus destination');
          }
        }
        const batch = self.planDomStep(agent, id, calls);
        if (paired) {
          if (await self.startDomStep(agent, id, batch, 0, 'click', point, step)) throw Error('recorded extra click');
          if (await self.startDomStep(agent, id, batch, 1, 'type_text', args, step)) throw Error('no fresh click');
          feedback.lastVisionClick = { operationId: 'op', documentToken: 'stale', userAt: 0, at: Date.now() };
          if (await self.startDomStep(agent, id, batch, 1, 'type_text', args, step)) throw Error('stale document');
          feedback.lastVisionClick.documentToken = 'document-1';
        }
        self.before = await self.startDomStep(agent, id, batch, paired ? 1 : 0, 'type_text', args, step);
        if (!self.before) throw Error('Expected the focused input to be sampled');
      }, { text, step, paired, point: { x: box.x + 20, y: box.y + 20 } });
    };
    const finish = (verified, bound = false) => worker.evaluate(async ({ verified, bound }) => {
      const { agent, id, before } = self;
      // Raw CDP focused dispatch does not echo the isolated AX ref.
      await self.finishDomStep(agent, id, before, { success: true, verified, method: 'cdp-insert-focused' },
        { frameId: 0, refId: bound ? before.scan.selected.ref : '', dispatchBinding: { frameId: 0 } });
      await self.pendingDomCapture(agent, id);
    }, { verified, bound });

    await start(2);
    await page.keyboard.insertText(text);
    const value = await page.inputValue('#phrase');
    assert.equal(value, text);
    await finish(value === text);
    const action = await worker.evaluate(async () => {
      for (let n = 0; n < 60 && !self.sent.length; n++) await new Promise(resolve => setTimeout(resolve, 25));
      return self.sent[0];
    });
    assert.ok(action, 'verified focused typing should send one masked sample without an AX ref');
    assert.equal(action.step_id, 2);
    assert.deepEqual(action.executed, { tool: 'type_text', target_id: 'c1' });
    assert.deepEqual(action.proposed, action.executed);
    assert.equal(action.outcome, 'success');
    assert.equal(action.evidence, 'target_state');
    const metadata = JSON.stringify(action, (key, value) => key === 'webp' ? undefined : value);
    assert.doesNotMatch(metadata, /PRIVATE-VALUE|Quick search|phrase|forms\.example|ref_|digest|salt/);
    for (const image of [action.before, action.after]) {
      assert.equal(image.masked, true);
      const masked = await page.evaluate(async ({ webp, box }) => {
        const img = await createImageBitmap(new Blob([Uint8Array.from(atob(webp), c => c.charCodeAt(0))], { type: 'image/webp' }));
        const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d');
        ctx.drawImage(img, 0, 0);
        img.close();
        return ctx.getImageData(box.x + 10, box.y + 10, 90, 20).data.every((v, i) => i % 4 === 3 || Math.abs(v - [232, 237, 243][i % 4]) < 10);
      }, { webp: image.webp, box });
      assert.ok(masked, 'the actual field pixels should be masked');
    }

    await start(3);
    await page.focus('#other');
    await page.keyboard.insertText(text);
    // Restore focus and the expected value, hiding the intermediate retargeting.
    await page.evaluate(text => { const el = document.querySelector('#phrase'); el.focus(); el.value = text; }, text);
    await finish(true);

    await start(4);
    await page.evaluate(text => {
      const el = document.activeElement;
      el.value = text;
      el.dispatchEvent(new InputEvent('input', { data: text, bubbles: true }));
    }, text);
    await finish(true, true);

    await start(5);
    await page.keyboard.insertText(text);
    await page.evaluate(() => { document.activeElement.value = 'unexpected'; });
    await finish(true);

    await start(6);
    await page.keyboard.insertText(text);
    await finish(false);
    await wait(300);
    assert.deepEqual(await worker.evaluate(() => self.sent.map(a => a.step_id)), [2]);

    await start(7, true);
    await page.keyboard.insertText(text);
    await finish(true);
    const sent = await worker.evaluate(async () => {
      for (let n = 0; n < 60 && self.sent.length < 2; n++) await new Promise(resolve => setTimeout(resolve, 25));
      return self.sent.map(a => [a.step_id, a.executed.tool, a.outcome, a.evidence]);
    });
    assert.deepEqual(sent, [2, 7].map(step => [step, 'type_text', 'success', 'target_state']));
  } finally {
    await context?.close();
    await rm(extension, { recursive: true, force: true });
  }
});
