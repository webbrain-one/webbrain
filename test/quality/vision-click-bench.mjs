// Run from the repository root. Only synthetic tasks, isolated profiles and
// loopback endpoints. Never write provider bodies, screenshots or traces.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { fixtures, html, score } from './vision-click-fixtures.mjs';

const baseline = '6dec25524d7ddecbb22839f32513db3074773001';
const model = process.env.VISION_MODEL;
const trials = Number(process.env.TRIALS || 3);
assert(model && Number.isInteger(trials) && trials >= 2, 'Set VISION_MODEL and use at least two trials');
const llm = process.env.VISION_URL || 'http://127.0.0.1:1234/v1';
assert(llm.endsWith('/v1'), 'VISION_URL must include /v1');
const decision = process.env.DECISION_URL;
for (const endpoint of [llm, decision].filter(Boolean)) {
  assert(/^http:\/\/127\.0\.0\.1:\d+(?:\/v1)?$/.test(endpoint), 'Use a loopback model server');
}
const root = await mkdtemp(path.join(os.tmpdir(), 'wb-click-'));
const extensions = { A: path.join(root, 'src/chrome'), B: path.resolve('src/chrome') };
let fixture, page, swapped, calls, errors;
const server = http.createServer(async (req, res) => {
  if (req.url === '/workspace') return res.writeHead(200, { 'Content-Type': 'text/html' }).end(html(fixture));
  const fast = decision && req.url === '/v1/systemone';
  if ((!fast && req.url !== '/v1/chat/completions') || req.method !== 'POST') return res.writeHead(404).end();
  try {
    let body = '';
    for await (const chunk of req.setEncoding('utf8')) body += chunk;
    const input = JSON.parse(body);
    // Only move the target once a frame is in flight. Routing requests
    // without a screenshot must not change the initial layout.
    if (/data:image\/|image_url|screen_img/.test(body)) await swap();
    if (!fast) calls++;
    const url = fast ? decision.replace(/\/v1$/, '') + '/v1/systemone' : llm + '/chat/completions';
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: fast ? body : JSON.stringify({ ...input, model, temperature: 0, seed: 42 }),
      redirect: 'error', signal: AbortSignal.timeout(120000),
    });
    if (!response.ok) throw new Error('provider failed');
    res.writeHead(200, { 'Content-Type': response.headers.get('content-type') || 'application/json' });
    for await (const chunk of response.body) res.write(chunk);
    res.end();
  } catch {
    errors++;
    res.writeHead(502).end();
  }
});

async function swap() {
  if (fixture.id !== 'rerender' || swapped) return;
  swapped = true;
  await page.evaluate(() => document.querySelector('main').prepend(document.querySelector('#details')));
}

async function trial(arm, lightning, repeat) {
  const extension = extensions[arm];
  const dpr = fixture.dpr || 1;
  const zoom = fixture.zoom || 1;
  const origin = 'http://127.0.0.1:' + server.address().port;
  const context = await chromium.launchPersistentContext('', {
    headless: true, channel: 'chromium', viewport: null,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
      `--force-device-scale-factor=${dpr}`, '--window-size=1280,900'],
  });
  try {
    swapped = false;
    calls = errors = 0;
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker', { timeout: 30000 });
    const harness = await context.newPage();
    await harness.goto(new URL('/src/ui/settings.html', worker.url()).href);
    const message = (action, data) => harness.evaluate(({ action, data }) =>
      chrome.runtime.sendMessage({ target: 'background', action, ...data }), { action, data });
    await harness.evaluate(settings => chrome.storage.local.set(settings), {
      helpImproveWebBrain: false, planBeforeActMode: 'off', planBeforeAct: false,
      planReviewMode: 'never', maxAgentSteps: 12, tracingEnabled: true, losslessTrace: false,
      agentAllowLocalNetwork: true, leanMode: 'on', openaiAskStreamingEnabled: false,
      decisionMode: lightning ? 'on' : 'off', systemOneEnabled: lightning,
      v50DecisionBackbone: lightning, systemOneFastBrowser: lightning,
      ...(lightning ? { decisionProvider: 'local', decisionBaseUrl: origin,
        decisionModel: process.env.DECISION_MODEL || 'kev-latest', decisionVisionMode: 'on' } : {}),
    });
    assert((await message('update_provider', { providerId: 'openrouter', config: {
      apiKey: 'loopback-only', baseUrl: origin + '/v1', model, contextWindow: 65536,
      enabled: true, supportsAskStreaming: false, supportsVision: true,
    } })).ok);
    assert((await message('set_active_provider', { providerId: 'openrouter' })).ok);
    page = await context.newPage();
    await page.goto(origin + '/workspace');
    const tabId = await harness.evaluate(async url => (await chrome.tabs.query({})).find(t => t.url === url)?.id, page.url());
    assert(Number.isInteger(tabId));
    if (zoom !== 1) await harness.evaluate(({ tabId, zoom }) => chrome.tabs.setZoom(tabId, zoom), { tabId, zoom });
    await page.waitForFunction(d => Math.abs(devicePixelRatio - d) < 0.05, dpr * zoom);
    await page.evaluate(y => scrollTo(0, y), fixture.scroll || 0);
    const viewport = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio, scrollY]);
    assert.equal(viewport[3], fixture.scroll || 0);
    await message('chat', { tabId, text: fixture.task + ' Use only visible pointer clicks. Stop after completing the task.',
      mode: 'act', requestId: 'vision-click-bench', locale: 'en' });
    await page.waitForTimeout(350);
    const { hits, active, opened } = await page.evaluate(() => ({
      hits: window.hits, active: document.querySelector('output').dataset.active,
      opened: [...document.querySelectorAll('section')].every(panel => !panel.hidden),
    }));
    const outcome = score(fixture.expected, hits);
    outcome.completed = outcome.completed && opened && active === fixture.expected.at(-1);
    const metrics = await harness.evaluate(async () => {
      const { listRuns, getRunEvents } = await import('/src/trace/recorder.js');
      const run = (await listRuns()).find(r => r.mode === 'act');
      if (!run?.endedAt) throw new Error('Missing completed Act trace');
      const events = (await getRunEvents(run.runId)).map(e => e.data);
      const notes = key => events.filter(d => d.note === key).map(d => d.extra);
      const clicks = events.flatMap(d => d.click ? [d.click] : []);
      return {
        status: run.status, steps: run.stepCount, latencyMs: run.durationMs,
        tokens: (run.totalInputTokens + run.totalOutputTokens) || null,
        frames: notes('vision_frame').length,
        decisionUsed: notes('system_one').some(n => n.phase === 'vision_fast_turn' && n.decision === 'tools'),
        collections: notes('vision_candidates').map(n => n.collectionMs),
        marks: notes('vision_marks').map(n => n.markCount),
        sources: clicks.map(c => c.source), rejected: clicks.filter(c => c.validation).length,
      };
    });
    assert(!errors && (calls || metrics.decisionUsed) && metrics.frames, 'Provider or Vision unavailable');
    assert(fixture.id !== 'rerender' || swapped, 'No frame-triggered DOM change');
    return { arm, lightning, repeat, scenario: fixture.id, viewport, zoom, model,
      decisionModel: lightning ? process.env.DECISION_MODEL || 'kev-latest' : null,
      ...metrics, ...outcome };
  } finally {
    await context.close();
  }
}

try {
  execFileSync('git', ['archive', '-o', path.join(root, 'a.tar'), baseline, 'src/chrome']);
  execFileSync('tar', ['xf', 'a.tar'], { cwd: root });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const rows = [];
  for (fixture of fixtures) for (const lightning of decision ? [false, true] : [false]) {
    for (let i = 0; i < trials; i++) {
      const pair = [];
      for (const arm of i % 2 ? ['B', 'A'] : ['A', 'B']) pair.push(await trial(arm, lightning, i));
      assert.deepEqual(pair[0].viewport, pair[1].viewport);
      for (const row of pair) console.log(JSON.stringify(row));
      rows.push(...pair);
    }
  }
  for (const arm of ['A', 'B']) for (const lightning of decision ? [false, true] : [false]) {
    const group = rows.filter(r => r.arm === arm && r.lightning === lightning);
    const mean = key => group.every(r => r[key] != null)
      ? group.reduce((n, r) => n + Number(r[key]), 0) / group.length : null;
    const dispatched = group.filter(r => r.firstClick !== null);
    const attempts = group.reduce((sum, r) => sum + r.attemptedTargets, 0);
    console.log(JSON.stringify({ summary: arm, lightning, n: group.length,
      firstClickAccuracy: dispatched.length ? dispatched.filter(r => r.firstClick).length / dispatched.length : null,
      targetFirstHitRate: attempts ? group.reduce((sum, r) => sum + r.firstHits, 0) / attempts : null,
      noClick: group.filter(r => r.firstClick == null).length, completion: mean('completed'),
      decisionUsed: mean('decisionUsed'), retries: mean('retries'), steps: mean('steps'),
      tokens: mean('tokens'), latencyMs: mean('latencyMs') }));
  }
} finally {
  server.close();
  await rm(root, { recursive: true, force: true });
}
