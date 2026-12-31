import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createOverlayCommands } from '../src/chrome/src/overlay-commands.js';

const source = (build, file) => readFileSync(new URL(`../src/${build}/src/${file}`, import.meta.url), 'utf8');

function fixture() {
  const providers = {
    webbrain_cloud: { deviceGuid: 'private', supportsVision: true },
    webbrain_cloud_max: { sidepanelOnly: true, supportsVision: true },
    unused: { configured: false, label: 'Unavailable' },
    ollama: { configured: true, label: 'Local', model: ' base ', visionMode: 'auto' },
    copy: {
      configured: true, label: 'Local 2', model: 'image', sourceProviderId: 'ollama',
      visionMode: 'auto', visionDetection: { supportsVision: true }, apiKey: 'private', baseUrl: 'private',
    },
    openrouter: { configured: true, model: 'openai/gpt-4o' },
  };
  const local = { profileText: 'private' };
  const session = {};
  const changes = [], opened = [];
  const active = new Set();
  let selected = 'copy';
  const command = createOverlayCommands({
    agent: { isRunning: () => false }, states: new Map(), active,
    storage: {
      get: async keys => Object.fromEntries(keys.map(key => [key, local[key]])),
      set: async patch => Object.assign(local, patch),
    },
    session: {
      get: async key => ({ [key]: session[key] }),
      remove: async key => { delete session[key]; },
    },
    runtime: { getURL: path => 'extension://fixture/' + path, openOptionsPage: async () => opened.push('settings') },
    tabs: { create: async ({ url }) => opened.push(url) },
    handleMessage: async msg => {
      if (msg.action === 'get_providers') {
        assert.equal(msg.includeSidepanelOnly, true);
        return { providers, active: selected };
      }
      changes.push(msg);
      if (msg.action === 'set_active_provider') selected = msg.providerId;
      if (msg.action === 'update_provider') Object.assign(providers[msg.providerId], msg.config);
      return { ok: true };
    },
  });
  const read = change => command({ type: 'WB_OVERLAY_SETTINGS', change }, { tab: { id: 7 }, frameId: 0 });
  const set = (key, value) => read({ key, value });
  return { read, set, providers, local, session, changes, opened, active };
}

test('the floating picker exposes only configured model display fields and safe preferences', async () => {
  assert.equal(source('chrome', 'overlay-settings.js'), source('firefox', 'overlay-settings.js'));
  const { read, set, changes, active } = fixture();
  const result = await read();
  assert.deepEqual(result, { ok: true, settings: {
    models: [
      { id: 'webbrain_cloud', label: 'Compass Light', model: '', icon: 'webbrain_cloud.png' },
      { id: 'webbrain_cloud_max', label: 'Compass', model: '', icon: 'webbrain_cloud.png' },
      { id: 'ollama', label: 'Local', model: 'base', icon: 'ollama.svg' },
      { id: 'copy', label: 'Local 2', model: 'image', icon: 'ollama.svg' },
      { id: 'openrouter', label: 'openrouter', model: 'openai/gpt-4o', icon: 'openrouter.svg' },
    ],
    model: 'copy', vision: true, verbose: false, profile: false, blur: 'medium', theme: 'system', permissionGate: true,
  } });
  active.add(7);
  assert.equal((await set('model', 'ollama')).ok, false);
  active.clear();
  for (const id of ['ollama', 'webbrain_cloud_max', 'copy']) {
    assert.equal((await set('model', id)).settings.model, id);
    assert.deepEqual(changes.at(-1), { action: 'set_active_provider', tabId: 7, providerId: id });
  }
});

test('vision respects auto-detection and persists overrides for copies, OpenRouter, Companion and Compass', async () => {
  const { read, set, changes, providers } = fixture();
  providers.webbrain_companion = { configured: true, model: 'gpt-4.1', visionMode: 'auto' };
  for (const [id, config] of [['copy', { visionMode: 'off' }], ['openrouter', { visionMode: 'off' }],
    ['webbrain_companion', { visionMode: 'off' }], ['webbrain_cloud', { supportsVision: false }]]) {
    assert.equal((await set('model', id)).settings.vision, true);
    assert.equal((await set('vision', false)).settings.vision, false);
    assert.deepEqual(changes.at(-1), { action: 'update_provider', tabId: 7, providerId: id, config });
    assert.equal((await read()).settings.vision, false);
    await set('vision', true);
    assert.equal((await read()).settings.vision, true);
  }
});

test('settings persist through the existing keys and can restore permission checks for this session', async () => {
  const { read, set, local, session, opened } = fixture();
  session.skipPermissionPromptsThisSession = true;
  assert.equal((await read()).settings.permissionGate, false);
  local.askBeforeConsequentialActions = false;
  for (const [key, value] of [['blur', 'light'], ['theme', 'dark'], ['verbose', true], ['profile', true], ['permissionGate', true]]) {
    assert.equal((await set(key, value)).settings[key], value);
  }
  assert.deepEqual(local, {
    profileText: 'private', inPageOverlayBlur: 'light', themeMode: 'dark',
    verboseMode: true, profileEnabled: true, askBeforeConsequentialActions: true,
  });
  assert.deepEqual(session, {});
  await set('open', 'providers');
  await set('open', 'settings');
  assert.deepEqual(opened, ['extension://fixture/src/ui/settings.html#llm', 'settings']);
});

test('settings reject unsupported writes, arbitrary destinations and unconfigured providers', async () => {
  const { set, changes, local, opened } = fixture();
  for (const [key, value] of [['model', 'unused'], ['model', 'constructor'], ['model', 'image'],
    ['vision', 1], ['permissionGate', false], ['theme', 'auto'], ['blur', 'high'], ['profile', 'true'],
    ['open', 'https://example.org/'], ['providers', {}], ['apiKey', 'private']]) {
    assert.equal((await set(key, value)).ok, false, key);
  }
  assert.deepEqual(changes, []);
  assert.deepEqual(opened, []);
  assert.deepEqual(local, { profileText: 'private' });
});

for (const build of ['chrome', 'firefox']) {
  test(`${build}: /model and /settings invoke existing panel controls, never a model prompt`, async () => {
    const { RESEARCH_COMMANDS } = await import(`../src/${build}/src/ui/research-catalog.js`);
    const panel = source(build, 'ui/sidepanel.js');
    const parser = panel.slice(panel.indexOf('const SLASH_COMMANDS = ['), panel.indexOf('function showSlashInvocationError('));
    const handler = panel.slice(panel.indexOf('async function parseSlashCommands('), panel.indexOf('function modeForMessageText('));
    const opened = [];
    const run = new Function('RESEARCH_COMMANDS', 'settingsBtn', 'providerPickerBtn', 'setProviderPickerOpen',
      parser + handler + '\nreturn { parseSlashInvocation, parseSlashCommands };')(
      RESEARCH_COMMANDS, { click: () => opened.push('settings') }, { disabled: false }, open => opened.push(open),
    );
    for (const command of ['/model', '/settings']) {
      assert.equal(run.parseSlashInvocation(command + ' --help').action, 'help');
      assert.equal(run.parseSlashInvocation(command + ' unexpected').error, 'invalid-usage');
      assert.equal(await run.parseSlashCommands(command, 7), '');
    }
    assert.deepEqual(opened, [true, 'settings']);
  });
}

test('the floating picker can load provider marks, and only bare icon names reach it', async () => {
  const { providerIconFile } = await import('../src/chrome/src/ui/provider-icons.js');
  assert.equal(providerIconFile('openai__duplicate'), '');
  assert.equal(providerIconFile('openai'), 'openai.svg');
  for (const build of ['chrome', 'firefox']) {
    const manifest = JSON.parse(readFileSync(new URL(`../src/${build}/manifest.json`, import.meta.url), 'utf8'));
    const accessible = manifest.web_accessible_resources
      .flatMap(entry => (typeof entry === 'string' ? [entry] : entry.resources));
    assert.ok(accessible.includes('icons/providers/*'), `${build}: provider icons must stay web-accessible for the overlay`);
  }
  const overlay = source('chrome', 'content/overlay-ui.js');
  const helper = overlay.slice(overlay.indexOf('function providerIconEl('), overlay.indexOf('function providerIconEl(') + 700);
  assert.match(helper, /\.\(\?:png\|svg\)\$\/i/, 'the overlay must reject anything but a bare icon file name');
  assert.match(helper, /getURL\('icons\/providers\/' \+ file\)/);
});
