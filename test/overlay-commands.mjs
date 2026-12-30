import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createOverlayCommands } from '../src/chrome/src/overlay-commands.js';

const sender = { frameId: 0, tab: { id: 7 }, documentId: 'doc' };

function fixture(replies = {}, review) {
  const calls = [], opened = [], settings = {};
  const states = new Map(), active = new Set();
  const agent = { isRunning: () => false };
  const tabs = { get: async () => ({ active: true, url: 'https://example.org/', windowId: 2 }) };
  const command = createOverlayCommands({
    agent, states, active, tabs, review,
    storage: {
      get: async key => ({ [key]: settings[key] }),
      set: async patch => Object.assign(settings, patch),
    },
    windows: { create: async options => opened.push(options) },
    runtime: { getURL: path => 'chrome-extension://fixture/' + path },
    handleMessage: async (msg, source) => {
      assert.equal(msg.tabId, source.tab.id);
      calls.push(msg);
      return replies[msg.action] ?? { ok: true };
    },
  });
  let seq = 0;
  function run(text, extra = {}, source = sender) {
    return command({ type: 'WB_OVERLAY_COMMAND', requestId: 'cmd-' + ++seq, text, ...extra }, source);
  }
  return { run, agent, calls, opened, settings, states, active, tabs };
}

test('floating command handlers stay identical across browsers', () => {
  const source = browser => readFileSync(new URL('../src/' + browser + '/src/overlay-commands.js', import.meta.url), 'utf8');
  assert.equal(source('chrome'), source('firefox'));
});

test('only top-frame commands with fresh request IDs can reach allowlisted actions', async () => {
  const { run, calls, states } = fixture({ get_scratchpad: { exists: true, body: 'Tab notes' } });
  states.set(7, { turns: [{ requestId: 'agent' }] });
  for (const source of [{}, { ...sender, frameId: 1 }, { ...sender, tab: { id: -1 } }]) {
    assert.equal((await run('/scratchpad', {}, source)).ok, false);
  }
  for (const extra of [{ type: 'other' }, { requestId: '' }, { requestId: 'agent' }, { text: {} }]) {
    assert.equal((await run('/scratchpad', extra)).ok, false);
  }
  for (const text of ['/allow-api', '/dangerously-skip-permissions', '/workflow --run one two',
    '/scratchpad --clear extra', '/memory --add', '/schedule --list all', '/progress --extra']) {
    assert.equal((await run(text)).ok, false);
  }
  assert.deepEqual(await run('/Scratchpad', { action: 'get_providers', tabId: 4 }), { ok: true, content: 'Tab notes' });
  assert.deepEqual(calls, [{ action: 'get_scratchpad', tabId: 7 }]);
  assert.deepEqual(states.get(7), { turns: [{ requestId: 'agent' }] });
});

test('scratchpad, memory, and progress use the active tab and expose only display fields', async () => {
  const { run, calls } = fixture({
    get_user_memory: { records: [{ id: 'm1', text: 'Dark mode' }, { text: 'hidden', archivedAt: 123 }] },
    get_progress: { counts: { total: 1 }, rows: [{ status: 'acted', label: 'Step', raw: 'private' }] },
  });
  await run('/scratchpad --append -- --text\nsecond line');
  await run('/memory --add Dark mode');
  assert.deepEqual(calls, [
    { action: 'write_scratchpad', tabId: 7, text: '--text\nsecond line' },
    { action: 'add_user_memory', tabId: 7, text: 'Dark mode' },
  ]);
  assert.equal((await run('/memory')).content, 'm1 [preference] Dark mode');
  assert.equal((await run('/progress')).content, '1 total\n[acted] Step');
});

test('destructive operations consume one confirmation tied to text, tab, document, request and run', async () => {
  for (const [text, action] of [['/scratchpad --clear', 'clear_scratchpad'],
    ['/memory --forget m1', 'delete_user_memory'], ['/workflow --delete w1', 'delete_saved_workflow']]) {
    const { run, calls, states } = fixture();
    const requestId = 'confirm';
    const { confirm, confirmationId } = await run(text, { requestId, confirmed: true });
    assert.ok(confirm && confirmationId);
    const reply = { requestId, confirmationId };
    assert.equal((await run(text, reply, { ...sender, tab: { id: 8 } })).ok, false);
    assert.equal((await run(text, reply, { ...sender, documentId: 'different' })).ok, false);
    assert.equal((await run(text, { confirmationId })).ok, false);
    assert.equal((await run('/memory --forget m2', reply)).ok, false);
    states.set(7, { requestId: 'other' });
    assert.equal((await run(text, reply)).ok, false);
    states.clear();
    assert.deepEqual(calls, []);
    assert.equal((await run(text, reply)).ok, true);
    assert.equal((await run(text, reply)).ok, false);
    assert.deepEqual(calls.map(c => c.action), [action]);
  }
});

test('compact can return a follow-up prompt and respects active runs', async () => {
  const { run, calls, agent, active } = fixture({ compact_conversation: { compacted: true } });
  active.add(7);
  assert.equal((await run('/compact')).ok, false);
  active.clear();
  agent.isRunning = () => true;
  assert.equal((await run('/compact')).ok, false);
  assert.equal((await run('/scratchpad')).ok, true);
  agent.isRunning = () => false;
  assert.equal((await run('/compact Continue here')).prompt, 'Continue here');
  assert.deepEqual(calls.map(c => c.action), ['get_scratchpad', 'compact_conversation']);
});

test('settings changes send only the specific toggle, including for duplicated providers', async () => {
  const { run, calls, settings } = fixture({
    get_providers: { active: 'clone', providers: { clone: {
      sourceProviderId: 'ollama', apiKey: 'private', visionMode: 'auto', visionDetection: { supportsVision: true },
    } } },
  });
  await run('/profile');
  await run('/verbose');
  await run('/verbose');
  assert.deepEqual(settings, { profileEnabled: true, verboseMode: false });
  assert.deepEqual(await run('/vision'), { ok: true, content: 'Vision off.' });
  assert.deepEqual(calls.at(-1), { tabId: 7, action: 'update_provider', providerId: 'clone', config: { visionMode: 'off' } });
});

test('teacher and workflow commands share existing actions and omit captured step data', async () => {
  const workflow = { id: 'w1', name: 'Daily check', steps: [{ data: 'private' }] };
  const { run, calls } = fixture({
    get_teacher_mode: { session: { active: true, name: workflow.name, actionCount: 1 } },
    end_teacher_mode: { workflow }, save_latest_workflow: { workflow }, list_saved_workflows: { workflows: [workflow] },
  });
  await run('/teach --start Daily check');
  assert.match((await run('/teach')).content, /Daily check/);
  assert.match((await run('/teach --end')).content, /w1/);
  assert.match((await run('/workflow --save Daily check')).content, /w1/);
  assert.equal((await run('/workflow')).content, 'w1 · Daily check · 1 steps');
  assert.deepEqual(calls[0], { action: 'start_teacher_mode', name: workflow.name, tabId: 7 });
  assert.deepEqual(calls[3], { action: 'save_latest_workflow', name: workflow.name, tabId: 7 });
});

test('workflow preflight returns only the stored input descriptors and revision without starting a run', async () => {
  const parameter = { id: 'name', label: 'Name', required: true, sensitive: false };
  const workflow = { id: 'w1', name: 'Daily check', updatedAt: 123, parameters: [parameter] };
  const { run, calls } = fixture({ get_saved_workflow: { workflow: {
    ...workflow, steps: [{ data: 'private' }], parameters: [{ ...parameter, value: 'private' }],
  } } });
  assert.equal((await run('/workflow --run @bad')).ok, false);
  assert.deepEqual(await run('/workflow --run w1', { workflowId: 'other' }), { ok: true, workflow });
  assert.deepEqual(calls, [{ tabId: 7, action: 'get_saved_workflow', id: 'w1' }]);
});

test('a single sensitive input keeps the whole workflow form in extension review', async () => {
  const reviews = [];
  const { run, calls } = fixture({ get_saved_workflow: { workflow: {
    id: 'w1', name: 'Sign in', updatedAt: 123,
    parameters: [{ id: 'name' }, { id: 'password', sensitive: true, required: false }],
  } } }, (msg, from) => { reviews.push({ msg, from }); return { ok: true, workflowHandle: 'opaque' }; });
  assert.deepEqual(await run('/workflow --run w1'), { ok: true, workflowHandle: 'opaque' });
  assert.deepEqual(reviews, [{ msg: { text: '/workflow --run w1', requestId: 'cmd-1' }, from: sender }]);
  assert.deepEqual(calls, [{ tabId: 7, action: 'get_saved_workflow', id: 'w1' }]);
});

test('both browsers recheck the stored workflow revision and all inputs before executing the first step', () => {
  for (const browser of ['chrome', 'firefox']) {
    const bg = readFileSync(new URL('../src/' + browser + '/src/background.js', import.meta.url), 'utf8');
    const start = bg.indexOf("if (!workflow) throw new Error('Saved workflow not found.')");
    const end = bg.indexOf('const replay = await agent.replaySavedWorkflow(', start);
    assert.ok(start > 0 && end > start);
    const validate = new Function('detachedRunStarts', 'tabId', 'workflow', 'msg', bg.slice(start, end));
    const starts = new Map([[7, { overlay: true }]]);
    const workflow = { updatedAt: 123, parameters: [{ id: 'name', required: true }, { id: 'note', required: false }] };
    const good = { workflowUpdatedAt: 123, workflowParameters: { name: 'A', note: '' } };
    validate(starts, 7, workflow, good);
    assert.throws(() => validate(starts, 7, workflow, { ...good, workflowUpdatedAt: 122 }));
    for (const values of [{ name: '', note: '' }, { name: 'A' }, { other: 'A', note: '' },
      { name: 'A', note: 1 }, { name: 'x'.repeat(10001), note: '' }]) {
      assert.throws(() => validate(starts, 7, workflow, { ...good, workflowParameters: values }));
    }
    workflow.parameters[1].sensitive = true;
    assert.throws(() => validate(starts, 7, workflow, good));
    validate(new Map(), 7, workflow, { workflowParameters: good.workflowParameters });
  }
});

test('schedules validate timing, mode and target before creating a tab-local task', async () => {
  const { run, calls } = fixture({
    create_scheduled_job: { success: true, scheduledAt: 'tomorrow' },
    list_scheduled_jobs: { jobs: [{ title: 'Daily check', prompt: 'private' }] },
  });
  const schedule = { mode: 'ask', after_seconds: 60 };
  for (const bad of [undefined, 'x', [], { ...schedule, mode: 'dev' }, { ...schedule, after_seconds: '60' },
    { ...schedule, after_seconds: 10 }, { ...schedule, after_seconds: 9999999 }, { ...schedule, interval_minutes: 0 },
    { ...schedule, interval_minutes: 1.1 }, { ...schedule, target: 'other' }]) {
    assert.equal((await run('/schedule Daily check', { schedule: bad })).ok, false);
  }
  assert.equal((await run('/schedule --list', { schedule })).ok, false);
  assert.equal((await run('/schedule Daily check', { schedule })).ok, true);
  assert.deepEqual(calls[0], { tabId: 7, action: 'create_scheduled_job', job: { title: 'Daily check',
    prompt: 'Daily check', target: { type: 'current_tab' }, mode: 'ask', schedule: { type: 'once', after_seconds: 60 } } });
  await run('/schedule Daily check', { schedule: { after_seconds: 0, mode: 'act', interval_minutes: 60 } });
  assert.deepEqual(calls[1].job.schedule, { type: 'recurring', after_seconds: 0, interval_minutes: 60 });
  assert.equal((await run('/schedule --list')).content, 'Daily check');
  assert.deepEqual(calls[2], { tabId: 7, action: 'list_scheduled_jobs' });
});

test('watch uses the shared slash parser and validates options', async () => {
  const { run, calls } = fixture({ create_watch_job: { success: true, scheduledAt: 'soon' } });
  assert.equal((await run('/watch --secs 10 alert')).ok, false);
  assert.equal((await run('/watch --keep --secs 45 --short in stock /beep')).ok, true);
  assert.deepEqual(calls, [{ action: 'create_watch_job', tabId: 7, watch: {
    prompt: 'in stock', keep: true, interval_seconds: 45, beep: true, beep_style: 'short',
  } }]);
});

test('screenshots preserve redaction metadata and require an unchanged active tab', async () => {
  const capture = { dataUrl: 'data:image/png;base64,AA', redactionSnapshotReady: true,
    redactionSnapshot: { regions: [] }, modelRedactionReady: true, modelDataUrl: 'data:image/png;base64,BB',
    captureBounds: { width: 5, height: 8 } };
  const { run, calls, tabs } = fixture({ capture_viewport_screenshot: { ...capture, internal: 'private' },
    capture_full_page_screenshot: capture });
  for (const text of ['/screenshot', '/screenshot --full-page', '/screenshot --full-screen']) {
    assert.deepEqual(await run(text), { ok: true, ...capture });
  }
  assert.deepEqual(calls.map(c => c.action), ['capture_viewport_screenshot',
    'capture_full_page_screenshot', 'capture_full_page_screenshot']);
  capture.redactionUnavailable = true;
  assert.equal((await run('/screenshot --full-page')).ok, false);
  let i = 0;
  tabs.get = async () => ({ active: true, url: 'https://example.org/' + i++ });
  assert.equal((await run('/screenshot')).ok, false);
  tabs.get = async () => ({ active: false });
  assert.equal((await run('/screenshot')).ok, false);
  assert.equal(calls.length, 5);
});

test('btw always opens an Ask popup and cannot forward nested commands or URL flags', async () => {
  const { run, opened } = fixture();
  for (const text of ['/btw /act delete', '/btw please /record', '/btw please /screenshot']) {
    assert.equal((await run(text)).ok, false);
  }
  assert.equal((await run('/btw x&mode=dev')).ok, true);
  assert.equal(opened.length, 1);
  const url = new URL(opened[0].url);
  assert.equal(url.pathname, '/src/ui/sidepanel.html');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    mode: 'ask', standalone: 'true', btw: '1', forkFromTabId: '7', prompt: 'x&mode=dev',
  });
});

test('raw background errors stay out of overlay responses', async () => {
  const { run } = fixture({ get_progress: { ok: false, reason: 'private' } });
  const response = await run('/progress');
  assert.equal(response.ok, false);
  assert.doesNotMatch(response.error, /private/);
});
