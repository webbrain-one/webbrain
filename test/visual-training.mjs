import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const tick = () => new Promise(resolve => setImmediate(resolve));
const guid = '12345678-1234-4123-9123-123456789012';
const session = 'conv_42_12345_abcdefghijkl';
const managedId = 'e'.repeat(32);
const webp = Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=', 'base64');
const listeners = new Set();
let prefs, incognito, reads, inspect, requests, format, liveUrl;
const api = {
  get cookies() { throw new Error('Local capture never needs cookies'); },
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
  controls: [{ ...target }], states: [null], paint: 3, live: false });
class Canvas {
  constructor(width = 500, height = 250) { this.width = width; this.height = height; }
  // A stored frame must be the canvas that was captured. No fill may ever run
  // on it, which is what "unmasked" means in this pipeline.
  getContext() { return { drawImage() {}, fillRect: () => { this.painted = true; } }; }
  async convertToBlob({ type }) {
    assert.equal(type, 'image/webp');
    assert.equal(this.painted, undefined, 'A stored frame must keep the pixels it captured');
    return new Blob([webp], { type: format });
  }
}
globalThis.OffscreenCanvas = Canvas;

function fixture(managed = false) {
  liveUrl = probe.url;
  prefs = { webbrainDeviceGuid: guid, helpImproveWebBrain: true, webbrainCloudManaged: managed,
    providers: managed ? { webbrain_cloud: { apiKey: 'fixture-key', baseUrl: 'https://webbrain.cloud/v1' } } : {} };
  reads = 0;
  inspect = viewport;
  requests = [];
  incognito = false;
  format = 'image/webp';
  globalThis.fetch = async (url, options) => {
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

  async function until(condition) {
    const deadline = Date.now() + 2000;
    while (!condition() && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 2));
    assert.ok(condition(), 'Delivery did not complete');
  }

  async function sample({ managed = false, alter, task = 'Visit the page', mode = 'main', expectUpload = true } = {}) {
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
    if (!expectUpload) await new Promise(resolve => setTimeout(resolve, 20));
    else await until(() => requests.length);
    return requests;
  }

  test(build + ' a retry after patch updates uses the full current scan only with complete image history', async () => {
    const { agent, feedback } = fixture();
    t.beginVisualRun(agent, 1, {}, 'Open a link');
    const first = await t.inspectVisualFrame(agent, 1, probe);
    const initial = { canvas: new Canvas(), id: 'f1', dataUrl: 'original', kind: 'keyframe', epoch: 4 };
    t.registerVisualFrame(initial.canvas, first, first, null);
    const state = { keyframe: initial, epoch: 4, latestDecisionFrame: initial, latestViewportDecisionFrame: initial };
    agent._visionSessions.set(1, state);
    const message = (kind, id, url) => ({
      webbrainVisionFrame: { kind, ids: [id], epoch: 4 },
      content: [{ type: 'image_url', image_url: { url } }],
    });
    const history = [message('key', 'f1', 'original')];
    const invalid = [{ _vision: { tool: 'click_at', error: { noDispatch: true } } }];
    t.bindVisualClick(agent, 1, t.modelVisualFrame(agent, 1, history), invalid, 1);
    t.finishVisualClick(agent, 1, invalid, initial.canvas);
    for (const id of ['p2', 'p3']) {
      const previous = state.latestViewportDecisionFrame;
      const frame = { kind: 'patch_composite', canvas: new Canvas(), epoch: 4 };
      const next = { ...first, scan: { ...first.scan, controls: [{ ...target, x: 300 }] } };
      t.registerVisualFrame(frame.canvas, next, next, null);
      state.latestDecisionFrame = state.latestViewportDecisionFrame = frame;
      state.patchChainLength = history.length;
      t.registerVisualPatch(state, previous, [{ id, dataUrl: 'pixels-' + id }]);
      history.push(message('patch', id, 'pixels-' + id));
    }
    for (const incomplete of [history.slice(1), history.slice(0, -1), [history[0], history[2]],
      [history[0], history[2], history[1]], [history[0], message('patch', 'p2', 'other'), history[2]]]) {
      assert.equal(t.modelVisualFrame(agent, 1, incomplete), null);
    }
    const stale = structuredClone(history);
    stale[2].webbrainVisionFrame.epoch = 3;
    assert.equal(t.modelVisualFrame(agent, 1, stale), null);
    const source = t.modelVisualFrame(agent, 1, history);
    assert.equal(source.frame, state.latestViewportDecisionFrame);
    const calls = [{ _vision: { tool: 'click_at', internalName: 'click', clickCount: 1, button: 'left',
      cssPoint: { x: 340, y: 40 }, imageId: 'f1', keyframeId: 'f1' } }];
    t.bindVisualClick(agent, 1, source, calls, 2);
    feedback.lastVisionClick = { operationId: 'retry', userAt: 0 };
    t.noteVisualDispatch(calls, { method: 'cdp-vision-pointer', x: 340, y: 40, success: true,
      dispatched: true, control: { role: target.role, name: target.name }, image: 'f1' });
    const after = await t.inspectVisualFrame(agent, 1, probe);
    after.scan.url += '/next';
    feedback.agentDocument = { operationId: 'retry', url: after.scan.url };
    const canvas = new Canvas();
    t.registerVisualFrame(canvas, after, after, null);
    t.finishVisualClick(agent, 1, calls, canvas);
    await until(() => requests.length === 1);
    const action = requests[0].body.action;
    assert.equal(action.candidates[0].x, 0.3);
    assert.equal(action.evidence, 'navigation');
    assert.doesNotMatch(JSON.stringify(action), /pixels-|original|NAME_MUST/);
  });

  test(build + ' intent only uses an unambiguous allowlisted verb', () => {
    for (const [task, expected] of [['Close the menu', 'dismiss'], ['Menüyü aç', 'open'], ['Gönder', 'submit'],
      ['Seçin', 'select'], ['Do not open', 'other'], ['Open and submit', 'other'], ['full raw URL', 'other']]) {
      assert.equal(t.visualIntent(task), expected);
    }
  });

  test(build + ' permits public signing documentation and blocks sign-in prompts and URLs', async () => {
    for (const [label, eligible] of [
      ['Root Key Signing Key (DNSSEC)', true], ['code-signing', true], ['signing-keys', true],
      ['Blog Index', true], ['blog-index', true], ['Logging', true], ['Logging tools', true],
      ['Footpath', true], ['Footpaths', true], ['Secretary', true], ['Secretary of State', true],
      ['Logging in', false], ['Log me in', false], ['LogInGoogle', false], ['Logging you in', false],
      ['OTP', false], ['GetOtpCode', false], ['footpath OTP', false], ['Secret', false],
      ['Sign In', false], ['sign-in', false], ['sign_in', false], ['SignInGoogle', false],
      ['Signing in', false], ['signing-in', false], ['Signing Key - Sign in', false],
      ['Signing you in', false], ['Signing me back in', false], ['Signing the user in', false],
      ['login', false], ['LogInForm', false], ['log-in', false], ['log_in', false],
    ]) {
      assert.equal(t.publicPage('https://catalog.example.test/' + encodeURIComponent(label)), eligible, label);
      const { agent } = fixture();
      t.beginVisualRun(agent, 1, {}, 'Open ' + label);
      assert.equal(!!await t.getVisualContext(agent, 1), eligible, label);
    }
  });

  test(build + ' excludes private, sensitive, unauthorized, stale and unavailable contexts before inspection', async () => {
    for (const change of [
      ({ agent }) => { agent.visualCaptureUnsupported = true; },
      ({ agent }) => { agent.visualHelpEnabled = false; },
      ({ agent }) => { agent.strictSecretMode = true; },
      () => { prefs.strictSecretMode = true; },
      ({ config }) => { config.helpImproveWebBrain = false; },
      ({ config }) => { delete config.helpImproveWebBrain; },
      ({ config }) => { config.helpImproveWebBrain = 'true'; },
      () => { delete prefs.webbrainDeviceGuid; },
      () => { delete prefs.helpImproveWebBrain; },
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

  if (build === 'firefox') test('native Firefox consent gates capture and delivery, and revocation still permits withdrawal', async () => {
    fixture();
    const { requestVisualDataConsent } = await import('../src/firefox/src/trace/research-consent.js');
    const manifest = JSON.parse(await fs.readFile('src/firefox/manifest.json', 'utf8'));
    const gate = await import('../src/firefox/src/agent/visual-training-delivery.js?native');
    let allowed = false, onRemoved, prompted = 0;
    const expected = { data_collection: ['websiteContent', 'technicalAndInteraction'] };
    api.runtime = { getManifest: () => manifest };
    api.permissions = {
      onRemoved: { addListener: listener => { onRemoved = listener; } },
      contains: async data => { assert.deepEqual(data, expected); return allowed; },
      request: async data => { assert.deepEqual(data, expected); prompted++; return allowed; },
    };
    try {
      const epoch = gate.consentVersion();
      assert.equal(await gate.authorizeRun(false, epoch), null);
      assert.equal(prompted, 0);
      assert.equal(await requestVisualDataConsent(), false);
      allowed = true;
      assert.equal(await requestVisualDataConsent(), true);
      assert.equal(await gate.authorizeRun(false, epoch), guid);
      const send = encode => gate.queueVisualAction({ managed: false, deviceGuid: guid, epoch, sessionId: session, encode });
      send(async () => ({ step_id: 1 }));
      await until(() => requests.length === 1);
      send(async () => { allowed = false; return { step_id: 2 }; });
      await tick();
      assert.equal(requests.length, 1);
      onRemoved({ data_collection: ['websiteContent'] });
      await until(() => requests.length === 2);
      assert.deepEqual(requests[1].body, { session_id: session, visual_consent: false });
      assert.equal(await gate.authorizeRun(false, gate.consentVersion()), null);
      assert.equal(prefs.helpImproveWebBrain, true);
      assert.equal(prompted, 2);
    } finally {
      delete api.permissions;
      delete api.runtime;
    }
  });

  test(build + ' an ordinary local profile can sample its first action without contacting a server', async () => {
    const { agent } = fixture();
    liveUrl = 'about:blank';
    t.beginVisualRun(agent, 1, {}, 'Choose a filter');
    assert.equal(await t.getVisualContext(agent, 1), null);
    liveUrl = probe.url;
    let network = 0;
    globalThis.fetch = async () => { network++; throw new Error('Unexpected preflight'); };
    assert.ok(await t.inspectVisualFrame(agent, 1, probe));
    assert.equal(network, 0);
    assert.equal(reads, 1);
  });

  test(build + ' local withdrawal uses the same scoped identifier without cookies, raw GUID or provider secrets', async () => {
    const [upload] = await sample();
    const identity = upload.options.headers['X-WebBrain-Visual-Profile'];
    assert.equal(identity, createHash('sha256').update('webbrain-extension-visual-v1\0' + guid).digest('hex'));
    prefs.helpImproveWebBrain = false;
    for (const listener of listeners) listener({ helpImproveWebBrain: { oldValue: true, newValue: false } }, 'local');
    await until(() => requests.length >= 2);
    const withdrawal = requests.at(-1);
    assert.deepEqual(withdrawal.body, { session_id: session, visual_consent: false });
    for (const request of [upload, withdrawal]) {
      assert.equal(request.options.headers['X-WebBrain-Visual-Profile'], identity);
      assert.equal(request.options.credentials, 'omit');
      assert.equal(request.options.method, 'POST');
      assert.equal(request.options.headers.Authorization, undefined);
      assert.equal(request.options.headers['X-WebBrain-Device-Id'], undefined);
      assert.ok(!JSON.stringify(request).includes(guid));
    }
    assert.equal(withdrawal.options.headers['X-WebBrain-Help-Improve'], '0');
    assert.equal(withdrawal.options.headers['X-WebBrain-Visual-Training'], '0');
    assert.equal(await delivery.authorizeRun(false, delivery.consentVersion()), null);
  });

  test(build + ' the inspected frame is stored unchanged and only its container is normalized', async () => {
    const { agent } = fixture();
    t.beginVisualRun(agent, 1, {}, 'Open a link');
    const first = await t.inspectVisualFrame(agent, 1, probe);
    const frame = { canvas: new Canvas(), kind: 'keyframe', dataUrl: 'RAW_IMAGE', id: 'f9', epoch: 1 };
    agent._visionSessions.set(1, { keyframe: frame, epoch: 1, latestDecisionFrame: frame,
      latestViewportDecisionFrame: frame });
    t.registerVisualFrame(frame.canvas, first, first, null);
    // The stored frame is the exact canvas object the model was shown.
    assert.equal(t.currentVisualFrame(agent, 1).canvas, frame.canvas);
    assert.equal(frame.canvas.painted, undefined);
    const action = { step_id: 1, candidates: [{ id: 'c1', role: 'link', x: 0.025, y: 0.05, width: 0.1, height: 0.1 }],
      proposed: { tool: 'click_at', target_id: 'c1' }, executed: { tool: 'click', target_id: 'c1' },
      outcome: 'unknown', evidence: 'none' };
    t.queueVisualPair(await t.getVisualContext(agent, 1), action, frame.canvas, frame.canvas);
    await until(() => requests.length);
    const sent = requests[0].body.action;
    for (const side of ['before', 'after']) {
      assert.equal(sent[side].masked, false, side);
      assert.deepEqual([sent[side].width, sent[side].height], [500, 250], side);
      const raw = Buffer.from(sent[side].webp, 'base64').toString('latin1');
      // One still-image chunk, no alpha, no animation and no metadata.
      assert.equal(raw.slice(0, 4), 'RIFF');
      assert.equal(raw.slice(8, 12), 'WEBP');
      assert.ok(['VP8 ', 'VP8L'].includes(raw.slice(12, 16)), raw.slice(12, 16));
      assert.ok(!/VP8X|ALPH|ANIM|ANMF|ICCP|EXIF|XMP/.test(raw));
    }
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
    assert.equal((await sample({ alter: ctx => dense(ctx, true), expectUpload: false })).length, 0);
  });

  test(build + ' raw dispatch alone is unknown, only matching navigation confirms a successful click', async () => {
    const [r] = await sample();
    assert.equal(requests.length, 1);
    assert.equal(r.options.headers['X-WebBrain-Visual-Training'], '1');
    assert.equal(r.options.headers['X-WebBrain-Help-Improve'], '1');
    assert.equal(r.options.headers.Authorization, undefined);
    assert.equal(r.options.credentials, 'omit');
    assert.equal(r.url, 'https://webbrain.cloud/api/improvement/extension-visual-actions');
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

  test(build + ' vision clicks require a transition on the same invoker and popover in the intended direction', async () => {
    const binding = { control: 'LOCAL_BUTTON', target: 'LOCAL_PANEL', action: 'toggle', active: false };
    for (const [before, after, expected] of [
      [{}, { active: true }, 'success'],
      [{ action: 'hide', active: true }, { active: false }, 'success'],
      [{ action: 'show' }, { active: true }, 'success'],
      [{ action: 'show', active: true }, { active: false }, 'unknown'],
      [{}, { active: true, control: 'replacement' }, 'unknown'],
      [{}, { active: true, target: 'other' }, 'unknown'],
      [{}, { active: true, action: 'show' }, 'unknown'],
      [{}, {}, 'unknown'],
    ]) {
      const [upload] = await sample({ alter: c => {
        const control = { ...target, role: 'button', state: { ...binding, ...before } };
        c.first.scan.controls = c.last.controls = [control];
        c.result.control.role = control.role;
        inspect = () => ({ ...viewport(), controls: [{ ...control, state: { ...control.state, ...after } }] });
      } });
      assert.equal(upload.body.action.outcome, expected);
      assert.equal(upload.body.action.evidence, expected === 'success' ? 'target_state' : 'none');
      assert.doesNotMatch(upload.options.body, /LOCAL_BUTTON|LOCAL_PANEL/);
    }
  });

  test(build + ' no upload on ambiguous, stale, skipped or mismatched clicks, changed scans or WebP fallback', async () => {
    for (const alter of [
      c => { c.redaction = 'scan_unavailable'; }, c => { c.afterError = 'pixelate_failed'; },
      c => { c.last.left++; }, c => { c.last.states.push(null); }, c => { c.calls.push(c.calls[0]); },
      c => { c.last.documentStart++; },
      c => { c.last.paint++; },
      c => { c.last.live = true; },
      c => { c.calls[0]._vision.needsStabilityCheck = true; }, c => { c.calls[0]._vision.imageId = 'z2'; },
      c => { c.calls[0]._vision.clickCount = 2; }, c => { c.calls[0]._vision.tool = 'type_text'; },
      c => { c.feedback.lastUserAt++; }, c => { c.result.control.name = 'different'; },
      c => { c.result.dispatched = false; }, c => { c.result.x++; }, c => { c.result.image = 'f4'; },
      c => { c.first.scan.controls.push(target); c.last.controls.push(target); },
      c => { c.first.scan.controls[0].h = c.last.controls[0].h = -1; },
      c => { c.first.scan.controls[0].x = c.last.controls[0].x = -1; }, () => { format = 'image/png'; },
      () => { prefs.webbrainDeviceGuid = null; }, () => { prefs.helpImproveWebBrain = false; },
    ]) assert.equal((await sample({ alter, expectUpload: false })).length, 0, String(alter));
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

  test(build + ' managed terminal events include the visual header only on the opted-in managed batch', async () => {
    for (const [managed, expected] of [[true, managedId], [false, undefined]]) {
      const { config } = fixture(true);
      const provider = new OpenAICompatibleProvider(config);
      await outbox.enqueueCloudRuntimeEvent(session, { event_id: 'eligible', event: {} }, { visualTrainingRunId: managedId });
      await outbox.enqueueCloudRuntimeEvent(session, { event_id: 'private', event: {} });
      // Recheck live storage at flush time, even when the provider is still enabled.
      prefs.webbrainCloudManaged = managed;
      assert.equal(await outbox.flushCloudRuntimeOutbox(provider), 2);
      const batches = requests.map(({ body, options }) =>
        [body.events.map(e => e.event_id), options.headers['X-WebBrain-Visual-Run-Id']]);
      assert.deepEqual(batches, [[['eligible'], expected], [['private'], undefined]], JSON.stringify({ managed }));
    }
  });

  test(build + ' terminal records require live opt-in at enqueue and delivery even for stale providers', async () => {
    for (const help of [undefined, false, null, 'true', 1]) {
      const { config } = fixture(true);
      const provider = new OpenAICompatibleProvider(config);
      const item = { event_id: 'pending', event: {} };
      assert.equal(await outbox.enqueueCloudRuntimeEvent(session, item, { visualTrainingRunId: managedId }), true);
      assert.equal(await outbox.enqueueCloudRuntimeEvent(session, { ...item, event_id: 'regular' }), true);
      if (help === undefined) delete prefs.helpImproveWebBrain;
      else prefs.helpImproveWebBrain = help;
      assert.equal(await outbox.enqueueCloudRuntimeEvent(session, { ...item, event_id: 'late' }), false);
      assert.equal(await outbox.flushCloudRuntimeOutbox(provider), 0);
      assert.equal(requests.length, 0);
      assert.deepEqual(prefs[outbox.CLOUD_RUNTIME_OUTBOX_STORAGE_KEY], []);
    }
  });

  test(build + ' withdrawal invalidates a pending terminal batch even after opting back in', async () => {
    const { provider } = fixture();
    await outbox.enqueueCloudRuntimeEvent(session, { event_id: 'first', event: {} });
    await outbox.enqueueCloudRuntimeEvent(session + '2', { event_id: 'second', event: {} });
    const sent = [];
    provider.sendRuntimeEvents = async (_id, events) => {
      sent.push(events[0].event_id);
      prefs.helpImproveWebBrain = false;
      await outbox.purgeCloudRuntimeOutbox();
      prefs.helpImproveWebBrain = true;
      return { ok: true };
    };
    assert.equal(await outbox.flushCloudRuntimeOutbox(provider), 1);
    assert.deepEqual(sent, ['first']);
    assert.deepEqual(prefs[outbox.CLOUD_RUNTIME_OUTBOX_STORAGE_KEY], []);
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
    for (const help of [true, false, undefined, null, 'true', 1]) {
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
      assert.equal(agent.visualHelpEnabled, help === true);
      assert.equal(Boolean(await delivery.authorizeRun(false, delivery.consentVersion())), help === true);
      assert.deepEqual(prefs, original);
    }
    assert.equal(set.mock.callCount(), 0);
  });

  test(build + ' eligible local and managed runs are independent of provider and Vision setting', async () => {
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
        t.queueVisualPair(context, action, new Canvas(), new Canvas());
        await until(() => requests.length);
        assert.equal(requests.length, 1);
        const r = requests[0];
        assert.equal(r.url, 'https://webbrain.cloud/' + (managed ? 'v1/improvement/visual-actions' : 'api/improvement/extension-visual-actions'));
        assert.equal(r.options.headers.Authorization, managed ? 'Bearer fixture-key' : undefined);
        assert.doesNotMatch(JSON.stringify(requests), /never-forward|model\.example|NAME_MUST/);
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
    await until(() => requests.length === 3);
    assert.equal(encodes, 3);
    assert.equal(requests.length, 3);
    requests = [];
    offer();
    queueMicrotask(() => { prefs.helpImproveWebBrain = false; });
    await tick();
    assert.equal(requests.length, 0);
    prefs.helpImproveWebBrain = true;
    let aborted = false, started = false, withdrawn = false;
    globalThis.fetch = async (_, options) => {
      if (!JSON.parse(options.body).visual_consent) {
        withdrawn = true;
        return { ok: true };
      }
      started = true;
      return new Promise(resolve => options.signal.addEventListener('abort', () => { aborted = true; resolve(); }));
    };
    offer();
    await until(() => started);
    delete prefs.helpImproveWebBrain;
    for (const listener of listeners) listener({ helpImproveWebBrain: { oldValue: true } }, 'local');
    await until(() => withdrawn);
    assert.ok(aborted);
  });
}
