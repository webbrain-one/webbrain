'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const Module = require('node:module');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');

if (!process.versions.chrome) Object.defineProperty(process.versions, 'chrome', { value: '142.0.7444.0', enumerable: true });
if (!process.getSystemVersion) process.getSystemVersion = () => '10.0.0';

function withTempDir(t, prefix = 'murshid-ws-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function loadWithElectron(relPath, electronMock) {
  const fullPath = path.resolve(__dirname, relPath);
  const original = Module._load;
  Module._load = function (name, ...args) {
    if (name === 'electron') return electronMock;
    return original.call(this, name, ...args);
  };
  try {
    // Clear module and sibling murshid modules that pull `electron` so mocks stay isolated.
    delete require.cache[fullPath];
    delete require.cache[path.resolve(__dirname, '../app/settings.js')];
    return require(fullPath);
  } finally {
    Module._load = original;
  }
}

function makeFakeSettings(initial = {}) {
  const emitter = new EventEmitter();
  const data = {
    identifyAsChrome: false,
    searchEngine: 'google',
    searchSuggestions: false,
    adblock: true,
    adblockAllowedSites: [],
    adblockMode: 'standard',
    adblockCustomLists: [],
    adblockCustomRules: '',
    layoutMode: 'chrome',
    layoutChosen: false,
    sidebarWidth: 248,
    sidebarCollapsed: false,
    tabSleeping: true,
    httpsOnly: false,
    mcpEnabled: false,
    mcpAllowJs: false,
    mcpAllowHistory: false,
    mcpApprovedClients: {},
    ...initial,
  };
  return {
    get: (k) => data[k],
    set: (k, v) => { data[k] = v; emitter.emit('changed', k, v); },
    on: (ev, fn) => emitter.on(ev, fn),
    flush() {},
    engine: () => ({ name: 'Google', url: 'https://www.google.com/search?q=%s' }),
    searchUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  };
}

// ---------------------------------------------------------------------------
// 1. Tab Sleep policy (30m freeze, 4h discard, awake guards)
// ---------------------------------------------------------------------------

test('tab sleep classifies idle thresholds and protects active, media, dirty, pinned, favorite, and agent tabs', () => {
  const { FREEZE_AFTER_MS, DISCARD_AFTER_MS, classifyTabSleep, TabSleepManager } = require('../app/tab-sleep');
  const now = 1_000_000_000;

  assert.equal(classifyTabSleep({ id: 1, url: 'https://example.com', lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 2, url: 'https://example.com', audible: true, lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 2, url: 'https://example.com', recording: true, lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 2, url: 'https://example.com', agentAttached: true, lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 2, url: 'https://example.com', hasDirtyInput: true, lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 2, url: 'murshid://settings', lastActiveAt: now - DISCARD_AFTER_MS - 1000 }, { now, activeTabId: 1 }), 'awake');

  // Freeze at >= 30m, discard at >= 4h (unless pinned/favorite, which freeze instead of discarding).
  assert.equal(classifyTabSleep({ id: 3, url: 'https://example.com', lastActiveAt: now - FREEZE_AFTER_MS + 1000 }, { now, activeTabId: 1 }), 'awake');
  assert.equal(classifyTabSleep({ id: 3, url: 'https://example.com', lastActiveAt: now - FREEZE_AFTER_MS }, { now, activeTabId: 1 }), 'freeze');
  assert.equal(classifyTabSleep({ id: 4, url: 'https://example.com', lastActiveAt: now - DISCARD_AFTER_MS }, { now, activeTabId: 1 }), 'discard');
  assert.equal(classifyTabSleep({ id: 5, url: 'https://example.com', pinned: true, lastActiveAt: now - DISCARD_AFTER_MS - 5000 }, { now, activeTabId: 1 }), 'freeze');
  assert.equal(classifyTabSleep({ id: 6, url: 'https://example.com', favorite: true, lastActiveAt: now - DISCARD_AFTER_MS - 5000 }, { now, activeTabId: 1 }), 'freeze');

  const frozen = [];
  const discarded = [];
  const tabs = [
    { id: 1, url: 'https://active.example', lastActiveAt: now - DISCARD_AFTER_MS },
    { id: 2, url: 'https://freeze.example', lastActiveAt: now - FREEZE_AFTER_MS, sleeping: false, discarded: false },
    { id: 3, url: 'https://discard.example', lastActiveAt: now - DISCARD_AFTER_MS, sleeping: false, discarded: false },
  ];
  const mgr = new TabSleepManager({
    enabled: () => true,
    now: () => now,
    getWindows: () => [{ appMode: false, activeTab: tabs[0], tabs }],
    onFreeze: (tab) => { tab.sleeping = true; frozen.push(tab.id); },
    onDiscard: (tab) => { tab.discarded = true; discarded.push(tab.id); },
  });
  const res = mgr.sweep();
  assert.deepEqual(res, { frozen: 1, discarded: 1 });
  assert.deepEqual(frozen, [2]);
  assert.deepEqual(discarded, [3]);
});

// ---------------------------------------------------------------------------
// 2. Session Capture & Restore
// ---------------------------------------------------------------------------

test('session store captures standard windows, skips incognito and appMode, and restores cleanly', (t) => {
  const dir = withTempDir(t);
  const { SessionStore, captureSession } = require('../app/session-store');

  const normalWin = {
    incognito: false,
    appMode: false,
    win: { isDestroyed: () => false, isMaximized: () => false, isFullScreen: () => false, getBounds: () => ({ x: 10, y: 20, width: 1200, height: 800 }) },
    tabs: [
      { id: 11, url: 'https://example.com', title: 'Example', spaceId: 'work', pinned: true },
      { id: 12, url: 'murshid://error?url=https%3A%2F%2Fdown.test', errorFor: 'https://down.test', title: 'Down' },
      { id: 13, url: 'chrome-extension://abc/newtab.html', title: 'New Tab' },
    ],
    get activeTab() { return this.tabs[1]; },
  };
  const incogWin = {
    incognito: true,
    appMode: false,
    win: { isDestroyed: () => false },
    tabs: [{ id: 99, url: 'https://secret.example', title: 'Secret' }],
  };
  const appWin = {
    incognito: false,
    appMode: true,
    win: { isDestroyed: () => false },
    tabs: [{ id: 98, url: 'https://app.example', title: 'App' }],
  };

  const snap = captureSession([normalWin, incogWin, appWin], {
    newTabUrls: ['chrome-extension://abc/newtab.html'],
    groupsOfWindow: () => [{ id: 7, tabIds: [11], title: 'Docs', color: 'blue', collapsed: false }],
  });
  assert.equal(snap.windows.length, 1);
  assert.equal(snap.windows[0].activeIndex, 1);
  assert.equal(snap.windows[0].tabs[0].pinned, true);
  assert.equal(snap.windows[0].tabs[0].groupKey, '7');
  assert.equal(snap.windows[0].tabs[1].url, 'https://down.test');
  assert.equal(snap.windows[0].tabs[2].url, 'murshid://newtab');
  assert.deepEqual(snap.windows[0].groups, [{ key: '7', title: 'Docs', color: 'blue', collapsed: false }]);

  const store = new SessionStore({
    userData: dir,
    persist: true,
    newTabUrls: () => ['chrome-extension://abc/newtab.html'],
    groupsOfWindow: () => [{ id: 7, tabIds: [11], title: 'Docs', color: 'blue', collapsed: false }],
  });
  store.flush([normalWin, incogWin]);
  store.scheduleSave([{ ...normalWin, closingWindow: true, tabs: normalWin.tabs.slice(1) }, incogWin]);
  store.flush([]);
  const reloaded = new SessionStore({ userData: dir, persist: true }).load();
  assert.equal(reloaded.windows.length, 1);
  assert.equal(reloaded.windows[0].tabs[0].groupKey, '7');
  assert.equal(reloaded.windows[0].tabs[1].groupKey, null);
  assert.equal(reloaded.windows[0].tabs[0].spaceId, 'work');

  store.clear();
  assert.equal(new SessionStore({ userData: dir, persist: true }).load(), null);
});

// ---------------------------------------------------------------------------
// 3. HTTPS-Only policy
// ---------------------------------------------------------------------------

test('https-only upgrades public mainFrame requests, skips local/private/allowed hosts, and catches downgrade loops', () => {
  const { HttpsOnlyPolicy, isLocalOrPrivateHost } = require('../app/https-only');
  assert.equal(isLocalOrPrivateHost('localhost'), true);
  assert.equal(isLocalOrPrivateHost('192.168.1.50'), true);
  assert.equal(isLocalOrPrivateHost('myrouter.local'), true);
  assert.equal(isLocalOrPrivateHost('example.com'), false);

  let clock = 1000;
  const settings = makeFakeSettings({ httpsOnly: true });
  const policy = new HttpsOnlyPolicy({ settings, now: () => clock });

  // Skips non-mainFrame and local hosts.
  assert.equal(policy.onBeforeRequest({ resourceType: 'script', url: 'http://example.com/app.js', webContentsId: 5 }), null);
  assert.equal(policy.onBeforeRequest({ resourceType: 'mainFrame', url: 'http://127.0.0.1:8080/', webContentsId: 5 }), null);

  // Upgrades mainFrame http:// -> https://
  assert.deepEqual(
    policy.onBeforeRequest({ resourceType: 'mainFrame', url: 'http://example.com/path?x=1', webContentsId: 5 }),
    { redirectURL: 'https://example.com/path?x=1' },
  );

  // Immediate redirect back to a different http:// path triggers downgrade loop cancellation.
  clock += 500;
  assert.deepEqual(
    policy.onBeforeRequest({ resourceType: 'mainFrame', url: 'http://example.com/downgrade', webContentsId: 5 }),
    { cancel: true },
  );

  const failure = policy.consumeUpgradeFailure(5, 'http://example.com/downgrade');
  assert.equal(failure.httpUrl, 'http://example.com/path?x=1');
  assert.equal(failure.downgraded, true);
  assert.equal(policy.consumeUpgradeFailure(5, 'http://example.com/downgrade'), null);

  // Allowing host permits future HTTP visits without upgrading.
  policy.allowHost('http://example.com/path');
  assert.equal(policy.isHostAllowed('example.com'), true);
  assert.equal(policy.onBeforeRequest({ resourceType: 'mainFrame', url: 'http://example.com/path', webContentsId: 5 }), null);
});

// ---------------------------------------------------------------------------
// 4. Profile-wide folders, pins and opt-in auto-close
// ---------------------------------------------------------------------------

test('new profiles start horizontal with auto-close off and remember tab position', (t) => {
  const dir = withTempDir(t);
  const { Settings } = loadWithElectron('../app/settings.js', { app: { getPath: () => dir } });
  const settings = new Settings();
  assert.equal(settings.get('layoutMode'), 'chrome');
  assert.equal(settings.get('autoArchive'), false);
  settings.set('layoutMode', 'arc');
  settings.flush();
  assert.equal(new Settings().get('layoutMode'), 'arc');
  settings.set('sidebarCollapsed', true);
  settings.flush();
  assert.equal(new Settings().get('layoutMode'), 'chrome');
});

test('legacy favorites migrate to pins once without moving existing folder entries', (t) => {
  const { SpacesStore } = require('../app/spaces');
  const dir = withTempDir(t);
  const old = new SpacesStore({ userData: dir });
  const folder = old.createFolder({ title: 'Reading' });
  const pin = old.pinTab({ url: 'https://docs.example', title: 'Docs', folderId: folder.id });
  const fav = { id: 'fav1', spaceId: 'default', url: 'https://mail.example', title: 'Mail', favicon: 'https://mail.example/icon' };
  old.data.favorites = [fav, { ...fav, id: 'fav2' }, { ...fav, id: 'fav3', url: pin.homeUrl }];
  old.flush();
  const migrated = new SpacesStore({ userData: dir });
  assert.equal(migrated.data.pinned.length, 2);
  assert.deepEqual(migrated.data.pinned[0], pin);
  const added = migrated.data.pinned[1];
  assert.equal(added.homeUrl, fav.url);
  assert.equal(added.title, fav.title);
  assert.equal(added.favicon, fav.favicon);
  assert.equal(added.folderId, null);
  assert.equal(migrated.savedTabFlags('default', fav.url).pinned, true);
  migrated.flush();
  const again = new SpacesStore({ userData: dir });
  assert.equal('favorites' in again.data, false);
  assert.deepEqual(again.data.pinned, migrated.data.pinned);
  again.archiveTab(fav);
  again.clearArchive();
  assert.deepEqual(again.getArchive(), []);
  assert.equal(again.data.pinned.length, 2);
  again.flush();
});

test('spaces store manages spaces, folders, pinned home URLs, and 24h auto-archive', (t) => {
  const dir = withTempDir(t);
  const { SpacesStore, ARCHIVE_AFTER_MS } = require('../app/spaces');
  let clock = 2_000_000_000;
  const store = new SpacesStore({ userData: dir, persist: true, now: () => clock });

  assert.equal(store.snapshot().spaces[0].name, 'Personal');
  const work = store.createSpace({ name: 'Work', icon: '💼', color: '#2b5ea8' });
  assert.equal(store.snapshot().activeSpaceId, work.id);

  const folder = store.createFolder({ spaceId: work.id, title: 'Reading' });
  const pin = store.pinTab({ spaceId: work.id, url: 'https://docs.example', title: 'Docs', folderId: folder.id });
  assert.equal(pin.homeUrl, 'https://docs.example');

  // Explicit destinations move an existing pin without duplicating it.
  assert.equal(store.pinTab({ spaceId: work.id, url: pin.homeUrl }).folderId, folder.id);
  assert.equal(store.pinTab({ spaceId: work.id, url: pin.homeUrl, folderId: null }).folderId, null);
  assert.equal(store.pinTab({ spaceId: 'default', url: pin.homeUrl, folderId: folder.id }).id, pin.id);
  store.updateFolder(folder.id, { collapsed: true });
  assert.equal(store.pinTab({ spaceId: work.id, url: pin.homeUrl, folderId: folder.id }).id, pin.id);
  assert.equal(store.snapshot().pinned.length, 1);
  assert.equal(folder.collapsed, false);

  // Removing folder moves pinned tab back to top level rather than deleting it.
  assert.equal(store.removeFolder(folder.id), true);
  assert.equal(store.snapshot().pinned.find((p) => p.id === pin.id).folderId, null);

  const tabs = [
    { id: 1, url: 'https://active.example', title: 'Active', lastActiveAt: clock - ARCHIVE_AFTER_MS - 1000 },
    { id: 2, url: 'https://pinned.example', title: 'Pinned', pinned: true, lastActiveAt: clock - ARCHIVE_AFTER_MS - 1000 },
    { id: 3, url: 'https://audible.example', title: 'Music', audible: true, lastActiveAt: clock - ARCHIVE_AFTER_MS - 1000 },
    { id: 4, url: 'https://old-today.example', title: 'Old Today', spaceId: work.id, lastActiveAt: clock - ARCHIVE_AFTER_MS - 1000 },
    { id: 5, url: 'https://fresh-today.example', title: 'Fresh', spaceId: work.id, lastActiveAt: clock - 60_000 },
    { id: 6, url: 'https://draft.example', hasDirtyInput: true, spaceId: work.id, lastActiveAt: clock - ARCHIVE_AFTER_MS },
    { id: 7, url: pin.homeUrl, spaceId: work.id, lastActiveAt: clock - ARCHIVE_AFTER_MS },
    { id: 8, url: pin.homeUrl, spaceId: 'default', lastActiveAt: clock - ARCHIVE_AFTER_MS },
  ];
  const expired = store.collectExpiredTodayTabs([{ incognito: false, appMode: false, activeTab: tabs[0], tabs }]);
  assert.equal(expired.length, 1);
  assert.equal(expired[0].tab.id, 4);
  assert.equal(store.getArchive().length, 0, 'an unconfirmed close is not a closed tab');
  store.archiveTab(expired[0].tab);

  store.flush();
  const reloaded = new SpacesStore({ userData: dir, persist: true, now: () => clock });
  assert.equal(reloaded.snapshot().spaces.some((s) => s.id === work.id), true);
  assert.deepEqual(reloaded.savedTabFlags(work.id, pin.homeUrl), { pinned: true });
  assert.equal(reloaded.savedTabFlags('default', pin.homeUrl).pinned, true);
  assert.equal(reloaded.getArchive()[0].url, 'https://old-today.example');
});

// ---------------------------------------------------------------------------
// 5. Boosts (per-site CSS, JS, zapped selectors) & Easels
// ---------------------------------------------------------------------------

test('boosts normalize hosts, build safe zap CSS, and persist across restarts', (t) => {
  const dir = withTempDir(t);
  const { BoostsStore, normalizeBoostHost, buildZapCss } = require('../app/boosts');

  assert.equal(normalizeBoostHost('https://www.News.YCombinator.com/item?id=1'), 'news.ycombinator.com');
  assert.equal(normalizeBoostHost('murshid://settings'), '');
  assert.equal(buildZapCss(['.ad-banner', 'bad{color:red}']), '.ad-banner { display: none !important; }');

  const store = new BoostsStore({ userData: dir, persist: true });
  store.setBoost('https://www.example.com/a', { css: 'body { font-size: 18px; }', js: 'window.__x = 1;', enabled: true });
  store.addZapped('https://example.com/b', '#cookie-wall');
  assert.match(store.cssFor('https://example.com'), /font-size: 18px/);
  assert.match(store.cssFor('https://example.com'), /#cookie-wall \{ display: none !important; \}/);
  assert.equal(store.jsFor('https://example.com'), 'window.__x = 1;');

  store.setBoost('example.com', { enabled: false });
  assert.equal(store.cssFor('https://example.com'), '');
  assert.equal(store.jsFor('https://example.com'), '');

  store.flush();
  const reloaded = new BoostsStore({ userData: dir, persist: true });
  assert.deepEqual(reloaded.getForUrl('https://www.example.com').zapped, ['#cookie-wall']);
});

test('Easel notes require an owned, top-level Easel in the regular profile', () => {
  const { watchEaselNotes, writeEaselNotes } = loadWithElectron('../app/easel-notes.js', {
    WebContentsView: class { constructor() { assert.fail('unexpected notes reader'); } },
  });
  const ses = { isPersistent: () => true };
  const frame = { url: 'murshid://easel/?id=test' };
  const sender = { mainFrame: frame, session: ses, isDestroyed: () => false };
  const win = { tabs: [{ wc: sender }] };
  const ctx = { ses, webBrainId: 'test', windowForContents: () => win };
  assert.equal(writeEaselNotes(ctx, { sender, senderFrame: frame }, 'unsubscribed'), false);
  const denied = (overrides = {}, senderFrame = frame) => {
    const profile = { ...ctx, ...overrides };
    assert.equal(watchEaselNotes(profile, { sender, senderFrame }), null);
    profile.easelNotes = { clients: new Map([[sender, senderFrame]]), write: () => assert.fail('unexpected write') };
    assert.equal(writeEaselNotes(profile, { sender, senderFrame }, 'private'), false);
  };
  denied({ webBrainId: null });
  denied({ windowForContents: () => null });
  denied({ windowForContents: () => ({ tabs: [] }) });
  denied({ windowForContents: () => ({ ...win, incognito: true }) });
  denied({ ses: { ...ses } });
  denied({}, { ...frame });
  for (const url of ['murshid://settings/', 'murshid://easel/settings.html', 'https://example.org/']) {
    frame.url = url;
    denied();
  }
  frame.url = 'murshid://easel/';
  ses.isPersistent = () => false;
  denied();
});

test('easels store creates, updates, sanitizes media URLs, and persists items and strokes', (t) => {
  const dir = withTempDir(t);
  const { EaselsStore } = require('../app/easels');

  const store = new EaselsStore({ userData: dir, persist: true });
  for (const title of [undefined, '', '  ', 'Untitled Easel', ' workspace easel ']) {
    assert.equal(store.create(title), null);
  }
  assert.equal(store.addItem('missing', {}), null);
  assert.equal(store.list().length, 0);
  const easel = store.create('Trip Notes');
  assert.equal(store.create(' TRIP Notes '), null);
  const other = store.create('Other');
  assert.equal(store.save(other.id, { title: 'trip notes' }), null);
  assert.equal(store.save(other.id, { title: ' ' }), null);
  assert.equal(other.title, 'Other');
  store.remove(other.id);
  store.addItem(easel.id, { kind: 'note', text: 'Pack adapters', x: 50, y: 60 });
  const { item: badImg } = store.addItem(easel.id, { kind: 'image', src: 'javascript:alert(1)' });
  assert.equal(badImg.src, '');
  store.save(easel.id, { strokes: [{ color: '#a87a22', points: [[0, 0], [10, 12]] }] });
  store.flush();

  const reloaded = new EaselsStore({ userData: dir, persist: true });
  assert.equal(reloaded.list().length, 1);
  assert.equal(reloaded.get(easel.id).items[0].text, 'Pack adapters');
  assert.equal(reloaded.get(easel.id).strokes.length, 1);
  assert.equal(reloaded.remove(easel.id), true);
  assert.equal(reloaded.list().length, 0);
});

// ---------------------------------------------------------------------------
// 6. Omnibox: Site Search, Actions, Tabs (%), Archive, WebBrain (@/?), Learned Prefs
// ---------------------------------------------------------------------------

test('WebBrain prompts and private searches stay out of suggestions and learned preferences', (t) => {
  const dir = withTempDir(t);
  const { Omnibox, wantsRemote } = loadWithElectron('../app/omnibox', { app: { getPath: () => dir } });
  const { OmniboxPrefs, PREFS_FILE } = require('../app/omnibox-prefs');
  const file = path.join(dir, PREFS_FILE);
  fs.writeFileSync(file, JSON.stringify({ picks: { 'webbrain:ask:old prompt': { count: 1 } } }));
  const prefs = new OmniboxPrefs({ userData: dir });
  const win = { incognito: false };
  const privateWin = { incognito: true };
  const settings = makeFakeSettings({ searchSuggestions: true });
  const omnibox = new Omnibox({
    settings, webBrainId: 'test', omniboxPrefs: prefs,
    history: { entries: new Map(), version: 0 },
    spaces: { getArchive: () => [{ id: 'test', url: 'https://saved.example/' }] },
  });
  for (const prefix of ['@', '@webbrain ', '?', '/ask ', '/act ']) {
    const text = prefix + 'private prompt';
    assert.equal(wantsRemote(text), false);
    const result = omnibox.suggest(win, text);
    assert.equal(result.items[0].prompt, 'private prompt');
    assert.equal(omnibox.stateFor(win).timer, null);
    prefs.record(result.items[0].key);
    assert.equal(omnibox.suggest(privateWin, text).items[0].type, 'unavailable');
  }
  prefs.flush();
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')).picks, {});
  assert.equal(wantsRemote('saved'), true);
  assert.equal(omnibox.suggest(privateWin, 'saved').items.some(item => item.type === 'archive'), false);
  assert.equal(omnibox.stateFor(privateWin).timer, null);
  assert.equal(omnibox.suggest(win, '@').items[0].actionId, 'open-webbrain');
  assert.equal(omnibox.suggest(win, '@airfare').items[0].prompt, 'airfare');
});

test('omnibox prefs learn picks with decay and omnibox exposes WebBrain, actions, tabs, site search, and archive', (t) => {
  const dir = withTempDir(t);
  const { OmniboxPrefs } = require('../app/omnibox-prefs');
  let clock = 5_000_000_000;
  const prefs = new OmniboxPrefs({ userData: dir, persist: true, now: () => clock });

  prefs.record('url:https://docs.example');
  prefs.record('url:https://docs.example');
  const freshBoost = prefs.boost('url:https://docs.example', clock);
  assert.ok(freshBoost > 1.5);
  clock += 40 * 24 * 60 * 60 * 1000;
  assert.ok(prefs.boost('url:https://docs.example', clock) < freshBoost);
  prefs.flush();

  const reloadedPrefs = new OmniboxPrefs({ userData: dir, persist: true, now: () => clock });
  assert.ok(reloadedPrefs.boost('url:https://docs.example', clock) > 1);

  const settings = makeFakeSettings({ layoutMode: 'chrome' });
  const electronMock = {
    app: { getPath: () => dir, getLocale: () => 'en-US' },
  };
  const { History } = loadWithElectron('../app/history', electronMock);
  const { Omnibox, siteSearchUrl, matchSiteSearch } = loadWithElectron('../app/omnibox', electronMock);

  const history = new History({ userData: dir, persist: true });
  history.recordVisit({ url: 'https://github.com/trending', title: 'Trending', transition: 'link' });

  const spaces = {
    getArchive: () => [{ id: 'arc-1', url: 'https://archived.example/guide', title: 'Archived Guide' }],
  };
  const win = {
    incognito: false,
    tabs: [{ id: 1, url: 'https://news.example', title: 'Daily News', lastActiveAt: clock }],
    activeTab: { id: 1, url: 'https://news.example', title: 'Daily News' },
    win: { isDestroyed: () => false },
  };
  const ctx = { settings, history, omniboxPrefs: prefs, spaces, webBrainId: 'a'.repeat(32), windows: [win] };
  const omnibox = new Omnibox(ctx);

  // Explicit @ or /act puts WebBrain Ask/Act in row 0; hidden in incognito.
  const askRes = omnibox.compute(win, { text: '@summarize page', seq: 1, allowInline: false });
  assert.equal(askRes.items[0].type, 'webbrain');
  assert.equal(askRes.items[0].mode, 'ask');
  assert.equal(askRes.items[0].prompt, 'summarize page');
  assert.equal(askRes.items[1].type, 'webbrain');
  assert.equal(askRes.items[1].mode, 'act');

  const multiline = omnibox.compute(win, { text: '@' + ' '.repeat(10000) + 'first\nsecond', seq: 1 });
  assert.equal(multiline.items[0].prompt, 'first\nsecond');
  const actRes = omnibox.compute(win, { text: '/act book ticket', seq: 2, allowInline: false });
  assert.equal(actRes.items[0].type, 'webbrain');
  assert.equal(actRes.items[0].mode, 'act');
  assert.equal(actRes.items.length, 1);

  const incogAsk = omnibox.compute({ ...win, incognito: true }, { text: '@summarize page', seq: 3, allowInline: false });
  assert.equal(incogAsk.items.some((it) => it.type === 'webbrain'), false);

  // Command mode (>...) and tab mode (%...).
  const cmdRes = omnibox.compute(win, { text: '>sidebar', seq: 4, allowInline: false });
  assert.equal(cmdRes.items[0].type, 'action');
  assert.equal(cmdRes.items[0].actionId, 'toggle-sidebar');

  const tabRes = omnibox.compute(win, { text: '%daily', seq: 5, allowInline: false });
  assert.equal(tabRes.items[0].type, 'tab');
  assert.equal(tabRes.items[0].tabId, 1);

  // Site search trigger + active pill mode + URL resolution.
  assert.equal(matchSiteSearch('yt').id, 'youtube');
  assert.equal(siteSearchUrl('github', 'webbrain'), 'https://github.com/search?q=webbrain');
  const ssRes = omnibox.compute(win, { text: 'electron', seq: 6, allowInline: false, siteSearchId: 'github' });
  assert.equal(ssRes.items[0].type, 'site-search');
  assert.equal(ssRes.items[0].url, 'https://github.com/search?q=electron');

  // Natural query includes Archived tab and WebBrain suggestion.
  const natural = omnibox.compute(win, { text: 'archived guide', seq: 7, allowInline: false });
  assert.ok(natural.items.some((it) => it.type === 'archive' && it.url === 'https://archived.example/guide'));
  assert.ok(natural.items.some((it) => it.type === 'webbrain' && it.mode === 'ask'));
});

// ---------------------------------------------------------------------------
// 7. Persistent & Non-Modal Permissions
// ---------------------------------------------------------------------------

test('permissions delegate to inline showPermissionPrompt, persist decisions, and support origin reset', async (t) => {
  const dir = withTempDir(t);
  let check, request;
  const shownPrompts = [];
  const winObj = {
    win: {},
    async showPermissionPrompt(prompt) {
      shownPrompts.push(prompt);
      return 'allow';
    },
  };
  const ctx = {
    userData: dir,
    persistData: true,
    ses: {
      setPermissionCheckHandler(fn) { check = fn; },
      setPermissionRequestHandler(fn) { request = fn; },
      setDisplayMediaRequestHandler() {},
    },
    windowForContents: () => winObj,
    lastFocusedWindow: () => winObj,
  };
  const electronMock = {
    app: { getPath: () => dir, getLocale: () => 'en-US' },
    dialog: { showMessageBox() { throw new Error('inline prompt should handle this'); } },
    desktopCapturer: { getSources: async () => [] },
    webContents: { fromFrame: () => ({}) },
  };
  const { installPermissions } = loadWithElectron('../app/permissions', electronMock);
  const api = installPermissions(ctx);

  const allowed = await new Promise((resolve) => {
    request({ id: 42, getURL: () => 'https://meet.example/room' }, 'notifications', resolve, { requestingUrl: 'https://meet.example/room' });
  });
  assert.equal(allowed, true);
  assert.equal(shownPrompts.length, 1);
  assert.equal(shownPrompts[0].host, 'meet.example');
  assert.equal(check(null, 'notifications', 'https://meet.example'), true);
  assert.deepEqual(api.listForOrigin('https://meet.example'), [
    { key: 'https://meet.example notifications', permission: 'notifications', allowed: true },
  ]);

  // New instance reloads saved permissions from disk without prompting again.
  let check2, request2;
  const ctx2 = {
    userData: dir,
    persistData: true,
    ses: {
      setPermissionCheckHandler(fn) { check2 = fn; },
      setPermissionRequestHandler(fn) { request2 = fn; },
      setDisplayMediaRequestHandler() {},
    },
    windowForContents: () => ({ win: {} }),
    lastFocusedWindow: () => ({ win: {} }),
  };
  const api2 = installPermissions(ctx2);
  assert.equal(check2(null, 'notifications', 'https://meet.example'), true);
  assert.equal(api2.resetOrigin('https://meet.example'), 1);
  assert.equal(check2(null, 'notifications', 'https://meet.example'), false);
  assert.equal(typeof request2, 'function');
});

// ---------------------------------------------------------------------------
// 8. Adblock Strict Mode, Custom Rules, & Extra Session Support
// ---------------------------------------------------------------------------

test('adblock enforces strict mode, custom rules, and attaches to extra sessions safely', (t) => {
  const dir = withTempDir(t);
  const registeredPreloads = [];
  const ipcCalls = new Map();
  const electronMock = {
    app: { getPath: () => dir, getLocale: () => 'en-US' },
    ipcMain: { on() {}, handle(ch, fn) { if (ipcCalls.has(ch)) throw new Error(`duplicate ipcMain.handle ${ch}`); ipcCalls.set(ch, fn); } },
    session: { fromPartition() { throw new Error('not needed'); } },
    utilityProcess: {},
  };
  const { Adblock } = loadWithElectron('../app/adblock', electronMock);
  const { FiltersEngine } = require('@ghostery/adblocker');
  const lists = require('../app/adblock/engine');
  const settings = makeFakeSettings({ adblockMode: 'standard', adblockCustomRules: '||evil-custom.test^' });
  const adblock = new Adblock({
    settings,
    userData: dir,
    engine: FiltersEngine.parse('||known-ad.test^', lists.OPTIONS),
  });
  const mkSes = (name) => ({
    name,
    registerPreloadScript(spec) { registeredPreloads.push({ name, id: spec.id }); },
  });
  const mainSes = mkSes('main');
  const incogSes = mkSes('incog');

  adblock.install(mainSes);
  adblock.attachSession(incogSes); // must not re-register ipcMain.handle
  assert.equal(registeredPreloads.length, 2);

  // Custom rule blocks ||evil-custom.test^
  assert.deepEqual(
    adblock.blockRequest({ url: 'https://evil-custom.test/pixel.js', resourceType: 'script', frame: { top: { url: 'https://news.example/' } } }),
    { cancel: true },
  );
  // Strict mode blocks telemetry.* third-party requests only when strict is enabled.
  assert.equal(
    adblock.blockRequest({ url: 'https://telemetry.example.org/collect', resourceType: 'xhr', frame: { top: { url: 'https://news.example/' } } }),
    null,
  );
  settings.set('adblockMode', 'strict');
  assert.deepEqual(
    adblock.blockRequest({ url: 'https://telemetry.example.org/collect', resourceType: 'xhr', frame: { top: { url: 'https://news.example/' } } }),
    { cancel: true },
  );
});

// ---------------------------------------------------------------------------
// 9. Commands: Page-first Shortcut Priority & Arc Cmd+T Command Bar
// ---------------------------------------------------------------------------

test('commands yield Mod+F/K/S to page first and open command bar on newTab in Arc mode', () => {
  const { createCommands, PAGE_YIELDABLE } = require('../app/commands');
  assert.equal(PAGE_YIELDABLE.has('mod:f'), true);
  assert.equal(PAGE_YIELDABLE.has('mod:k'), true);
  assert.equal(PAGE_YIELDABLE.has('mod:s'), true);

  const settings = makeFakeSettings({ layoutMode: 'arc' });
  const calls = [];
  const ctx = {
    settings,
    windows: [],
    refreshAllWindows: () => calls.push('refreshAll'),
  };
  const commands = createCommands(ctx);
  const w = {
    appMode: false,
    focusOmnibox: (opts) => calls.push(['focusOmnibox', opts || null]),
    addTab: (opts) => calls.push(['addTab', opts]),
    layout: () => calls.push('layout'),
    ui: { focus: () => {}, send: (ch) => calls.push(['ui', ch]) },
  };

  // Page-first Mod+K from page input event yields to page instead of preventing default.
  const isMac = process.platform === 'darwin';
  let prevented = false;
  commands.handleInput(
    { preventDefault() { prevented = true; } },
    { type: 'keyDown', key: 'k', meta: isMac, control: !isMac, shift: false, alt: false },
    w,
    { fromPage: true },
  );
  assert.equal(prevented, false);
  assert.equal(calls.length, 0);

  // When page did NOT preventDefault, commands-preload forwards it to handleUnhandledFromPage.
  commands.handleUnhandledFromPage(
    { key: 's', metaKey: isMac, ctrlKey: !isMac, shiftKey: false, altKey: false },
    w,
  );
  assert.equal(settings.get('layoutMode'), 'chrome');
  commands.run.toggleSidebar(w);
  assert.equal(settings.get('layoutMode'), 'arc');

  // Cmd/Ctrl+T opens command bar in Arc mode, or murshid://newtab in Classic Chrome mode.
  calls.length = 0;
  commands.run.newTab(w);
  assert.deepEqual(calls[0], ['focusOmnibox', { commandBar: true }]);

  calls.length = 0;
  settings.set('layoutMode', 'chrome');
  commands.run.newTab(w);
  assert.deepEqual(calls[0], ['addTab', { url: 'murshid://newtab' }]);
});

// ---------------------------------------------------------------------------
// 10. Local MCP Server & Guardrails
// ---------------------------------------------------------------------------

test('mcp url/header guardrails and local Unix socket server enforce enablement and client approval', async (t) => {
  const dir = withTempDir(t);
  const { isAllowedAgentUrl, redactHeaders } = require('../app/mcp/tools');
  const { McpServer } = require('../app/mcp/server');

  assert.equal(isAllowedAgentUrl('https://example.com'), true);
  assert.equal(isAllowedAgentUrl('http://127.0.0.1:3000'), true);
  assert.equal(isAllowedAgentUrl('file:///etc/passwd'), false);
  assert.equal(isAllowedAgentUrl('chrome://settings'), false);
  assert.equal(isAllowedAgentUrl('murshid://settings'), false);
  assert.equal(isAllowedAgentUrl('chrome-extension://abc/x.html'), false);
  assert.deepEqual(redactHeaders({ 'Content-Type': 'application/json', Authorization: 'Bearer x', Cookie: 's=1' }), { 'Content-Type': 'application/json' });

  const settings = makeFakeSettings({ mcpEnabled: true });
  let approvalAnswer = false;
  const tabs = [
    { id: 101, url: 'https://example.com', title: 'Example', groupId: -1 },
    { id: 102, url: 'murshid://settings', title: 'Settings', groupId: -1 },
  ];
  const mainWin = {
    id: 1,
    incognito: false,
    appMode: false,
    tabs: [tabs[0], tabs[1]],
    activeTab: tabs[0],
    sesIsPersistent: () => true,
    getTab: (id) => mainWin.tabs.find((tab) => tab.id === id) || null,
  };
  const incogWin = {
    id: 2,
    incognito: true,
    appMode: false,
    tabs: [{ id: 999, url: 'https://secret.example', title: 'Secret' }],
    sesIsPersistent: () => false,
    getTab: (id) => incogWin.tabs.find((tab) => tab.id === id) || null,
  };
  const ctx = {
    userData: dir,
    settings,
    windows: [mainWin, incogWin],
    windowForTab: (id) => ctx.windows.find((w) => w.getTab(id)) || null,
    refreshAllWindows() {},
    lastFocusedWindow: () => mainWin,
  };

  const sockPath = process.platform === 'win32'
    ? `\\\\.\\pipe\\murshid-test-${process.pid}-${Date.now()}`
    : path.join(dir, 'mcp.sock');
  const server = new McpServer(ctx, {
    socketPath: sockPath,
    requestApproval: async () => approvalAnswer,
  });
  server.start();
  t.after(() => server.stop());
  await new Promise((r) => setTimeout(r, 40));

  const rpc = (clientName, messages) => new Promise((resolve, reject) => {
    const client = net.createConnection(sockPath, () => {
      for (const m of messages) client.write(`${JSON.stringify(m)}\n`);
    });
    let buf = '';
    const responses = [];
    client.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        responses.push(JSON.parse(line));
        if (responses.length === messages.length) {
          client.end();
          resolve(responses);
        }
      }
    });
    client.on('error', reject);
  });

  // Denied client cannot call tabs_list.
  const denied = await rpc('UntrustedBot', [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { clientInfo: { name: 'UntrustedBot' } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'tabs_list', arguments: {} } },
  ]);
  assert.equal(denied[0].result.serverInfo.name, 'murshid-mcp');
  assert.ok(denied[1].result.tools.some((tool) => tool.name === 'page_read'));
  assert.match(denied[2].error.message, /not allowed/i);

  // Approved client sees non-incognito tabs only, and cannot read murshid:// settings tab.
  approvalAnswer = true;
  const approved = await rpc('TrustedBot', [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { clientInfo: { name: 'TrustedBot' } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'tabs_list', arguments: {} } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'page_read', arguments: { tabId: 102 } } },
  ]);
  const listData = JSON.parse(approved[1].result.content[0].text);
  assert.equal(listData.tabs.some((tab) => tab.tabId === 999), false);
  assert.equal(listData.tabs.some((tab) => tab.tabId === 101), true);
  assert.equal(approved[2].result.isError, true);
  assert.match(approved[2].result.content[0].text, /Refused: agents cannot inspect/i);
});
