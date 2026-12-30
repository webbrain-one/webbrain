import assert from 'node:assert/strict';
import test from 'node:test';

const sender = { id: 'extension', url: 'https://example.org/', tab: { id: 7 }, frameId: 0, documentId: 'doc1' };
const state = { type: 'WB_OVERLAY_ACTION_STATE' };
const command = (text, extras = {}) => ({ type: 'WB_OVERLAY_ACTION', requestId: 'cmd', text, ...extras });
const grant = command('/allow-api Update the selected record.');

async function fixture(build, recorder) {
  const { createOverlayActions } = await import(`../src/${build}/src/overlay-actions.js`);
  const tab = { active: true, url: sender.url };
  const states = new Map();
  const agent = {
    conversationId: 'chat1', apiAllowedTabs: new Set(), busy: false,
    async getConversationId() { return this.conversationId; },
    setApiMutationsAllowed(id, allowed) {
      assert.equal(allowed, true);
      this.apiAllowedTabs.add(id);
    },
  };
  let onUpdate;
  const actions = createOverlayActions({
    agent, states, recorder, tabs: {
      get: async () => tab,
      onUpdated: { addListener(listener) { onUpdate = listener; } },
    },
    isOverlaySender: s => s.id === sender.id && s.url === sender.url,
    assertIdle: () => { if (agent.busy) throw Error('busy'); },
  });
  const send = (msg, from = sender) => actions(msg, from);
  async function confirm(msg) {
    const result = await send(msg);
    assert.equal(result.ok, false);
    assert.ok(result.confirmationId, JSON.stringify(result));
    return { ...msg, confirmationId: result.confirmationId };
  }
  return { send, confirm, states, tab, agent, onUpdate };
}

for (const build of ['chrome', 'firefox']) {
  test(build + ' grants API writes once for the requesting conversation and returns the optional prompt', async () => {
    const { send, confirm, agent } = await fixture(build);
    const accepted = await confirm(grant);
    assert.equal((await send(state)).allowApi, false);
    for (const changes of [{ id: 'other' }, { frameId: 1 }, { documentId: 'doc2' },
      { tab: { id: 8 } }, { documentLifecycle: 'prerender' }]) {
      assert.equal((await send(accepted, { ...sender, ...changes })).ok, false);
    }
    for (const changes of [{ text: '/allow-api' }, { requestId: 'other' }, { confirmationId: 'fake' }, { tabId: 8 }]) {
      assert.equal((await send({ ...accepted, ...changes })).ok, false);
    }
    assert.equal(agent.apiAllowedTabs.size, 0);
    const [result, replay] = await Promise.all([send(accepted), send(accepted)]);
    assert.equal(result.allowApi, true);
    assert.equal(result.followup, 'Update the selected record.');
    assert.equal(replay.ok, false);
    assert.equal((await send(state)).allowApi, true);
    assert.equal((await send(state, { ...sender, tab: { id: 8 } })).allowApi, false);
    agent.apiAllowedTabs.clear();
    assert.equal((await send(state)).allowApi, false);
    assert.equal((await send(await confirm(command('/allow-api')))).followup, '');
  });

  test(build + ' rejects stale, busy and background-tab confirmations', async t => {
    const { send, confirm, states, agent, tab, onUpdate } = await fixture(build);
    const oldPage = await confirm(grant);
    onUpdate(7, { status: 'loading' });
    assert.equal((await send(oldPage)).ok, false);
    const oldConversation = await confirm(grant);
    agent.conversationId = 'another-chat';
    assert.equal((await send(oldConversation)).ok, false);
    const oldRun = await confirm(grant);
    states.set(7, { requestId: 'changed' });
    assert.equal((await send(oldRun)).ok, false);
    const pending = await confirm(grant);
    agent.busy = true;
    assert.equal((await send(pending)).ok, false);
    agent.busy = false;
    const inactive = await confirm(grant);
    tab.active = false;
    assert.equal((await send(inactive)).ok, false);
    tab.active = true;
    const expired = await confirm(grant);
    const now = Date.now();
    t.mock.method(Date, 'now', () => now + 61000);
    assert.equal((await send(expired)).ok, false);
    assert.equal(agent.apiAllowedTabs.size, 0);
  });
}

test('Firefox has no recording command', async () => {
  const { send } = await fixture('firefox');
  assert.equal((await send(command('/record'))).confirmationId, undefined);
  assert.equal((await send(command('/record --stop'))).ok, false);
});

test('Chrome validates recording flags, keeps stop scoped to the current session and surfaces Chrome denial', async () => {
  const calls = [];
  const recording = { tabId: 8, active: true, recordingId: 'other' };
  const { send, confirm, agent } = await fixture('chrome', {
    startTab: async (...args) => { calls.push(args); return { ok: false, error: 'tabCapture failed: denied' }; },
    state: async () => recording,
    stop: async params => { calls.push(params); return { ok: true, skipped: true }; },
  });
  for (const args of ['--stop --transcribe', '--hide-recording-indicator', '--full-screen --stop', '--transcribe --transcribe', 'text']) {
    assert.equal((await send(command('/record ' + args))).confirmationId, undefined);
  }
  const accepted = await confirm(command('/record', { options: { transcribeAfter: true } }));
  assert.equal((await send({ ...accepted, text: '/record --transcribe' })).ok, false);
  assert.equal(calls.length, 0);
  assert.match((await send(accepted)).error, /Chrome/);
  assert.equal(calls[0][0], 7);
  assert.equal(calls[0][1].transcribeAfter, false);
  assert.equal((await send(state)).recording, false);
  const stop = command('/record --stop', { expectedRecordingId: 'forged' });
  assert.equal((await send(stop)).ok, false);
  assert.equal(calls.length, 1);
  agent.busy = true;
  recording.tabId = 7;
  recording.recordingId = 'mine';
  assert.equal((await send(stop)).ok, false);
  assert.deepEqual(calls[1], { expectedRecordingId: 'mine' });
});

test('Chrome recorder saves and transcribes without switching tabs or sending private results to the overlay', async t => {
  const events = [], starts = [], downloads = [], switches = [], capture = [], uploads = [];
  const transcribed = Promise.withResolvers();
  const data = 'data:video/webm;base64,QUJD';
  let active = false, sizeBytes = 3;
  const nativeFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === data) return nativeFetch(data);
    uploads.push({ url, body: await options.body.get('file').text() });
    return Response.json({ text: 'PRIVATE transcript' });
  });
  globalThis.chrome = {
    storage: { session: { get: async () => ({}), set: async () => {} } },
    offscreen: { hasDocument: async () => true },
    tabs: {
      get: async () => ({ active }), update: async id => switches.push(id),
      sendMessage: async (tabId, msg, options) => {
        events.push({ tabId, msg, options });
        if (msg.event === 'transcribed') transcribed.resolve();
      },
    },
    tabCapture: { getMediaStreamId: ({ targetTabId }, done) => { capture.push(targetTabId); done('stream'); } },
    runtime: { sendMessage: async msg => {
      if (msg.type === 'recorder-start') { starts.push(msg); return { ok: true, hasAudio: true, hasMic: true }; }
      if (msg.type === 'recorder-state') return { recording: true };
      if (msg.type === 'recorder-stop') return { ok: true, sizeBytes, dataUrlLength: data.length, mimeType: 'video/webm' };
      if (msg.type === 'recorder-get-data-chunk') return { ok: true, data };
    } },
    downloads: {
      download: async options => downloads.push(options),
      search: async () => [{ state: 'complete', filename: 'PRIVATE path' }],
    },
  };
  t.after(() => { delete globalThis.chrome; });
  const host = await import('../src/chrome/src/recorder/host.js');
  host.setProviderManager({ providers: new Map([['lmstudio', { baseUrl: 'https://example.org/v1' }]]) });
  const { send, confirm } = await fixture('chrome', {
    state: host.getRecordingStateFresh, startTab: host.startTabRecording,
    startDisplay: host.startDisplayRecording, stop: host.stopTabRecording,
  });
  const record = command('/record');
  assert.equal((await send(await confirm(record))).ok, false);
  assert.equal(starts.length, 0);
  active = true;
  assert.equal((await send(await confirm(record))).recording, true);
  assert.deepEqual(capture, [7]);
  assert.equal(starts[0].options.source, 'tab');
  assert.equal(starts[0].streamId, 'stream');
  assert.equal((await send(command('/record --stop'))).recording, false);
  assert.equal(uploads.length, 0);
  const full = command('/record --full-screen --hide-recording-indicator --transcribe');
  const offer = await send(full);
  assert.match(offer.confirm, /full recording.*transcription provider/);
  assert.match(offer.confirm, /microphone/);
  assert.match(offer.confirm, /hidden/);
  const started = await send({ ...full, confirmationId: offer.confirmationId });
  assert.equal(started.ok, true);
  assert.equal(starts[1].options.source, 'display');
  assert.equal(starts[1].streamId, null);
  assert.equal(starts[1].tabId, 7);
  assert.equal((await send(state)).showBanner, false);
  assert.equal((await send(state)).recording, true);
  assert.equal((await send(command('/record --stop'))).ok, true);
  await transcribed.promise;
  assert.equal((await send(state)).recording, false);
  assert.deepEqual(switches, []);
  assert.deepEqual(uploads, [{ url: 'https://example.org/v1/audio/transcriptions', body: 'ABC' }]);
  assert.equal(downloads.length, 3);
  assert.match(downloads[2].filename, /\.txt$/);
  assert.deepEqual(events.filter(({ msg }) => msg.recordingId === started.recordingId).map(({ msg }) => msg.event),
    ['started', 'saving', 'stopped', 'transcribing', 'transcribed']);
  assert.ok(events.every(e => e.tabId === 7 && e.options.frameId === 0 && e.msg.type === 'WB_OVERLAY_RECORDING'));
  assert.doesNotMatch(JSON.stringify(events), /PRIVATE|base64/);
  sizeBytes = 0;
  assert.equal((await send(await confirm(full))).recording, true);
  assert.equal((await send(command('/record --stop'))).ok, false);
  assert.equal((await send(state)).recording, false);
  assert.equal(downloads.length, 3);
  assert.equal(uploads.length, 1);
});
