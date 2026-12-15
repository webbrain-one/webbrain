import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const tick = () => new Promise(resolve => setImmediate(resolve));
const guid = '12345678-1234-4123-9123-123456789012';
const session = 'conv_42_12345_abcdefghijkl';
const managedId = 'e'.repeat(32);
const webp = Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=', 'base64');
const listeners = new Set();
const loginListeners = new Set();
const cookie = { name: 'wbp_session', domain: 'webbrain.cloud', path: '/', hostOnly: true, httpOnly: true, storeId: '0',
  get value() { throw new Error('Training must not inspect a session secret'); } };
let login;
let prefs, incognito, reads, inspect, requests, format, authorized, checks, liveUrl;
const api = {
  cookies: {
    get: async details => {
      assert.deepEqual(details, { url: 'https://webbrain.cloud/api/improvement/', name: 'wbp_session' });
      return login;
    },
    onChanged: {
      addListener(cb) { loginListeners.add(cb); },
      removeListener(cb) { loginListeners.delete(cb); },
    },
  },
  storage: {
    local: { async get() { reads++; return prefs; }, async set(update) { Object.assign(prefs, update); } },
    onChanged: { addListener(callback) { listeners.add(callback); } },
  },
  tabs: { get: async () => ({ active: true, status: 'complete', incognito, url: liveUrl }) },
  scripting: { executeScript: async () => [{ result: inspect() }] },
};
globalThis.chrome = globalThis.browser = api;
const probe = { cssWidth: 1000, cssHeight: 500, scrollX: 0, scrollY: 0, url: 'https://catalog.example.test/list' };
const target = { x: 25, y: 25, w: 100, h: 50, name: 'NAME_MUST_STAY_LOCAL', role: 'link', state: null };
const viewport = () => ({ width: 1000, height: 500, url: probe.url, documentStart: 1234, left: 0, top: 0,
  controls: [target], masks: [{ x: 12, y: 6, w: 31, h: 15 }] });
class Canvas {
  constructor(width = 500, height = 250) { this.width = width; this.height = height; }
  getContext() { return { drawImage() {}, fillRect: () => { this.covered = true; } }; }
  async convertToBlob({ type }) {
    assert.equal(type, 'image/webp');
    assert.equal(this.covered, true);
    return new Blob([webp], { type: format });
  }
}
globalThis.OffscreenCanvas = Canvas;

function fixture(managed = false) {
  login = cookie;
  liveUrl = probe.url;
  prefs = { webbrainDeviceGuid: guid, helpImproveWebBrain: true, webbrainCloudManaged: managed,
    providers: managed ? { webbrain_cloud: { apiKey: 'fixture-key', baseUrl: 'https://webbrain.cloud/v1' } } : {} };
  authorized = true;
  checks = [];
  reads = 0;
  inspect = viewport;
  requests = [];
  incognito = false;
  format = 'image/webp';
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/visual-eligibility')) {
      checks.push({ url, options });
      return { ok: true, json: async () => ({ eligible: authorized }) };
    }
    requests.push({ url, options, body: JSON.parse(options.body) });
    return { ok: true };
  };
  const config = { providerName: 'webbrain-cloud', _providerId: 'webbrain_cloud', deviceGuid: guid,
    helpImproveWebBrain: true, baseUrl: managed ? 'https://webbrain.cloud/v1' : 'https://api.webbrain.one/v1',
    apiKey: managed ? 'fixture-key' : '' };
  const provider = { config };
  const feedback = { lastUserAt: 0 };
  const agent = {
    _visionRunSnapshots: new Map([[1, { setting: 'auto' }]]),
    _visionSessions: new Map(), _pageFeedbackRuns: new Map([[1, feedback]]), conversationIds: new Map([[1, session]]),
    visualTrainingEnabled: true, visualHelpEnabled: true, visualTrainingManaged: managed, strictSecretMode: managed,
    _effectiveRunMode: () => 'act', _activeProvider: () => provider, _checkAbort: () => false,
  };
  return { agent, provider, feedback, config };
}

test('visual modules match and Help Improve remains the only user preference for sharing Compass actions', async () => {
  for (const name of ['visual-training', 'visual-training-dom', 'visual-training-scan', 'visual-training-delivery']) {
    const file = build => fs.readFile('src/' + build + '/src/agent/' + name + '.js', 'utf8');
    assert.equal(await file('chrome'), await file('firefox'));
  }
  for (const build of ['chrome', 'firefox']) {
    const dir = 'src/' + build + '/src/';
    const html = await fs.readFile(dir + 'ui/settings.html', 'utf8');
    assert.match(html, /data-i18n(?:-html)?="st.display.help_improve.desc_html"/);
    assert.doesNotMatch(html, /toggle-visual-training|st\.display\.visual_training/);
    assert.doesNotMatch(await fs.readFile(dir + 'ui/settings.js', 'utf8'), /visualTrainingEnabled/);
    assert.doesNotMatch(await fs.readFile(dir + 'config-transfer.js', 'utf8'), /visualTrainingEnabled/);
    for (const file of (await fs.readdir(dir + 'ui/locales')).filter(f => f.endsWith('.js'))) {
      const copy = (await import('../' + dir + 'ui/locales/' + file)).default;
      assert.ok(copy['st.display.help_improve.desc_html'], file);
      assert.ok(!Object.keys(copy).some(k => k.startsWith('st.display.visual_training.')), file);
    }
  }
});

for (const build of ['chrome', 'firefox']) {
  const t = await import('../src/' + build + '/src/agent/visual-training.js');
  const delivery = await import('../src/' + build + '/src/agent/visual-training-delivery.js');
  const outbox = await import('../src/' + build + '/src/trace/cloud-runtime-outbox.js');
  const { OpenAICompatibleProvider } = await import('../src/' + build + '/src/providers/openai.js');
  const { createCloudRunController } = await import('../src/' + build + '/src/cloud-runs.js');

  async function sample({ managed = false, alter, task = 'Visit the page', mode = 'main' } = {}) {
    const f = fixture(managed);
    const { agent, feedback } = f;
    await t.beginVisualRun(agent, 1, managed ? { cloudRun: true, visualTrainingRunId: managedId } : {}, task);
    const first = await t.inspectVisualFrame(agent, 1, probe);
    assert.ok(first);
    const frame = { canvas: new Canvas(), kind: 'keyframe', dataUrl: 'RAW_IMAGE', id: 'f3', epoch: 2 };
    const calls = [{ _vision: { tool: 'click_at', internalName: 'click', clickCount: 1, button: 'left',
      cssPoint: { x: 70, y: 40 }, imageId: frame.id } }];
    agent._visionSessions.set(1, { keyframe: frame, epoch: 2, latestDecisionFrame: frame });
    const result = { method: build === 'chrome' ? 'cdp-vision-pointer' : 'synthetic-vision-pointer',
      x: 70, y: 40, success: true, dispatched: true, control: { role: target.role, name: target.name }, image: frame.id };
    const ctx = { ...f, first, calls, result, frame, last: structuredClone(first.scan), redaction: null };
    alter?.(ctx);
    t.registerVisualFrame(frame.canvas, first, { ...first, scan: ctx.last }, ctx.redaction);
    assert.equal(t.modelVisualFrame(agent, 1, []), null);
    const source = mode === 'main'
      ? t.modelVisualFrame(agent, 1, [{ webbrainVisionFrame: { ids: ['f3'] }, content: [{ image_url: { url: frame.dataUrl } }] }])
      : t.visualDecision(t.rememberVisualDecision({}, mode, frame, { role: 'link', cx: 75, cy: 50 }));
    t.bindVisualClick(agent, 1, source, calls, 9);
    feedback.lastVisionClick = { operationId: 'op', userAt: 0 };
    t.noteVisualDispatch(calls, result, ctx.verified);
    const after = await t.inspectVisualFrame(agent, 1, probe);
    if (ctx.navigation) {
      after.scan.url += '/next';
      feedback.agentRoute = { operationId: ctx.navigation, url: after.scan.url };
    }
    const canvas = new Canvas();
    t.registerVisualFrame(canvas, after, after, ctx.afterError || null);
    t.finishVisualClick(agent, 1, calls, canvas);
    t.finishVisualClick(agent, 1, calls, canvas);
    await tick();
    return requests;
  }

  test(build + ' intent only uses an unambiguous allowlisted verb', () => {
    for (const [task, expected] of [['Close the menu', 'dismiss'], ['Menüyü aç', 'open'], ['Gönder', 'submit'],
      ['Seçin', 'select'], ['Do not open', 'other'], ['Open and submit', 'other'], ['full raw URL', 'other']]) {
      assert.equal(t.visualIntent(task), expected);
    }
  });

  test(build + ' excludes private, sensitive, unauthorized, stale and unavailable contexts before inspection', async () => {
    for (const change of [
      ({ agent }) => { agent.visualCaptureUnsupported = true; },
      ({ agent }) => { agent.visualHelpEnabled = false; },
      ({ agent }) => { agent.strictSecretMode = true; },
      () => { authorized = false; },
      () => { prefs.strictSecretMode = true; },
      ({ config }) => { config.helpImproveWebBrain = false; },
      () => { delete prefs.webbrainDeviceGuid; },
      () => { prefs.helpImproveWebBrain = 'true'; },
      () => { prefs.helpImproveWebBrain = false; },
      () => { incognito = true; },
      () => { incognito = undefined; },
      ({ options }) => { options.privateFinalResult = true; },
      ({ options }) => { options.taskMemory = {}; },
      ({ options }) => { options.cloudRun = true; },
      ({ agent }) => { agent._effectiveRunMode = () => 'ask'; },
      ({ agent }) => { agent.conversationIds.clear(); },
    ]) {
      const f = fixture();
      const options = {};
      change({ ...f, options });
      t.beginVisualRun(f.agent, 1, options, 'Open the menu');
      const off = f.agent.visualHelpEnabled === false;
      f.agent.visualHelpEnabled = true; // enabling mid-run does not qualify it
      assert.equal(await t.inspectVisualFrame(f.agent, 1, probe), null, String(change));
      if (off) assert.equal(reads, 0);
    }
    const { agent } = fixture();
    liveUrl = 'about:blank';
    await t.beginVisualRun(agent, 1, {}, 'Open the menu');
    for (const url of ['about:blank', 'https://localhost/', 'http://public.site/', 'https://a.site/login', 'https://bank.test/',
      'https://mail.test/', 'https://a.site/?token=private', 'https://a.site/%70ayment']) {
      assert.equal(await t.inspectVisualFrame(agent, 1, { ...probe, url }), null);
    }
    assert.equal(reads, 0);
    liveUrl = probe.url;
    inspect = () => { throw new Error('renderer missing'); };
    assert.equal(await t.inspectVisualFrame(agent, 1, probe), null);
  });

  test(build + ' a pending account check never blocks a tool or grants early capture', async () => {
    const { agent } = fixture();
    let resolve, count = 0;
    globalThis.fetch = () => new Promise(done => { resolve = done; count++; });
    const warming = t.beginVisualRun(agent, 1, {}, 'Open a menu');
    await tick();
    let scans = 0;
    inspect = () => { scans++; return viewport(); };
    const attempts = Promise.all([t.getVisualContext(agent, 1), t.inspectVisualFrame(agent, 1, probe)]);
    const result = await Promise.race([attempts, tick().then(() => 'blocked')]);
    resolve(Response.json({ eligible: true }));
    await warming;
    assert.deepEqual(result, [null, null]);
    assert.equal(scans, 0);
    assert.ok(await t.inspectVisualFrame(agent, 1, probe));
    assert.equal(count, 1);
  });

  test(build + ' local login presence never authorizes by itself and a changed login invalidates queued pixels', async () => {
    const { agent } = fixture();
    const epoch = () => delivery.consentVersion();
    for (login of [null, { httpOnly: false, hostOnly: true, path: '/' }, { httpOnly: true, hostOnly: false, path: '/' }]) {
      assert.equal(await delivery.authorizeRun(false, epoch()), null);
    }
    assert.equal(checks.length, 0);
    login = cookie;
    const ok = globalThis.fetch;
    let attempts = 0;
    globalThis.fetch = async () => { attempts++; return new Response(null, { status: 401 }); };
    assert.equal(await delivery.authorizeRun(false, epoch()), null);
    assert.equal(await delivery.authorizeRun(false, epoch()), null);
    assert.equal(attempts, 1);
    const change = cookie => { for (const listener of loginListeners) listener({ cookie }); };
    change({ name: 'other' });
    assert.equal(await delivery.authorizeRun(false, epoch()), null);
    assert.equal(attempts, 1);
    change(cookie);
    globalThis.fetch = ok;
    await t.beginVisualRun(agent, 1, {}, 'Open a menu');
    assert.ok(await t.getVisualContext(agent, 1));
    const encoding = Promise.withResolvers();
    delivery.queueVisualAction({ deviceGuid: guid, sessionId: session, managed: false, epoch: epoch(),
      encode: () => encoding.promise });
    await tick();
    change(cookie);
    encoding.resolve({ schema_version: 1 });
    await tick();
    assert.equal(requests.length, 0);
    assert.equal(await t.getVisualContext(agent, 1), null);
    fixture(true);
    login = null;
    assert.equal(await delivery.authorizeRun(true, epoch()), guid);
  });

  test(build + ' an upload rejected by the server stops the queue and respects a new login', async () => {
    fixture();
    const epoch = delivery.consentVersion();
    assert.equal(await delivery.authorizeRun(false, epoch), guid);
    const ok = globalThis.fetch;
    let posts = 0;
    globalThis.fetch = async () => { posts++; return new Response(null, { status: 401 }); };
    for (let i = 0; i < 3; i++) delivery.queueVisualAction({ managed: false, epoch, deviceGuid: guid,
      sessionId: session, encode: async () => ({ schema_version: 1 }) });
    await tick();
    assert.equal(posts, 1);
    assert.equal(await delivery.authorizeRun(false, delivery.consentVersion()), null);
    assert.equal(posts, 1);
    globalThis.fetch = ok;
    for (const listener of loginListeners) listener({ cookie });
    assert.equal(await delivery.authorizeRun(false, delivery.consentVersion()), guid);
  });

  test(build + ' switching accounts during a withdrawal never uses the next login', async () => {
    for (const switchAccounts of [false, true]) {
      await sample();
      assert.equal(requests.length, 1);
      const originalGet = api.storage.local.get;
      const read = Promise.withResolvers();
      try {
        api.storage.local.get = () => read.promise;
        prefs.helpImproveWebBrain = false;
        for (const listener of listeners) listener({ helpImproveWebBrain: { oldValue: true, newValue: false } }, 'local');
        if (switchAccounts) for (const listener of loginListeners) listener({ cookie });
        read.resolve(prefs);
        await tick();
        const withdrawals = requests.filter(r => !r.body.visual_consent);
        assert.equal(withdrawals.length, switchAccounts ? 0 : 1);
      } finally { api.storage.local.get = originalGet; }
    }
  });

  test(build + ' masked canvases can be reused only for the original mask geometry', () => {
    const scan = viewport(), raw = new Canvas(), safe = t.mask(raw, scan);
    assert.notEqual(raw, safe);
    assert.equal(safe.covered, true);
    assert.equal(t.mask(safe, scan), safe);
    assert.notEqual(t.mask(safe, viewport()), safe);
  });

  test(build + ' dense pages retain the actual target and check ambiguity before reducing candidates', async () => {
    const dense = (ctx, duplicate) => {
      const others = Array.from({ length: 140 }, (_, i) => ({
        ...target, x: 260 + i * 4, y: 125, w: 4, name: 'link-' + i,
      }));
      if (duplicate) others.at(-1).name = target.name;
      ctx.first.scan.controls = [...others, target];
      ctx.last = structuredClone(ctx.first.scan);
    };
    const [request] = await sample({ alter: ctx => dense(ctx, false) });
    const { candidates, executed } = request.body.action;
    assert.equal(candidates.length, 100);
    assert.equal(candidates.find(c => c.id === executed.target_id).x, target.x / probe.cssWidth);
    assert.doesNotMatch(JSON.stringify(candidates), /NAME_MUST|link-/);
    assert.equal((await sample({ alter: ctx => dense(ctx, true) })).length, 0);
  });

  test(build + ' raw dispatch alone is unknown, only matching navigation confirms a successful click', async () => {
    const [r] = await sample();
    assert.equal(requests.length, 1);
    assert.equal(r.options.headers['X-WebBrain-Visual-Training'], '1');
    assert.equal(r.options.headers['X-WebBrain-Help-Improve'], '1');
    assert.equal(r.options.headers.Authorization, undefined);
    assert.equal(r.options.credentials, 'include');
    assert.equal(r.url, 'https://webbrain.cloud/api/improvement/visual-actions');
    assert.equal(r.options.redirect, 'error');
    const a = r.body.action;
    assert.equal(a.outcome, 'unknown');
    assert.equal(a.evidence, 'none');
    assert.deepEqual(a.proposed, { tool: 'click_at', target_id: 'c1' });
    assert.deepEqual(a.executed, { tool: 'click', target_id: 'c1' });
    assert.deepEqual(a.candidates, [{ id: 'c1', x: 0.025, y: 0.05, width: 0.1, height: 0.1, role: 'link' }]);
    assert.match(a.run_id, /^[a-f0-9]{32}$/);
    assert.match(a.action_id, /^[a-f0-9]{32}$/);
    assert.doesNotMatch(r.options.body, /NAME_MUST_STAY_LOCAL|RAW_IMAGE|Visit the page|\.example\.test/);
    assert.equal((await sample({ alter: c => { c.navigation = 'other'; } }))[0].body.action.outcome, 'unknown');
    const [confirmed] = await sample({ mode: 'compass', alter: c => { c.navigation = 'op'; } });
    assert.equal(confirmed.body.action.outcome, 'success');
    assert.equal(confirmed.body.action.evidence, 'navigation');
    assert.equal((await sample({ alter: c => { c.verified = { formValidationFailed: true }; } }))[0].body.action.evidence, 'rejected');
    assert.equal((await sample({ alter: c => { c.result.success = false; } }))[0].body.action.outcome, 'failure');
  });

  test(build + ' no upload on ambiguous, stale, skipped or mismatched clicks, changed scans or WebP fallback', async () => {
    for (const alter of [
      c => { c.redaction = 'scan_unavailable'; }, c => { c.afterError = 'pixelate_failed'; },
      c => { c.last.left++; }, c => { c.last.masks.push({}); }, c => { c.calls.push(c.calls[0]); },
      c => { c.calls[0]._vision.needsStabilityCheck = true; }, c => { c.calls[0]._vision.imageId = 'z2'; },
      c => { c.calls[0]._vision.clickCount = 2; }, c => { c.calls[0]._vision.tool = 'type_text'; },
      c => { c.feedback.lastUserAt++; }, c => { c.result.control.name = 'different'; },
      c => { c.result.dispatched = false; }, c => { c.result.x++; }, c => { c.result.image = 'f4'; },
      c => { c.first.scan.controls.push(target); c.last.controls.push(target); },
      c => { c.first.scan.masks[0].h = c.last.masks[0].h = -1; }, () => { format = 'image/png'; },
      () => { prefs.webbrainDeviceGuid = null; }, () => { prefs.helpImproveWebBrain = false; },
    ]) assert.equal((await sample({ alter })).length, 0, String(alter));
    assert.equal((await sample({ mode: 'typesafe' })).length, 1);
  });

  test(build + ' managed sessions require both consent and a server-issued run ID, private runs get no pilot header', async () => {
    const [r] = await sample({ managed: true });
    assert.equal(r.url, 'https://webbrain.cloud/v1/improvement/visual-actions');
    assert.equal(r.options.headers.Authorization, 'Bearer fixture-key');
    assert.equal(r.options.credentials, 'omit');
    assert.equal(r.body.action.run_id, managedId);
    for (const options of [{}, { cloudRun: true }, { cloudRun: true, visualTrainingRunId: 'bad' },
      { cloudRun: true, visualTrainingRunId: managedId, taskMemory: {} },
      { cloudRun: true, visualTrainingRunId: managedId, privateFinalResult: true }]) {
      const f = fixture(true);
      t.beginVisualRun(f.agent, 1, options, 'Open a menu');
      assert.equal(await t.inspectVisualFrame(f.agent, 1, probe), null);
      assert.deepEqual(t.managedVisualRunId(f.agent, 1, f.provider), {});
    }
    const f = fixture(true);
    t.beginVisualRun(f.agent, 1, { cloudRun: true, visualTrainingRunId: managedId }, 'Open a menu');
    const context = t.managedVisualRunId(f.agent, 1, f.provider);
    assert.equal(new OpenAICompatibleProvider(f.config)._headers(context)['X-WebBrain-Visual-Run-Id'], managedId);
    assert.equal(new OpenAICompatibleProvider(fixture(false).config)._headers(context)['X-WebBrain-Visual-Run-Id'], undefined);
  });

  test(build + ' managed terminal events preserve the default-on visual header only on their own batch', async () => {
    for (const [managed, help, expected] of [
      [true, undefined, managedId], [true, true, managedId], [true, false, undefined],
      [true, null, undefined], [true, 'true', undefined], [false, true, undefined],
    ]) {
      const { config } = fixture(true);
      const provider = new OpenAICompatibleProvider(config);
      await outbox.enqueueCloudRuntimeEvent(session, { event_id: 'eligible', event: {} }, { visualTrainingRunId: managedId });
      await outbox.enqueueCloudRuntimeEvent(session, { event_id: 'private', event: {} });
      // Recheck live storage at flush time, even when the provider is still enabled.
      prefs.webbrainCloudManaged = managed;
      if (help === undefined) delete prefs.helpImproveWebBrain;
      else prefs.helpImproveWebBrain = help;
      assert.equal(await outbox.flushCloudRuntimeOutbox(provider), 2);
      const batches = requests.map(({ body, options }) =>
        [body.events.map(e => e.event_id), options.headers['X-WebBrain-Visual-Run-Id']]);
      assert.deepEqual(batches, [[['eligible'], expected], [['private'], undefined]], JSON.stringify({ managed, help }));
    }
  });

  test(build + ' cloud_run forwards an eligible ACT token internally without publishing the token', async () => {
    for (const [mode, providerId] of [['act'], ['ask'], ['act', 'openrouter'], ['ask', 'openai']]) {
      const seen = [];
      const agent = { providerManager: { getProvider: () => ({ model: 'fixture' }) }, isRunning: () => false, async processMessage(_tab, _task, _update, _mode, _attachments, options) {
        seen.push(options.visualTrainingRunId); options.onRunFinished('done'); return 'done';
      } };
      const chromeApi = { tabs: { get: async () => ({ id: 1, url: probe.url }), update: async () => {} },
        storage: { session: { get: async () => ({}), set: async () => {} } } };
      const controller = createCloudRunController({ chromeApi, agent, makeRunId: () => 'run_1', ensureOffscreen: async () => {} });
      const run = await controller.startRun({ tabId: 1, task: 'Open a menu', mode, visualTrainingRunId: managedId,
        ...(providerId && { providerId, expectedModel: 'fixture' }) });
      await tick();
      assert.deepEqual(seen, [mode === 'act' ? managedId : undefined]);
      assert.ok(!JSON.stringify(await controller.status({ runId: run.runId })).includes(managedId));
    }
  });

  test(build + ' upgrades preserve enabled, disabled and unset Help Improve without any storage writes', async t => {
    const set = t.mock.method(api.storage.local, 'set');
    for (const help of [true, false, undefined]) {
      const { agent, config } = fixture();
      prefs.visualTrainingEnabled = false; // stale pilot configuration cannot override the user setting
      if (help === undefined) delete prefs.helpImproveWebBrain;
      else prefs.helpImproveWebBrain = help;
      const original = { ...prefs };
      delivery.applyVisualPreferences(agent, {
        visualTrainingEnabled: prefs.visualTrainingEnabled,
        helpImproveWebBrain: prefs.helpImproveWebBrain,
        webbrainCloudManaged: prefs.webbrainCloudManaged,
      });
      assert.equal(agent.visualHelpEnabled, help !== false);
      assert.equal(Boolean(await delivery.authorizeRun(false, delivery.consentVersion())), help !== false);
      assert.deepEqual(prefs, original);
    }
    assert.equal(set.mock.callCount(), 0);
  });

  test(build + ' authorized local and managed runs are independent of provider and Vision setting', async () => {
    for (const id of ['openai', 'openrouter', 'webbrain_companion']) {
      for (const managed of [false, true]) {
        const { agent, config, provider } = fixture(managed);
        Object.assign(config, { providerName: id, _providerId: id, apiKey: 'never-forward',
          baseUrl: 'https://model.example.test/v1', deviceGuid: undefined, helpImproveWebBrain: undefined });
        agent._visionRunSnapshots.get(1).setting = 'off';
        const opts = managed ? { cloudRun: true, visualTrainingRunId: managedId } : {};
        await t.beginVisualRun(agent, 1, opts, 'Open a menu');
        const context = await t.getVisualContext(agent, 1);
        assert.ok(context);
        assert.deepEqual(t.managedVisualRunId(agent, 1, provider), {});
        const action = { step_id: 1, candidates: [], proposed: {}, executed: {}, outcome: 'unknown', evidence: 'none' };
        t.queueMaskedPair(context, action, new Canvas(), viewport(), new Canvas(), viewport());
        await tick();
        assert.equal(checks.length, managed ? 0 : 1);
        assert.equal(requests.length, 1);
        const r = requests[0];
        assert.equal(r.url, 'https://webbrain.cloud/' + (managed ? 'v1' : 'api') + '/improvement/visual-actions');
        assert.equal(r.options.headers.Authorization, managed ? 'Bearer fixture-key' : undefined);
        assert.doesNotMatch(JSON.stringify([checks, requests]), /never-forward|model\.example|NAME_MUST/);
      }
    }
    const { agent } = fixture(true);
    prefs.providers.webbrain_cloud.baseUrl = 'https://not-webbrain.example/v1';
    t.beginVisualRun(agent, 1, { cloudRun: true, visualTrainingRunId: managedId }, 'Click a button');
    assert.equal(await t.getVisualContext(agent, 1), null);
    assert.equal(requests.length, 0);
  });

  test(build + ' bounded queue drops overflow and rechecks live consent after encoding', async () => {
    const { config } = fixture();
    let release;
    const wait = new Promise(resolve => { release = resolve; });
    let encodes = 0;
    const offer = () => delivery.queueVisualAction({ deviceGuid: guid, managed: false, epoch: delivery.consentVersion(), sessionId: session,
      encode: async () => { encodes++; await wait; return { schema_version: 1 }; } });
    for (let i = 0; i < 20; i++) offer();
    await tick();
    assert.equal(encodes, 1);
    release();
    await tick();
    assert.equal(encodes, 3);
    assert.equal(requests.length, 3);
    requests = [];
    offer();
    queueMicrotask(() => { prefs.helpImproveWebBrain = false; });
    await tick();
    assert.equal(requests.length, 0);
    prefs.helpImproveWebBrain = true;
    let aborted = false;
    globalThis.fetch = async (_, options) => {
      if (!JSON.parse(options.body).visual_consent) return { ok: true };
      return new Promise(resolve => options.signal.addEventListener('abort', () => { aborted = true; resolve(); }));
    };
    offer();
    await tick();
    for (const listener of listeners) listener({ helpImproveWebBrain: { oldValue: true, newValue: false } }, 'local');
    await tick();
    assert.ok(aborted);
  });
}
