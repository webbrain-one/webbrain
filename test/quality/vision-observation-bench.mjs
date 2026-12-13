// Measure only observation work. No model, credentials or live network.
// Run from the repo root with a local baseline commit and an even trial count.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium, firefox } from 'playwright';

const base = process.argv[2] || '3fa56a96131e85ee5a5e42c9ea20f205b6b761c4';
const trials = Number(process.argv[3] || 20);
assert.match(base, /^[a-f0-9]{7,40}$/i);
assert.ok(Number.isSafeInteger(trials) && trials >= 2 && trials % 2 === 0);
const tools = Array.from({ length: 20 }, (_, i) =>
  `<button type="button" aria-label="Tool ${i}">Tool ${i}</button>`).join('');
const row = '<div><span><button type="button">Comment</button></span><span><span><span>const</span> a = <span>1</span>;</span></span></div>';
const file = '<article><h3>File</h3><div>' + row.repeat(55) + '</div></article>';
const body = `<!doctype html><meta charset="utf-8"><style>body{margin:0}textarea{display:block;width:660px;height:310px}</style>
  <header><button>A</button></header><main><h1>Open a pull request</h1><form><h2>Pull request</h2>
  <input id="title"><textarea id="description"></textarea><div role="toolbar">${tools}</div>
  <button type="submit">Create pull request</button></form><div style="height:700px"></div>${file.repeat(114)}</main>`;

async function fixture(browser, build, baseline) {
  const context = await browser.newContext({ viewport: { width: 967, height: 745 } });
  const source = name => {
    const path = `src/${build}/src/${name}.js`;
    return baseline ? execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8', maxBuffer: 8 << 20 })
      : readFileSync(path, 'utf8');
  };
  await context.route('**/*', route => route.request().url() === 'https://probe.invalid/new'
    ? route.fulfill({ contentType: 'text/html', body }) : route.abort());
  const page = await context.newPage();
  await page.goto('https://probe.invalid/new');
  await page.evaluate(() => {
    const listeners = [];
    const runtime = {
      getURL: value => value,
      onMessage: { addListener: fn => listeners.push(fn), removeListener: () => {} },
      async sendMessage(message) {
        return message.action === 'get_page_monitor_state'
          ? { active: true, runToken: 'qa', documentToken: message.documentToken } : {};
      },
    };
    window.chrome = window.browser = { runtime };
    window.capture = () => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('No monitor response')), 30000);
      const params = { runToken: 'qa', includeTree: true, includeFocusedEditor: true, pageReadings: {} };
      let answered = false;
      const reply = value => { answered = true; clearTimeout(timer); resolve(value); };
      for (const listener of listeners) {
        if (listener({ target: 'content', action: 'page_monitor_capture_model', params }, {}, reply) === true || answered) break;
      }
    });
  });
  for (const name of ['page-monitor-shadow', 'rich-text-toolbar-heuristic', 'accessibility-tree', 'page-monitor', 'content']) {
    await page.addScriptTag({ content: source('content/' + name) });
  }
  const probe = source('agent/vision-dom-probe');
  const start = probe.indexOf('export function visionDomProbe');
  const end = probe.indexOf('export function visionDomProbeExpression', start);
  assert.ok(start >= 0 && end > start, 'expected the self-contained vision probe');
  await page.addScriptTag({ content: probe.slice(start, end).replace('export function', 'function') });
  await page.waitForFunction(() => window.__wbPageMonitor?.active);
  await page.focus('textarea');
  return () => page.evaluate(async () => {
    const start = performance.now();
    const snapshot = await window.capture();
    const middle = performance.now();
    const { candidates } = window.visionDomProbe({ listCandidates: true, candidatePool: true, clickMarks: true });
    const end = performance.now();
    if (!snapshot.ready || snapshot.targetCount !== 24 || candidates.length !== 24) throw Error('Target coverage changed');
    return { capture: middle - start, probe: end - middle, total: end - start };
  });
}

for (const [build, engine] of [['chrome', chromium], ['firefox', firefox]]) {
  const browser = await engine.launch({ headless: true });
  try {
    const arms = await Promise.all([true, false].map(before => fixture(browser, build, before)));
    const rows = [[], []];
    for (const warmup of arms) await warmup();
    for (let i = 0; i < trials; i++) {
      for (const arm of i % 2 ? [1, 0] : [0, 1]) rows[arm].push(await arms[arm]());
    }
    for (const [index, results] of rows.entries()) {
      const metrics = {};
      for (const key of ['capture', 'probe', 'total']) {
        const ms = results.map(row => row[key]).sort((a, b) => a - b);
        metrics[key] = { medianMs: (ms[trials / 2 - 1] + ms[trials / 2]) / 2, p95Ms: ms[Math.ceil(trials * .95) - 1] };
      }
      console.log(JSON.stringify({ build, revision: index ? 'working tree' : base, trials, metrics }));
    }
  } finally {
    await browser.close();
  }
}
