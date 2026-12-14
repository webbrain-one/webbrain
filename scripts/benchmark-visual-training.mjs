// Run from the repository root with node scripts/benchmark-visual-training.mjs.
// Real Chromium tab capture, isolated AX tools and WebP encoding. Synthetic
// pages and a local upload counter keep this independent of accounts and APIs.
import assert from 'node:assert/strict';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const dir = await mkdtemp(path.join(tmpdir(), 'wb-visual-bench-'));
const extension = path.join(dir, 'extension');
const fixture = 'https://training.example.test/fixture';
let context, paragraphs = 0;
try {
  await cp('src/chrome', extension, { recursive: true });
  await writeFile(path.join(extension, 'src/background.js'), `
    import { Agent } from './agent/agent.js';
    import { beginVisualRun, getVisualContext } from './agent/visual-training.js';
    import { planDomStep, startDomStep, finishDomStep } from './agent/visual-training-dom.js';
    Object.assign(globalThis, { Agent, beginVisualRun, getVisualContext, planDomStep, startDomStep, finishDomStep, uploads: 0 });
    globalThis.fetch = async url => {
      if (!String(url).endsWith('/visual-actions')) throw Error('Offline');
      globalThis.uploads++;
      return Response.json({ stored: 1 }, { status: 202 });
    };`);
  context = await chromium.launchPersistentContext(path.join(dir, 'profile'), {
    headless: true, channel: 'chromium', viewport: null, args: [
      '--disable-extensions-except=' + extension, '--load-extension=' + extension,
      '--window-size=1440,900', '--force-device-scale-factor=1',
    ],
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker', { timeout: 12000 });
  await context.route('**/*', route => route.request().url() === fixture
    ? route.fulfill({ contentType: 'text/html', body: `<!doctype html>
        <style>body{font:18px system-ui;margin:20px}button{width:230px;height:55px;background:#ffcc80}
        button[aria-checked=true]{background:#5089af}input{padding:9px}</style>
        <h2>WebBrain test</h2><label>Sample word <input type=text autocomplete=off id=sample></label>
        <button type=button id=toggle role=switch aria-checked=false
          onclick="this.setAttribute('aria-checked', String(this.getAttribute('aria-checked')!=='true'))">Toggle the switch</button>
        ${'<p>Example caption</p>'.repeat(paragraphs)}` })
    : route.abort());
  const page = context.pages()[0] || await context.newPage();
  await worker.evaluate(() => chrome.storage.local.set({
    webbrainDeviceGuid: crypto.randomUUID(), helpImproveWebBrain: true, webbrainCloudManaged: true,
    providers: { webbrain_cloud: { baseUrl: 'https://webbrain.cloud/v1', apiKey: 'fixture' } },
  }));
  console.log('Chromium', context.browser().version());
  for (paragraphs of [0, 400]) {
    await page.goto(fixture);
    await page.bringToFront();
    await page.waitForTimeout(350);
    const rows = await worker.evaluate(async fixture => {
      const [{ id }] = await chrome.tabs.query({ active: true, url: fixture });
      const isolated = async func => (await chrome.scripting.executeScript({ target: { tabId: id }, func }))[0].result;
      const refs = await isolated(() => ['#sample', '#toggle'].map(s => window.__wb_ax_ref(document.querySelector(s))));
      const provider = { config: { _providerId: 'webbrain_companion', providerName: 'mock' } };
      const agent = {
        visualTrainingManaged: true, visualHelpEnabled: true, _activeProvider: () => provider, _effectiveRunMode: () => 'act',
        _visionRunSnapshots: new Map([[id, { setting: 'off' }]]), _pageFeedbackRuns: new Map([[id, { lastUserAt: 0 }]]),
        conversationIds: new Map([[id, 'conv_' + id + '_abc123_1234567890ab']]),
        _withIndicatorsHidden: Agent.prototype._withIndicatorsHidden,
        _showIndicatorsAfterToolUse: Agent.prototype._showIndicatorsAfterToolUse,
      };
      beginVisualRun(agent, id, { cloudRun: true, visualTrainingRunId: 'a'.repeat(32) }, 'Toggle the switch');
      if (!await getVisualContext(agent, id)) throw Error('No visual context');
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const rows = [];
      let step = 0;
      for (const mode of ['off', 'unchanged', 'mutated']) {
        const initial = globalThis.uploads;
        const samples = [];
        agent.visualHelpEnabled = mode !== 'off';
        // Two warmups and twelve measured actions. Keep consecutive actions
        // separate from quota throttling, encoding and simulated delivery.
        for (let i = 0; i < 14; i++) {
          const name = i % 2 ? 'click_ax' : 'set_field';
          const args = { ref_id: refs[i % 2], ...(i % 2 ? {} : { text: 'Test' + step }) };
          const calls = [{ function: { name, arguments: JSON.stringify(args) } }];
          if (mode === 'mutated') await isolated(() => document.body.toggleAttribute('data-refresh'));
          step++;
          const t0 = performance.now();
          const batch = planDomStep(agent, id, calls);
          const before = batch && await startDomStep(agent, id, batch, 0, name, args, step);
          const t1 = performance.now();
          const result = await chrome.tabs.sendMessage(id, { target: 'content', action: name, params: args }, { frameId: 0 });
          const t2 = performance.now();
          if (before) await finishDomStep(agent, id, before, result);
          const t3 = performance.now();
          if (!result?.success) throw Error('Failed ' + name);
          if (i >= 2) samples.push({ wait: t1 - t0 + (t3 - t2), total: t3 - t0 });
          await sleep(mode === 'off' ? 50 : 1050);
        }
        rows.push({ mode, samples, uploads: globalThis.uploads - initial });
      }
      return rows;
    }, fixture);
    const median = a => {
      const sorted = a.toSorted((a, b) => a - b);
      return Number(((sorted[5] + sorted[6]) / 2).toFixed(1));
    };
    for (const { mode, samples, uploads } of rows) {
      const waitMs = median(samples.map(s => s.wait));
      const deltaMs = median(samples.map((s, i) => s.total - rows[0].samples[i].total));
      console.log({ paragraphs, mode, waitMs, deltaMs, uploads });
      assert.equal(uploads, mode === 'off' ? 0 : 14, 'Missing samples invalidate the comparison');
    }
  }
} finally {
  await context?.close();
  await rm(dir, { recursive: true, force: true });
}
