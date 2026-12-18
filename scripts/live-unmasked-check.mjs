// Live end-to-end check: real Chromium + real sites + real uploads through
// webbrain.cloud into the cloud spool. Run from the repository root:
//   node scripts/live-unmasked-check.mjs [--ext src/chrome] [--tag unmasked]
// Every case records the upload response and the stored action JSON to
// live-check/<tag>/ so the pipeline can be audited step by step.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const extArg = process.argv.indexOf('--ext');
const ext = process.argv[extArg + 1] || 'src/chrome';
const tagArg = process.argv.indexOf('--tag');
const tag = process.argv[tagArg + 1] || 'unmasked';
const outDir = `live-check/${tag}`;
await mkdir(outDir, { recursive: true });

const cases = [
  { url: 'https://www.iana.org/', kind: 'auto', label: 'iana-search' },
  { url: 'https://docs.python.org/3/tutorial/index.html', kind: 'auto', label: 'python-search' },
  { url: 'https://httpbin.org/forms/post', kind: 'auto', label: 'httpbin-form' },
  // Wikipedia's search box opens a live suggestion dropdown under the typed
  // value, which correctly ends the capture's generation. The pair lands only
  // when the page stays still, so this case is advisory, not asserted.
  { url: 'https://en.wikipedia.org/wiki/Digital_Ocean', kind: 'auto', label: 'wikipedia-images', soft: true },
  { url: 'https://www.rfc-editor.org/', kind: 'auto', label: 'rfc-editor' },
  { url: 'https://www.ietf.org/', kind: 'auto', label: 'ietf-search' },
  { url: 'https://sensitive-check.example.test/panel', kind: 'auto', label: 'fixture-password',
    body: '<!doctype html><title>Account</title><h1>Account</h1><label>Password <input type=password></label><button>Sign up for a new plan</button>',
    expect: false, sensitive: true },
  { url: 'https://sensitive-check.example.test/pay', kind: 'auto', label: 'fixture-card',
    body: '<!doctype html><title>Review order</title><h1>Review order</h1><label>Card number<input type=text name=card_number></label><button>Continue</button>',
    expect: false, sensitive: true },
  { url: 'https://sensitive-check.example.test/login', kind: 'auto', label: 'fixture-login-path',
    body: '<!doctype html><title>Dashboard</title><h1>Dashboard</h1><input type=text><button>Continue</button>',
    expect: false, sensitive: true },
  { url: 'https://mail.google.com/inbox/', kind: 'auto', label: 'fixture-gmail-host',
    body: '<!doctype html><title>Inbox</title><h1>Inbox</h1><input type=text><button>Send</button>',
    expect: false, sensitive: true },
  { url: 'https://sensitive-check.example.test/docs?token=secret123', kind: 'auto', label: 'fixture-secret-query',
    body: '<!doctype html><title>Docs</title><h1>Docs</h1><input type=text><button>Search</button>',
    expect: false, sensitive: true },
];

const dir = await mkdtemp(path.join(tmpdir(), 'wb-live-check-'));
const extension = path.join(dir, 'extension');
await cp(ext, extension, { recursive: true });
await writeFile(path.join(extension, 'src/background.js'), `
  import { Agent } from './agent/agent.js';
  import { beginVisualRun, getVisualContext } from './agent/visual-training.js';
  import { planDomStep, startDomStep, finishDomStep } from './agent/visual-training-dom.js';
  Object.assign(globalThis, { Agent, beginVisualRun, getVisualContext, planDomStep, startDomStep, finishDomStep,
    uploads: [] });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    const response = await realFetch(url, options);
    if (String(url).endsWith('/extension-visual-actions')) {
      globalThis.uploads.push({ url: String(url), status: response.status, body: await response.clone().json(),
        sent: options.body });
    }
    return response;
  };`);
const context = await chromium.launchPersistentContext(path.join(dir, 'profile'), {
  headless: true, channel: 'chromium', viewport: null, args: [
    '--disable-extensions-except=' + extension, '--load-extension=' + extension,
    '--window-size=1440,900', '--force-device-scale-factor=1',
  ],
});
const results = [];
try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker', { timeout: 15000 });
  for (const p of context.pages()) if (p.url().includes('install.html')) await p.close();
  await context.route('https://sensitive-check.example.test/*', route => route.fulfill({
    contentType: 'text/html',
    body: cases.find(item => item.url === route.request().url())?.body || '<!doctype html><h1>missing</h1>',
  }));
  await worker.evaluate(() => chrome.storage.local.set({
    webbrainDeviceGuid: crypto.randomUUID(), helpImproveWebBrain: true, webbrainCloudManaged: false,
    strictSecretMode: false,
  }));
  let step = 0;
  for (const item of cases) {
    step++;
    if (step < (Number(process.argv.find(a => a.startsWith('--from='))?.slice(7)) || 1)) continue;
    const page = context.pages()[0] || await context.newPage();
    await page.goto(item.url, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
    await page.bringToFront();
    await page.waitForTimeout(900);
    await page.evaluate(() => {
      // Dismiss a cookie/consent banner before measuring, so the run's own
      // action is not the thing that changes the page under itself.
      for (const el of document.querySelectorAll('button,a[role=button]')) {
        const text = (el.textContent || el.getAttribute('aria-label') || '').trim().toLowerCase();
        const r = el.getBoundingClientRect();
        if (r.width > 0 && /^(close|accept|accept all|i agree|allow all|agree|got it|ok)$/.test(text)) { el.click(); break; }
      }
    }).catch(() => {});
    await page.waitForTimeout(700);
    const outcome = await worker.evaluate(async (spec) => {
      const active = await chrome.tabs.query({ active: true });
      const tab = active.find(t => t.url === spec.pageUrl || t.url.startsWith(spec.pageUrl)) || active[0];
      const id = tab.id;
      const isolated = (func, ...args) => chrome.scripting.executeScript({ target: { tabId: id }, func, args })
        .then(r => r[0]?.result);
      let picked, pickError;
      try {
        picked = await isolated(kind => {
        const visible = el => {
          const r = el.getBoundingClientRect();
          return r.width >= 6 && r.height >= 6 && r.top >= 0 && r.bottom <= innerHeight &&
            r.left >= 0 && r.right <= innerWidth &&
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
        };
        const pick = sel => [...document.querySelectorAll(sel)].filter(visible)[0];
        const input = pick('input[type=text],input[type=search],input:not([type]),textarea')
          || pick('input:not([type=hidden]):not([type=password]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea');
        // A fallback click must not leave the page: only real buttons, and only
        // when they carry no href that would navigate away mid-capture.
        const button = pick('button:not([formaction]),[role=button]:not(a)');
        const field = kind === 'click' ? null : input;
        const target = input || button;
        if (!target) return { noTarget: true, hasRef: typeof window.__wb_ax_ref };
        return { ref: window.__wb_ax_ref(target),
          name: target.tagName.toLowerCase() + (target.type ? ':' + target.type : ''),
          text: (target.textContent || target.placeholder || '').trim().slice(0, 40),
          fallback: field && button ? { ref: window.__wb_ax_ref(button),
            name: button.tagName.toLowerCase(), text: (button.textContent || '').trim().slice(0, 40) } : null };
        }, spec.kind);
      } catch (error) { pickError = String(error); }
      if (!picked?.ref) return { picked: picked || null, pickError, tabUrl: tab.url };
      const provider = { config: { _providerId: 'webbrain_companion', providerName: 'mock' } };
      const agent = {
        visualTrainingManaged: false, visualHelpEnabled: true, _activeProvider: () => provider,
        _effectiveRunMode: () => 'act',
        _visionRunSnapshots: new Map([[id, { setting: 'off' }]]), _pageFeedbackRuns: new Map([[id, { lastUserAt: 0 }]]),
        conversationIds: new Map([[id, 'conv_' + id + '_live0000_1234567890ab']]),
        _withIndicatorsHidden: Agent.prototype._withIndicatorsHidden,
        _showIndicatorsAfterToolUse: Agent.prototype._showIndicatorsAfterToolUse,
      };
      beginVisualRun(agent, id, {}, spec.kind === 'click' ? 'Open a link' : 'Fill a field');
      if (!await getVisualContext(agent, id)) return { context: false };
      const attempt = kind => {
        const name = kind === 'click_ax' ? 'click_ax' : 'set_field';
        const target = name === 'click_ax' ? (picked.fallback || picked) : picked;
        const args = { ref_id: target.ref, ...(name === 'set_field' ? { text: 'WebBrain live check ' + spec.label } : {}) };
        return { name, args, target };
      };
      const before = globalThis.uploads.length;
      const isField = /^(input|textarea)/.test(picked.name);
      let plan = attempt(spec.kind === 'click' || !isField ? 'click_ax' : 'set_field'), result, sample;
      const batch = planDomStep(agent, id, [{ function: { name: plan.name, arguments: JSON.stringify(plan.args) } }]);
      sample = batch && await startDomStep(agent, id, batch, 0, plan.name, plan.args, 1);
      result = await chrome.tabs.sendMessage(id, { target: 'content', action: plan.name, params: plan.args }, { frameId: 0 });
      if (sample) await finishDomStep(agent, id, sample, result);
      if (!result?.success && plan.name === 'set_field' && picked.fallback) {
        // A page may refuse programmatic typing on its search field; a real
        // link click still proves the same capture pipeline end to end.
        await new Promise(r => setTimeout(r, 1100));
        plan = attempt('click_ax');
        const retry = planDomStep(agent, id, [{ function: { name: plan.name, arguments: JSON.stringify(plan.args) } }]);
        sample = retry && await startDomStep(agent, id, retry, 0, plan.name, plan.args, 2);
        result = await chrome.tabs.sendMessage(id, { target: 'content', action: plan.name, params: plan.args }, { frameId: 0 });
        if (sample) await finishDomStep(agent, id, sample, result);
      }
      for (let n = 0; n < 60 && globalThis.uploads.length === before; n++) await new Promise(r => setTimeout(r, 100));
      const upload = globalThis.uploads[before];
      return { context: true, name: plan.name, target: plan.target, result: { success: result?.success, dispatched: result?.dispatched,
        error: result?.error, reason: result?.reason, refusal: result?.refusal && JSON.stringify(result.refusal).slice(0, 160) },
        upload: upload && { status: upload.status, response: upload.body,
          action: (() => { const a = JSON.parse(upload.sent).action;
            return { intent: a.intent, outcome: a.outcome, evidence: a.evidence,
              before: { masked: a.before.masked, bytes: Math.ceil(a.before.webp.length * 3 / 4), width: a.before.width, height: a.before.height },
              after: { masked: a.after.masked, bytes: Math.ceil(a.after.webp.length * 3 / 4), width: a.after.width, height: a.after.height } }; })(),
          raw: upload.sent } };
    }, { kind: item.kind, label: item.label, pageUrl: page.url() });
    const expect = item.expect !== false;
    const record = { label: item.label, url: item.url, expect, soft: !!item.soft, ...outcome };
    results.push(record);
    if (outcome.upload) {
      await writeFile(`${outDir}/${item.label}.json`, outcome.upload.action.raw ?? outcome.upload.raw);
      console.log(`${item.label}: upload status=${outcome.upload.status} response=${JSON.stringify(outcome.upload.response)}`,
        'before', outcome.upload.action.before, 'after', outcome.upload.action.after);
    } else {
      console.log(`${item.label}: no upload (scan or page gate refused)`,
        JSON.stringify({ target: outcome.target, picked: outcome.picked, pickError: outcome.pickError,
          tabUrl: outcome.tabUrl, context: outcome.context, name: outcome.name, result: outcome.result }));
    }
    if (tag === 'unmasked' && !item.soft) assert.equal(!!outcome.upload, expect, `${item.label}: expected upload=${expect}`);
    if (outcome.upload && tag !== 'unmasked') assert.equal(outcome.upload.response.stored, 1, `${item.label}: not stored`);
    if (outcome.upload) {
      assert.equal(outcome.upload.status, 202, `${item.label}: collector status`);
      assert.equal(outcome.upload.response.stored, 1, `${item.label}: not stored`);
      assert.equal(outcome.upload.action.before.masked, tag === 'unmasked' ? false : true, `${item.label}: before.masked`);
    }
    await page.waitForTimeout(400);
  }
  await writeFile(`${outDir}/summary.json`, JSON.stringify(results.map(({ upload, ...rest }) => ({
    ...rest, upload: upload && { status: upload.status, response: upload.response, action: upload.action } })), null, 1));
  const stored = results.filter(r => r.upload && r.upload.response?.stored === 1).length;
  console.log(`DONE tag=${tag} cases=${results.length} uploads=${results.filter(r => r.upload).length} stored=${stored}`);
} finally {
  await context.close();
  await rm(dir, { recursive: true, force: true });
}
