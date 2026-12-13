import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storage = {};
const area = { get: async () => ({ ...storage }), set: async values => Object.assign(storage, values) };
globalThis.chrome = globalThis.browser = {
  storage: { local: area, session: area },
  runtime: { getURL: x => x, sendMessage: async () => ({}) },
  tabs: { get: async id => ({ id, url: 'https://example.com/' }), sendMessage: async () => ({}) },
};

const SHARED_FILES = [
  'src/agent/systemone-judge.js',
  'src/agent/semantic-decisions.js',
  'src/agent/completion-runtime.js',
];

test('Phase 1 shared decision modules are byte-identical across Chrome and Firefox', () => {
  for (const rel of SHARED_FILES) {
    const chromeBytes = readFileSync(path.join(ROOT, 'src/chrome', rel));
    const firefoxBytes = readFileSync(path.join(ROOT, 'src/firefox', rel));
    assert.equal(Buffer.compare(chromeBytes, firefoxBytes), 0, `${rel} must match byte-for-byte`);
  }
});

for (const build of ['chrome', 'firefox']) {
  const judgeMod = await import(`../src/${build}/src/agent/systemone-judge.js`);
  const configMod = await import(`../src/${build}/src/agent/decision-config.js`);
  const semanticMod = await import(`../src/${build}/src/agent/semantic-decisions.js`);
  const { Agent } = await import(`../src/${build}/src/agent/agent.js`);

  test(`${build}: provider-agnostic capability matrix prioritizes Jev 1.14 and degrades cleanly`, () => {
    const ts14 = configMod.resolveDecisionConfig({ decisionMode: 'on', decisionProvider: 'typesafe', typesafeApiKey: 'k' });
    assert.equal(ts14.model, 'jev-1.14.0');
    assert.deepEqual(ts14.capabilities, {
      choice: true, noul: true, score: true, box: true, images: true, longContext: true,
      imageProtocol: 'typesafe_assets', maxTextBytes: 128_000,
    });

    const ts13 = configMod.resolveDecisionConfig({ decisionMode: 'on', decisionProvider: 'typesafe', decisionModel: 'jev-1.13.0', typesafeApiKey: 'k' });
    assert.equal(ts13.capabilities.box, false);
    assert.equal(ts13.capabilities.images, true);
    assert.equal(ts13.capabilities.longContext, true);

    const orClef = configMod.resolveDecisionConfig({ decisionMode: 'on', decisionProvider: 'openrouter', decisionApiKey: 'k', decisionVisionSupported: true });
    assert.equal(orClef.capabilities.box, false);
    assert.equal(orClef.capabilities.imageProtocol, 'image_url');
    assert.equal(orClef.capabilities.maxTextBytes, 1500);

    const localBox = configMod.resolveDecisionConfig({ decisionMode: 'on', decisionProvider: 'local', decisionVisionSupported: true, decisionBoxSupported: true });
    assert.equal(localBox.capabilities.box, true);
    assert.equal(localBox.capabilities.imageProtocol, 'image_url');

    const d1 = configMod.resolveDecisionConfig({ decisionMode: 'on', decisionProvider: 'webgpu_d1', d1ExperimentalConsent: 1 });
    assert.equal(d1.capabilities.box, false);
    assert.equal(d1.capabilities.imageProtocol, 'webgpu_images');

    const compassAuto = configMod.resolveDecisionConfig({}, { baseUrl: 'https://api.webbrain.one/v1', apiKey: 'managed' });
    assert.equal(compassAuto.url, 'https://api.webbrain.one/v1/decisions');
    assert.equal(compassAuto.provider, 'compass');
    assert.equal(compassAuto.model, 'jev-1.14.0');
    assert.deepEqual(compassAuto.capabilities, {
      choice: true, noul: true, score: true, box: true, images: true, longContext: true,
      imageProtocol: 'typesafe_assets', maxTextBytes: 128_000,
    });
    assert.deepEqual(compassAuto.features, {
      done: true, watch: false, completion: false, classifications: true, browser: true, semantic: true,
    });

    const compassRootUrl = configMod.resolveDecisionConfig({}, { baseUrl: 'https://api.webbrain.one', apiKey: 'wb_test' });
    assert.equal(compassRootUrl.url, 'https://api.webbrain.one/v1/decisions');
  });

  test(`${build}: Jev 1.14 box validation, assets header, long-context header, and jev-latest alias`, async () => {
    const validBox = { type: 'box', box: { top: 0.1, bottom: 0.3, left: 0.2, right: 0.5 }, confidence: 0.91 };
    const questions = { target: { type: 'box', instructions: 'Find Save button in screen' } };
    assert.deepEqual(judgeMod.validateSystemOneAnswers({ target: validBox }, questions), { target: validBox });

    for (const bad of [
      { type: 'box', box: { top: 0.5, bottom: 0.2, left: 0.1, right: 0.4 }, confidence: 0.9 },
      { type: 'box', box: { top: 0.1, bottom: 0.2, left: 0.6, right: 0.3 }, confidence: 0.9 },
      { type: 'box', box: { top: -0.1, bottom: 0.2, left: 0.1, right: 0.4 }, confidence: 0.9 },
      { type: 'box', box: { top: 0.1, bottom: 0.2, left: 0.1, right: 0.4 }, confidence: 1.5 },
    ]) {
      assert.throws(
        () => judgeMod.validateSystemOneAnswers({ target: bad }, questions),
        err => err.code === 'JEV_INVALID_BOX' && judgeMod.systemOneFailureReason(err) === 'invalid_box',
      );
    }

    const calls = [];
    const judge = judgeMod.createSystemOneJudge({
      fetchImpl: async (_url, init) => {
        calls.push({ headers: init.headers, body: JSON.parse(init.body) });
        return {
          ok: true,
          json: async () => ({ model: 'jev-1.14.0', answers: { target: validBox }, usage: { input_tokens: 120, output_tokens: 24 } }),
        };
      },
    });
    const config = configMod.resolveDecisionConfig({
      decisionMode: 'on', decisionProvider: 'typesafe', decisionModel: 'jev-latest', typesafeApiKey: 'test-key',
    });
    const payload = judgeMod.prepareDecisionImagePayload('data:image/png;base64,iVBORw0KGgo=', 'screen', config.capabilities);
    assert.equal(payload.protocol, 'typesafe_assets');
    assert.equal(judgeMod.prepareDecisionImagePayload('data:image/webp;base64,UklGRg==', 'screen', config.capabilities), null);

    const longState = { screen: 'screen', context: 'x'.repeat(20_000) };
    const result = await judge.evaluate({ config, state: longState, assets: payload.assets, questions });
    assert.equal(result.model, 'jev-1.14.0');
    assert.equal(calls[0].headers['TypeSafe-Danger-Zone-Images'], 'true');
    assert.equal(calls[0].headers['TypeSafe-Danger-Zone-Long-Context'], 'true');
    assert.ok(calls[0].body.assets?.screen?.data_base64);
  });

  test(`${build}: _semanticDecisions evaluates multi-chunk batches concurrently and _routeAutoRunMode carries research_intent`, async () => {
    const agent = new Agent({ getActive: () => ({ name: 'test', model: 'active-model', config: {} }) });
    Object.assign(storage, { decisionMode: 'on', decisionProvider: 'typesafe', typesafeApiKey: 'test-key' });
    let inFlight = 0;
    let maxInFlight = 0;
    agent.evaluateSystemOne = async (_tabId, _client, args) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise(resolve => setTimeout(resolve, 25));
      inFlight -= 1;
      const answers = {};
      for (const [id, q] of Object.entries(args.questions)) {
        if (id === 'run_mode') answers[id] = { type: 'choice', choice: 'answer', confidence: 0.95, probabilities: { answer: 0.95, act: 0.05 } };
        else if (id === 'plan_need') answers[id] = { type: 'choice', choice: 'direct', confidence: 0.95, probabilities: { direct: 0.95, plan: 0.05 } };
        else if (id === 'research_intent') answers[id] = { type: 'choice', choice: 'multi_source_parallel', confidence: 0.92, probabilities: { multi_source_parallel: 0.92, none: 0.08 } };
        else {
          const first = Object.keys(q.criteria)[0];
          answers[id] = { type: 'choice', choice: first, confidence: 0.95, probabilities: { [first]: 0.95 } };
        }
      }
      return { model: 'jev-1.14.0', answers };
    };

    const items = Array.from({ length: 40 }, (_, i) => ({ text: `Button ${i} ${'z'.repeat(200)}` }));
    const batch = await agent._semanticDecisions(1, 'control_effect', { items }, { mainModel: false });
    assert.equal(batch.length, 40);
    assert.ok(maxInFlight >= 2, `expected concurrent chunks, saw maxInFlight=${maxInFlight}`);

    const routed = await agent._routeAutoRunMode(1, { request: 'Compare prices on 3 stores', page: { previous_mode: 'none', current_task: '' } });
    assert.equal(routed.mode, 'ask');
    assert.equal(routed.researchIntent, 'multi_source_parallel');
    assert.ok(semanticMod.SEMANTIC_QUESTIONS.research_intent);
  });

  test(`${build}: metered semantic chunks share the remaining allowance and overlap when it permits`, async t => {
    const original = { ...storage };
    t.after(() => { for (const key of Object.keys(storage)) delete storage[key]; Object.assign(storage, original); });
    Object.assign(storage, { decisionMode: 'on', decisionProvider: 'typesafe', decisionModel: 'jev-1.14.0',
      typesafeApiKey: 'test-key', costAllowanceSessionUsd: 1, costAllowanceTotalUsd: 1 });
    const items = Array.from({ length: 45 }, (_, i) => ({ text: `Button ${i}` }));
    let started = 0, live = 0, peak = 0;
    t.mock.method(globalThis, 'fetch', async (_url, init) => {
      const { model, questions } = JSON.parse(init.body);
      started++;
      peak = Math.max(peak, ++live);
      await new Promise(resolve => setTimeout(resolve, 15));
      live--;
      const answers = Object.fromEntries(Object.entries(questions).map(([id, question]) => {
        const choices = Object.keys(question.criteria);
        return [id, { type: 'choice', choice: choices[0], confidence: 1,
          probabilities: Object.fromEntries(choices.map((c, i) => [c, i === 0 ? 1 : 0])) }];
      }));
      return Response.json({ model, usage: { input_tokens: 1000, output_tokens: 0, cost: 0.000042 }, answers });
    });
    for (const [spent, expectedCalls, expectedPeak] of [[0.99996, 1, 1], [0.99985, 3, 1], [0, 3, 3]]) {
      const agent = new Agent({ getActive: () => ({ model: 'active-model', config: {} }) });
      started = live = peak = 0;
      storage.meteredProviderCostSpentUsd = spent;
      const read = agent._semanticDecisions(1, 'control_effect', { items }, { mainModel: false });
      if (expectedCalls === 1) await assert.rejects(read, { code: 'WB_COST_ALLOWANCE' });
      else assert.ok((await read).every(r => r.choice));
      assert.equal(started, expectedCalls);
      assert.equal(peak, expectedPeak);
      assert.equal(agent._costHolds.size, 0);
    }
  });

  test(`${build}: semantic batch chunks keep each request's questions under the server's 16 KB cap`, async () => {
    const agent = new Agent({ getActive: () => ({ name: 'test', model: 'active-model', config: {} }) });
    // typesafe jev-1.14 is long-context (128 KB text) but a 16 KB route (jev-1.13, local, openrouter) must still chunk by question bytes.
    Object.assign(storage, { decisionMode: 'on', decisionProvider: 'typesafe', decisionModel: 'jev-1.12.0', typesafeApiKey: 'test-key' });
    const sizes = [];
    agent.evaluateSystemOne = async (_tabId, _client, args) => {
      sizes.push({ bytes: JSON.stringify(args.questions).length, count: Object.keys(args.questions).length });
      const answers = {};
      for (const [id, q] of Object.entries(args.questions)) {
        const first = Object.keys(q.criteria)[0];
        answers[id] = { type: 'choice', choice: first, confidence: 0.95, probabilities: { [first]: 0.95 } };
      }
      return { model: 'jev-1.12.0', answers };
    };
    const items = Array.from({ length: 16 }, (_, i) => ({ text: `Button ${i}` }));
    for (const kind of ['control_effect', 'page_blocker', 'run_mode']) {
      sizes.length = 0;
      agent._semanticDecisionCache?.clear?.();
      await agent._semanticDecisions(1, kind, { items }, { mainModel: false });
      assert.ok(sizes.length >= 2, `${kind}: 16 items must be split into several requests, saw ${sizes.length}`);
      for (const s of sizes) assert.ok(s.bytes <= 16000, `${kind}: request questions ${s.bytes} B exceed the 16000 B server cap`);
    }
  });

  test(`${build}: _semanticDecisions settles all workers before fallback and never populates undefined cache entries`, async () => {
    let activeWorkers = 0;
    let settledBeforeMainFallback = false;
    const provider = {
      name: 'test',
      model: 'active-model',
      config: {},
      chat: async () => {
        settledBeforeMainFallback = activeWorkers === 0;
        return { content: '{}' };
      },
    };
    const agent = new Agent({ getActive: () => provider });
    Object.assign(storage, { decisionMode: 'on', decisionProvider: 'typesafe', typesafeApiKey: 'test-key' });

    let callNum = 0;
    agent.evaluateSystemOne = async () => {
      callNum += 1;
      const myCall = callNum;
      activeWorkers += 1;
      try {
        if (myCall === 1) {
          await new Promise(r => setTimeout(r, 10));
          throw new Error('simulated HTTP 500');
        }
        await new Promise(r => setTimeout(r, 40));
        return { model: 'jev-1.14.0', answers: {} };
      } finally {
        activeWorkers -= 1;
      }
    };

    const items = Array.from({ length: 80 }, (_, i) => ({ text: `Control ${i} ${'x'.repeat(220)}` }));
    const res = await agent._semanticDecisions(1, 'control_effect', { items }, { provider, mainModel: true });
    assert.equal(res.length, 80);
    assert.equal(settledBeforeMainFallback, true, 'all semantic workers must settle before entering main fallback');
    assert.equal(activeWorkers, 0);
    assert.equal(agent._semanticDecisionCache.has(undefined), false, 'must never write undefined cache keys');
  });

  test(`${build}: fitSidecarImageDimensions & fitSidecarImageDataUrl clamp screenshots to TypeSafe [280, 1568] bounds`, async () => {
    const { fitSidecarImageDimensions, fitSidecarImageDataUrl } = await import(`../src/${build}/src/agent/completion-runtime.js`);

    assert.deepEqual(fitSidecarImageDimensions(1920, 1080), {
      drawWidth: 1568, drawHeight: 882, canvasWidth: 1568, canvasHeight: 882, needsTransform: true,
    });
    assert.deepEqual(fitSidecarImageDimensions(200, 120), {
      drawWidth: 200, drawHeight: 120, canvasWidth: 280, canvasHeight: 280, needsTransform: true,
    });
    assert.deepEqual(fitSidecarImageDimensions(3200, 400), {
      drawWidth: 1568, drawHeight: 196, canvasWidth: 1568, canvasHeight: 280, needsTransform: true,
    });
    assert.deepEqual(fitSidecarImageDimensions(800, 600), {
      drawWidth: 800, drawHeight: 600, canvasWidth: 800, canvasHeight: 600, needsTransform: false,
    });

    const origOffscreenCanvas = globalThis.OffscreenCanvas;
    const origCreateImageBitmap = globalThis.createImageBitmap;
    const recorded = [];
    try {
      let decodeDims = { width: 1920, height: 1080 };
      globalThis.createImageBitmap = async () => ({ ...decodeDims, close() {} });
      globalThis.OffscreenCanvas = class FakeCanvas {
        constructor(width, height) {
          this.width = width;
          this.height = height;
        }
        getContext() {
          return {
            fillStyle: '',
            fillRect: (...args) => recorded.push({ op: 'fillRect', w: this.width, h: this.height, args }),
            drawImage: (...args) => recorded.push({ op: 'drawImage', w: this.width, h: this.height, args }),
          };
        }
        async convertToBlob({ type }) {
          return new Blob([new Uint8Array([1, 2, 3])], { type });
        }
      };

      const oversized = await fitSidecarImageDataUrl('data:image/png;base64,AAAA');
      assert.ok(oversized.startsWith('data:image/jpeg;base64,'));
      assert.deepEqual(recorded.find(r => r.op === 'drawImage'), {
        op: 'drawImage', w: 1568, h: 882, args: [recorded.find(r => r.op === 'drawImage').args[0], 0, 0, 1920, 1080, 0, 0, 1568, 882],
      });

      recorded.length = 0;
      decodeDims = { width: 200, height: 120 };
      const undersized = await fitSidecarImageDataUrl('data:image/png;base64,BBBB');
      assert.ok(undersized.startsWith('data:image/jpeg;base64,'));
      assert.deepEqual(recorded.find(r => r.op === 'drawImage'), {
        op: 'drawImage', w: 280, h: 280, args: [recorded.find(r => r.op === 'drawImage').args[0], 0, 0, 200, 120, 0, 0, 200, 120],
      });
    } finally {
      if (origOffscreenCanvas === undefined) delete globalThis.OffscreenCanvas;
      else globalThis.OffscreenCanvas = origOffscreenCanvas;
      if (origCreateImageBitmap === undefined) delete globalThis.createImageBitmap;
      else globalThis.createImageBitmap = origCreateImageBitmap;
    }
  });
}
