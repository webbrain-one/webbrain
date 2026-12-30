import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createOverlayReview } from '../src/chrome/src/overlay-review.js';

const sender = { id: 'fixture', tab: { id: 17 }, frameId: 0, documentId: 'source', url: 'https://example.org/' };
const workflow = { id: 'w1', name: 'Private task', updatedAt: 2, steps: [{ data: 'internal' }],
  parameters: [{ id: 'value', label: 'Value', sensitive: true, required: true }] };

function fixture({ replies = {}, source = sender } = {}) {
  const events = {}, calls = [], windows = [], settings = [];
  const listener = name => ({ addListener(fn) { events[name] = fn; } });
  const frame = { documentId: source.documentId, url: source.url };
  const agent = { isRunning: () => false };
  const api = {
    runtime: { id: 'fixture', getURL: path => 'chrome-extension://fixture/' + path },
    webNavigation: { getFrame: async () => frame, onCommitted: listener('commit') },
    tabs: { onRemoved: listener('removed') },
    windows: { onRemoved: listener('closed'), create: async options => {
      windows.push(options);
      return { id: 23, tabs: [{ id: 31 }] };
    } },
    storage: { local: { set: async value => settings.push(value) } },
  };
  const review = createOverlayReview({
    api, agent, isOverlaySender: s => s.id === 'fixture' && s.url.startsWith('https://'),
    async handleMessage(msg) {
      calls.push(msg);
      if (msg.action === 'get_saved_workflow') return { ok: true, workflow };
      return replies[msg.action] ?? { ok: true };
    },
  });
  const open = (text, from = source) => review.open({ text, requestId: 'req-1' }, from);
  async function begin(text) {
    const outcome = open(text);
    await new Promise(resolve => setImmediate(resolve));
    const popup = windows.at(-1);
    assert.ok(popup);
    assert.match(popup.url, /^chrome-extension:\/\/fixture\/src\/ui\/overlay-review\.html#[\da-f-]+$/);
    const owner = { id: 'fixture', tab: { id: 31, windowId: 23 }, documentId: 'review', frameId: 0, url: popup.url };
    const send = (step, fields = {}, from = owner) => review.respond({
      type: 'WB_OVERLAY_REVIEW', step, token: popup.url.split('#')[1], ...fields,
    }, from);
    return { outcome, send, owner };
  }
  return { calls, settings, events, agent, frame, open, begin, redeem: review.redeem };
}

test('review modules and popup stay identical and private to the extension', () => {
  const read = (browser, path) => readFileSync(new URL('../src/' + browser + '/' + path, import.meta.url), 'utf8');
  for (const path of ['src/overlay-review.js', 'src/ui/overlay-review.js', 'src/ui/overlay-review.html', 'src/ui/overlay-review.css']) {
    assert.equal(read('chrome', path), read('firefox', path));
  }
  for (const browser of ['chrome', 'firefox']) {
    assert.doesNotMatch(JSON.stringify(JSON.parse(read(browser, 'manifest.json')).web_accessible_resources), /overlay-review/);
    assert.doesNotMatch(read(browser, 'src/ui/overlay-review.js'), /\.innerHTML|localStorage|sessionStorage/);
  }
});

test('unrecognized commands, conflicting flags and invalid senders cannot open a review', async () => {
  const { open, frame } = fixture();
  for (const text of ['/export', '/import --file {}', '/import --bad', '/export --full',
    '/export --config --traces', '/workflow --export w1 extra', '/workflow --import', '/unknown']) {
    assert.equal((await open(text)).ok, false);
  }
  for (const patch of [{ frameId: 1 }, { id: 'other' }, { tab: { id: -1 } }]) {
    assert.equal((await open('/export --config', { ...sender, ...patch })).ok, false);
  }
  frame.documentId = 'other';
  assert.equal((await open('/export --config')).ok, false);
});

test('only the exact extension popup receives export data, once and after confirmation', async () => {
  const { begin, open, calls } = fixture({ replies: { export_config: { ok: true, json: 'private' } } });
  const { send, owner, outcome } = await begin('/export --config');
  assert.equal((await open('/export --config')).ok, false);
  assert.equal((await send('approve')).ok, false);
  for (const patch of [{ id: 'other' }, { frameId: 1 }, { tab: { id: 18, windowId: 23 } },
    { tab: { id: 31, windowId: 24 } }, { url: 'https://example.org/' }]) {
    assert.equal((await send('init', {}, { ...owner, ...patch })).ok, false);
  }
  assert.equal((await send('init')).command.kind, 'exportConfig');
  assert.equal((await send('approve', {}, { ...owner, documentId: 'other' })).ok, false);
  assert.equal((await send('approve', { token: 'wrong' })).ok, false);
  assert.deepEqual(calls, []);
  const [a, b] = await Promise.all([send('approve'), send('approve')]);
  assert.equal(a.download.json, 'private');
  assert.equal(b.ok, false);
  assert.deepEqual(calls, [{ action: 'export_config', tabId: 17 }]);
  assert.ok((await send('saved')).ok);
  assert.deepEqual(await outcome, { ok: true, content: 'Export saved.' });
  assert.equal((await send('approve')).ok, false);
});

test('closing or navigating the source invalidates the review, even without documentId', async () => {
  for (const close of ['closed', 'removed', 'commit']) {
    const { begin, events, calls } = fixture({ source: { ...sender, documentId: undefined } });
    const { send, outcome } = await begin('/import --replace {"private":true}');
    await send('init');
    events[close](close === 'commit' ? { frameId: 0, tabId: 17 } : close === 'closed' ? 23 : 17);
    const result = await outcome;
    if (close === 'closed') assert.deepEqual(result, { ok: true, content: 'Cancelled.' });
    else assert.equal(result.ok, false);
    assert.equal((await send('approve', { json: '{}' })).ok, false);
    assert.deepEqual(calls, []);
  }
});

test('import mode and action come from the reviewed command, with no secret in the response', async () => {
  const { begin, calls } = fixture();
  for (const [text, request] of [
    ['/import {"private":true}', { action: 'import_config', json: '{"private":true}', replace: false }],
    ['/import --file --replace', { action: 'import_config', json: '{"private":true}', replace: true }],
    ['/workflow --import --file', { action: 'import_saved_workflow', definition: { private: true } }],
  ]) {
    const { send, outcome } = await begin(text);
    assert.ok((await send('init')).ok);
    assert.ok((await send('approve', { json: '{"private":true}', action: 'export_config', tabId: 9 })).ok);
    assert.deepEqual(calls.at(-1), { ...request, tabId: 17 });
    assert.doesNotMatch(JSON.stringify(await outcome), /private/);
  }
});

test('permission changes require confirmation on an idle tab, without answering pending cards', async () => {
  const { begin, agent, settings, calls } = fixture();
  const { send, outcome } = await begin('/dangerously-skip-permissions continue');
  await send('init');
  agent.isRunning = () => true;
  assert.equal((await send('approve')).ok, false);
  assert.deepEqual(settings, []);
  agent.isRunning = () => false;
  await send('approve');
  assert.equal((await outcome).prompt, 'continue');
  assert.deepEqual(settings, [{ askBeforeConsequentialActions: false }]);
  assert.deepEqual(calls, []);
});

test('workflow secrets stay behind a one-use handle bound to tab, document and saved revision', async () => {
  for (const change of ['none', 'tab', 'document', 'version', 'navigation']) {
    const { begin, redeem, events } = fixture();
    const { send, outcome } = await begin('/workflow --run w1');
    assert.equal((await send('init')).command.steps, undefined);
    assert.equal((await send('approve', { parameters: { value: '' } })).ok, false);
    assert.ok((await send('approve', { parameters: { value: 'private' } })).ok);
    const msg = { ...await outcome, tabId: 17 };
    assert.doesNotMatch(JSON.stringify(msg), /private/);
    const use = () => redeem(msg, sender, workflow);
    if (change === 'navigation') events.commit({ tabId: 17, frameId: 0 });
    if (change === 'none') assert.deepEqual(use(), { value: 'private' });
    if (change === 'tab') assert.throws(() => redeem(msg, { ...sender, tab: { id: 9 } }, workflow));
    if (change === 'document') assert.throws(() => redeem(msg, { ...sender, documentId: 'other' }, workflow));
    if (change === 'version') assert.throws(() => redeem(msg, sender, { ...workflow, updatedAt: 3 }));
    assert.throws(use);
  }
});

test('trace and portable workflow exports keep the typed scope, including full session downloads', async () => {
  for (const [text, action, expected] of [
    ['/export --traces', { action: 'export_traces', full: false }, { markdown: 'private' }],
    ['/export --traces --full', { action: 'export_traces', full: true }, { sessionId: 'private' }],
    ['/workflow --export w1', { action: 'export_saved_workflow', id: 'w1' }, { workflow: { ...workflow, name: 'private' } }],
  ]) {
    const { begin, calls } = fixture({ replies: { [action.action]: { ok: true, ...expected } } });
    const { send, outcome } = await begin(text);
    await send('init');
    assert.match(JSON.stringify((await send('approve')).download), /private/);
    assert.deepEqual(calls.at(-1), { tabId: 17, ...action });
    await send('saved');
    assert.doesNotMatch(JSON.stringify(await outcome), /private/);
  }
});
