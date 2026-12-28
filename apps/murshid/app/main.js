'use strict';

// Murshid uses Electron's Chromium for tabs. WebBrain can also read approved
// sites in Blood Browser, with a separate opt-in for Chromium sessions.

const { app, BrowserWindow, clipboard, ipcMain, nativeImage, session, webContents: allWebContents } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { ElectronChromeExtensions } = require('electron-chrome-extensions');

if (process.argv.includes('--mcp')) {
  const { bridgeStdio, resolveSocketPath } = require('./mcp/stdio');
  try {
    bridgeStdio(resolveSocketPath(process.argv.slice(process.defaultApp ? 2 : 1)));
  } catch (error) {
    console.error('[murshid-mcp]', error.message);
    app.exit(1);
    return;
  }
}

const paths = require('./paths');
const { BloodBrowser, installation } = require('./blood');
const { openView, closeViews } = require('./blood/view');
const { Settings, SEARCH_ENGINES, LANGUAGES, searchQueryOf } = require('./settings');
const i18n = require('./i18n');
const { History } = require('./history');
const { Omnibox } = require('./omnibox');
const { OmniboxPrefs } = require('./omnibox-prefs');
const { MurshidWindow } = require('./window');
const { CrxBridge, extIdFromUrl } = require('./crx/bridge');
const { Downloads } = require('./downloads');
const { createCommands } = require('./commands');
const { installAppMenu, popupMainMenu, popupTabMenu, popupGroupMenu } = require('./menu');
const { showContextMenu } = require('./context-menu');
const { Companion, tightestRow } = require('./companion');
const { installPermissions } = require('./permissions');
const { registerSchemes, handleProtocol } = require('./protocol');
const { resolveInput } = require('./url');
const { urlsFromArgs } = require('./open-arguments');
const identity = require('./identity');
const { Adblock } = require('./adblock');
const { ProfilePrivacy } = require('./privacy');
const { HttpsOnlyPolicy } = require('./https-only');
const { TabSleepManager } = require('./tab-sleep');
const { SessionStore } = require('./session-store');
const { SpacesStore } = require('./spaces');
const { BoostsStore, ZAPPER_SCRIPT } = require('./boosts');
const { EaselsStore } = require('./easels');
const { McpServer } = require('./mcp/server');
const { Updates } = require('./updates');
const { ProfileController, focusProfile } = require('./profile-controller');
const { nativeConfig } = require('./profile-mcp');

const PERSISTENT_PARTITION = 'persist:murshid';
const TEMPORARY_PARTITION = 'murshid-temporary';
// The browser chrome loads each tab's favicon itself. Its own session is the
// default one, which keeps a cache and cookies in the profile, so while browser
// data is temporary it uses a session kept in memory instead.
const TEMPORARY_UI_PARTITION = 'murshid-temporary-ui';
const DEBUG = process.argv.includes('--murshid-devtools') || process.env.MURSHID_DEBUG === '1';

app.setName('Murshid');
if (process.env.MURSHID_PROFILE) app.setPath('userData', path.resolve(process.env.MURSHID_PROFILE));
// Select the data directory before Electron chooses its instance lock or opens Chromium.
let profiles;
if (!process.argv.includes('--mcp')) {
  try {
    profiles = new ProfileController();
  } catch (error) {
    console.error('[murshid] unable to open the selected profile:', error.message);
    app.exit(1);
    return;
  }
}
let reopenProfile = false;
if (process.platform === 'win32') app.setAppUserModelId('one.webbrain.murshid');
// A language picked in Settings also becomes Chromium's locale, so native menus
// and dialogs lay out right to left for Arabic and Persian. (On macOS the system
// language still decides those.) "Automatic" leaves Chromium on the system's.
const pickedLanguage = i18n.savedLanguage(app.getPath('userData'));
if (pickedLanguage) app.commandLine.appendSwitch('lang', pickedLanguage);
registerSchemes();

// Sites see Chrome's reduced user agent string; "Electron" in it gets some
// sign-in pages to refuse the browser. The client hints that name Murshid (or
// Google Chrome) are added in app/identity.js.
app.userAgentFallback = identity.userAgent(app.userAgentFallback);

let startupComplete = false;
const pendingUrls = [];
function openDestinations(urls) {
  if (!startupComplete) { pendingUrls.push(...urls); return; }
  if (!urls.length) return;
  const w = ctx.lastFocusedWindow() || ctx.createWindow({ empty: true });
  if (w.win.isMinimized()) w.win.restore();
  w.win.focus();
  urls.forEach((url) => w.addTab({ url }));
}
// macOS can deliver a system link to any running copy of the app. Keep
// external links with Default even if only a named profile is running.
// Explicit --profile-id launches still handle their own command-line URLs.
function openExternalDestination(url) {
  if (profiles && profiles.id !== 'default') {
    profiles.launch('default', [url]).catch(error => profiles.showError(error));
  } else {
    openDestinations([url]);
  }
}
app.on('open-url', (event, url) => {
  event.preventDefault();
  if (/^https?:/i.test(url)) openExternalDestination(url);
});
app.on('open-file', (event, file) => {
  event.preventDefault();
  if (/\.html?$/i.test(file)) openExternalDestination(pathToFileURL(path.resolve(file)).href);
});

if (!process.argv.includes('--mcp')) {
  if (!app.requestSingleInstanceLock({ switchProfile: Boolean(profiles.explicit) })) {
    app.quit();
  } else {
    app.on('second-instance', (_event, argv, _cwd, data) => {
      const urls = urlsFromArgs(argv);
      if (urls.length) openDestinations(urls);
      else if (startupComplete && data?.switchProfile) focusProfile(ctx);
      else if (startupComplete) (ctx.lastFocusedWindow() || ctx.createWindow({ empty: true })).addTab({});
    });
    app.whenReady().then(start).catch((error) => {
      console.error('[murshid] failed to start:', error);
      app.exit(1);
    });
  }
}

const ctx = {
  ses: null,
  uiPartition: undefined, // the browser chrome's session; undefined is the default session
  adblock: null,
  httpsOnly: null,
  extensions: null,
  crx: null,
  downloads: null,
  companion: null,
  updates: null,
  commands: null,
  settings: null,
  omniboxPrefs: null,
  spaces: null,
  boosts: null,
  easels: null,
  sessionStore: null,
  tabSleep: null,
  permissions: null,
  mcp: null,
  icon: null,
  userData: null,
  profile: null,
  windows: [],
  focusOrder: [],
  webBrainId: null,
  webBrain: null,
  incognitoSeq: 0,
  agentIdleTimers: new Map(),
  quitting: false,

  newTabUrl() {
    const override = this.webBrain?.manifest?.chrome_url_overrides?.newtab;
    return this.webBrainId && override ? `chrome-extension://${this.webBrainId}/${override}` : 'murshid://newtab/';
  },
  newTabUrls() {
    const list = ['murshid://newtab/', 'murshid://newtab'];
    const override = this.webBrain?.manifest?.chrome_url_overrides?.newtab;
    if (this.webBrainId && override) list.push(`chrome-extension://${this.webBrainId}/${override}`);
    return list;
  },
  webBrainInfo() {
    if (!this.webBrain) return { loaded: false, version: null, icon: null };
    if (this.webBrainIcon === undefined) {
      const icon = path.join(this.webBrain.path, 'icons', 'icon48.png');
      this.webBrainIcon = fs.existsSync(icon) ? pathToFileURL(icon).href : null;
    }
    return { loaded: true, version: this.webBrain.version, icon: this.webBrainIcon };
  },

  createIncognitoSession() {
    this.incognitoSeq += 1;
    const incSes = session.fromPartition(`murshid-incognito-${this.incognitoSeq}`);
    incSes.setUserAgent(app.userAgentFallback);
    identity.install(incSes, this.settings, this);
    this.adblock?.attachSession?.(incSes);
    handleProtocol(incSes, { incognito: true });
    incSes.registerPreloadScript({ id: 'murshid-pages', type: 'frame', filePath: path.join(__dirname, 'pages', 'preload.js') });
    incSes.registerPreloadScript({ id: 'murshid-commands', type: 'frame', filePath: path.join(__dirname, 'commands-preload.js') });
    installPermissions(this, { ses: incSes, persist: false });
    return incSes;
  },

  createWindow({ url, empty = false, bounds, incognito = false, appMode = false, spaceId = null } = {}) {
    const w = new MurshidWindow(this, { bounds, incognito, appMode, spaceId });
    this.windows.push(w);
    if (!incognito && !appMode) reopenProfile = true;
    this.focusOrder.unshift(w);
    if (!empty) w.addTab({ url: url || 'murshid://newtab' });
    return w;
  },
  lastFocusedWindow() {
    const focused = BrowserWindow.getFocusedWindow();
    const hit = focused && this.windows.find((w) => w.win === focused);
    return hit || this.focusOrder.find((w) => !w.win.isDestroyed()) || null;
  },
  onWindowFocused(w) {
    if (profiles?.store && !w.incognito) {
      try {
        this.profile = profiles.store.get(profiles.id);
        w.scheduleState();
      } catch (error) {
        console.warn('[murshid] could not refresh profile:', error.message);
      }
    }
    this.focusOrder = [w, ...this.focusOrder.filter((x) => x !== w)];
  },
  onWindowClosed(w) {
    this.windows = this.windows.filter((x) => x !== w);
    this.focusOrder = this.focusOrder.filter((x) => x !== w);
    this.scheduleSessionSave();
    if (!this.quitting && !this.windows.some(x => !x.incognito && !x.appMode)) reopenProfile = false;
    if (!this.windows.length && (process.platform !== 'darwin' || profiles?.id !== 'default')) app.quit();
  },
  windowForTab(tabId) {
    return this.windows.find((w) => w.tabs.some((t) => t.id === tabId)) || null;
  },
  windowsForTab(tabId) {
    const w = this.windowForTab(tabId);
    return w ? [w] : [];
  },
  windowForContents(wc) {
    if (!wc) return null;
    return this.windows.find((w) => w.ui === wc || w.tabs.some((t) => t.wc === wc)
      || w.omniPopup?.owns(wc) || w.peek?.owns(wc) || w.agentToast?.owns(wc)
      || [...w.panelViews.values()].some((p) => p.view.webContents === wc)) || null;
  },
  contextMenu(tab, params, contents) {
    showContextMenu(this, tab, params, contents);
  },
  refreshAllWindows() {
    this.windows.forEach((w) => w.scheduleState());
  },
  markAgentActivity(w, tab, { agentName = 'WebBrain', mutating = false } = {}) {
    if (!tab) return;
    tab.agentAttached = true;
    tab.agentName = agentName;
    if (mutating) {
      tab.agentMutating = true;
      clearTimeout(this.agentIdleTimers.get(tab.id));
      w?.showAgentToast?.({ agentName });
    }
    w?.scheduleState?.();
  },
  scheduleAgentIdleClear(w, tab) {
    if (!tab) return;
    clearTimeout(this.agentIdleTimers.get(tab.id));
    const timer = setTimeout(() => {
      this.agentIdleTimers.delete(tab.id);
      tab.agentMutating = false;
      const anyMutating = w?.tabs?.some((t) => t.agentMutating);
      if (!anyMutating) w?.hideAgentToast?.();
      w?.scheduleState?.();
    }, 3500);
    timer.unref?.();
    this.agentIdleTimers.set(tab.id, timer);
  },
  clearAgentActivity(w, tab) {
    if (!tab) return;
    clearTimeout(this.agentIdleTimers.get(tab.id));
    this.agentIdleTimers.delete(tab.id);
    tab.agentAttached = false;
    tab.agentMutating = false;
    tab.agentName = '';
    const anyMutating = w?.tabs?.some((t) => t.agentMutating);
    if (!anyMutating) w?.hideAgentToast?.();
    w?.scheduleState?.();
  },
  stopAllAgents() {
    this.blood?.stop();
    this.crx?.detachAllDebuggers?.();
    this.mcp?.abortActive?.();
    for (const timer of this.agentIdleTimers.values()) clearTimeout(timer);
    this.agentIdleTimers.clear();
    for (const w of this.windows) {
      for (const tab of w.tabs) {
        tab.agentAttached = false;
        tab.agentMutating = false;
        tab.agentName = '';
      }
      w.hideAgentToast?.();
      w.scheduleState();
    }
  },
  async clearSiteCookies(tab) {
    if (!tab || !/^https?:/i.test(tab.url || '')) return false;
    let origin = '';
    try { origin = new URL(tab.url).origin; } catch { return false; }
    const ses = tab.owner?.session?.() || this.ses;
    try {
      await ses.clearStorageData({ origin });
      if (!tab.wc?.isDestroyed?.()) tab.reload(true);
      return true;
    } catch (error) {
      console.warn('[murshid] could not clear site data:', error.message);
      return false;
    }
  },
  async zapElementInTab(w, tab) {
    if (!tab || w?.incognito || !/^https?:/i.test(tab.url || '') || tab.wc?.isDestroyed?.()) return null;
    try {
      tab.wc.focus();
      const res = await tab.wc.executeJavaScript(ZAPPER_SCRIPT);
      if (res?.selector) {
        this.boosts?.addZapped(tab.url, res.selector);
        const css = this.boosts?.cssFor(tab.url);
        if (css) await tab.wc.insertCSS(css, { cssOrigin: 'user' }).catch(() => {});
        w?.scheduleState();
        return res.selector;
      }
    } catch {}
    return null;
  },
  scheduleSessionSave() {
    if (this.quitting || !startupComplete) return;
    this.sessionStore?.scheduleSave(this.windows);
  },
  /** The site in this tab whose ads Murshid blocks or allows, with the choice; null when it filters nothing there. */
  adblockSite(tab) {
    // Per-site exceptions are saved in the normal profile.
    if (tab?.owner?.incognito) return null;
    const site = this.adblock?.enabled ? this.adblock.siteOf(tab?.url) : null;
    return site ? { site, allowed: this.adblock.isAllowed(site) } : null;
  },
  /** Allows ads on the tab's site, or blocks them again, and reloads it (the toolbar shield, the ⋮ menu). */
  toggleAdblock(tab) {
    const current = this.adblockSite(tab);
    if (!current) return;
    this.adblock.setAllowed(current.site, !current.allowed);
    if (!tab.wc.isDestroyed()) tab.reload();
  },
  sendExtensionCommand(w, name) {
    if (!this.webBrainId || !w?.activeTab) return;
    const details = this.extensions.ctx?.store?.tabDetailsCache?.get(w.activeTab.id);
    this.extensions.ctx?.router?.sendEvent(this.webBrainId, 'commands.onCommand', name, details);
  },
  rememberSession() {
    this.scheduleSessionSave();
  },
  quit() {
    this.quitting = true;
    this.sessionStore?.flush(this.windows);
    app.quit();
  },
};

async function start() {
  ctx.userData = app.getPath('userData');
  i18n.setLocale(i18n.resolve(pickedLanguage, app.getLocale(), app.getPreferredSystemLanguages()));
  i18n.setFrameLocale(app.getLocale());
  if (!await profiles.start(urlsFromArgs(process.argv).length || pendingUrls.length, pendingUrls)) {
    app.quit();
    return;
  }
  ctx.profile = profiles.current;
  ctx.settings = new Settings();
  const persist = ctx.settings.get('persistBrowserSession') !== false;
  // The browser chrome and murshid:// pages ask for their strings from their
  // preloads, before anything is drawn.
  ipcMain.on('murshid-i18n', (event) => { event.returnValue = i18n.bundle(); });
  ctx.history = new History({ searchQueryOf, persist });
  ctx.omniboxPrefs = new OmniboxPrefs({ userData: ctx.userData, persist });
  ctx.spaces = new SpacesStore({ userData: ctx.userData, persist });
  ctx.boosts = new BoostsStore({ userData: ctx.userData, persist });
  ctx.easels = new EaselsStore({ userData: ctx.userData, persist });
  ctx.httpsOnly = new HttpsOnlyPolicy({ settings: ctx.settings });
  ctx.icon = nativeImage.createFromPath(paths.appIcon());
  if (ctx.icon.isEmpty()) ctx.icon = undefined;

  const ses = session.fromPartition(persist ? PERSISTENT_PARTITION : TEMPORARY_PARTITION);
  ctx.ses = ses;
  ctx.privacy = new ProfilePrivacy(ctx.settings, ses);
  ctx.blood = new BloodBrowser({
    session: ses,
    settings: ctx.settings,
    engine: ses.isPersistent() ? installation(app.isPackaged ? process.resourcesPath : null) : null,
    onActivity: () => ctx.refreshAllWindows(),
  });
  if (!ses.isPersistent()) ctx.uiPartition = TEMPORARY_UI_PARTITION;
  ses.setUserAgent(app.userAgentFallback);
  ctx.adblock = new Adblock({ settings: ctx.settings, userData: ctx.userData });
  identity.install(ses, ctx.settings, ctx);
  ctx.adblock.install(ses);
  ctx.settings.on('changed', (key) => {
    if (['adblock', 'adblockAllowedSites', 'adblockMode', 'layoutMode', 'layoutChosen', 'sidebarCollapsed', 'httpsOnly'].includes(key)) {
      ctx.refreshAllWindows();
      if (key === 'layoutMode' || key === 'sidebarCollapsed') {
        ctx.windows.forEach((w) => w.layout());
      }
    }
    if (key === 'mcpEnabled') ctx.mcp?.sync();
  });
  handleProtocol(ses);

  // Order matters: Murshid's "pre" preload adds APIs before
  // electron-chrome-extensions freezes `chrome`; the "post" one patches after.
  ses.registerPreloadScript({ id: 'murshid-crx-pre-frame', type: 'frame', filePath: path.join(__dirname, 'crx', 'preload-pre.js') });
  ses.registerPreloadScript({ id: 'murshid-crx-pre-sw', type: 'service-worker', filePath: path.join(__dirname, 'crx', 'preload-pre.js') });

  ctx.extensions = new ElectronChromeExtensions({
    license: 'GPL-3.0',
    session: ses,
    createTab: async (details) => {
      let w = typeof details.windowId === 'number' ? ctx.windows.find((x) => x.id === details.windowId) : null;
      w = w || ctx.lastFocusedWindow() || ctx.createWindow({ empty: true });
      const tab = w.addTab({ url: details.url || 'murshid://newtab', active: details.active !== false, index: details.index });
      return [tab.wc, w.win];
    },
    selectTab: (wc) => {
      const w = ctx.windowForTab(wc.id);
      const tab = w?.getTab(wc.id);
      if (tab && w.registeringTab !== tab && w.activeTab !== tab) w.selectTab(tab);
    },
    removeTab: (wc) => {
      const w = ctx.windowForTab(wc.id);
      const tab = w?.getTab(wc.id);
      if (tab && !wc.isDestroyed()) w.closeTab(tab);
    },
    createWindow: async (details) => {
      const urls = [].concat(details.url || []);
      const w = ctx.createWindow({ url: urls[0], empty: false });
      urls.slice(1).forEach((url) => w.addTab({ url, active: false }));
      return w.win;
    },
    removeWindow: (browserWindow) => {
      if (!browserWindow.isDestroyed()) browserWindow.close();
    },
    assignTabDetails: (details, wc) => {
      if (!ctx.crx) return;
      let groupId = -1;
      for (const group of ctx.crx.groups.values()) if (group.tabIds.has(wc.id)) groupId = group.id;
      details.groupId = groupId;
    },
  });

  ses.registerPreloadScript({ id: 'murshid-crx-post-frame', type: 'frame', filePath: path.join(__dirname, 'crx', 'preload-post.js') });
  ses.registerPreloadScript({ id: 'murshid-crx-post-sw', type: 'service-worker', filePath: path.join(__dirname, 'crx', 'preload-post.js') });
  ses.registerPreloadScript({ id: 'murshid-pages', type: 'frame', filePath: path.join(__dirname, 'pages', 'preload.js') });
  ses.registerPreloadScript({ id: 'murshid-commands', type: 'frame', filePath: path.join(__dirname, 'commands-preload.js') });

  ctx.crx = new CrxBridge(ctx);
  ctx.omnibox = new Omnibox(ctx);
  ctx.downloads = new Downloads(ctx);
  ctx.downloads.on('update', () => ctx.refreshAllWindows());
  ctx.commands = createCommands(ctx);
  ctx.companion = new Companion(ctx);
  ctx.sessionStore = new SessionStore({
    userData: ctx.userData,
    persist,
    newTabUrls: () => ctx.newTabUrls(),
    groupsOfWindow: (w) => ctx.crx?.groupsForWindow?.(w.id) || [],
  });
  ctx.tabSleep = new TabSleepManager({
    enabled: () => ctx.settings.get('tabSleeping') !== false,
    getWindows: () => ctx.windows,
    onFreeze: (tab) => tab.sleep(),
    onDiscard: (tab) => tab.discard(),
  });
  ctx.tabSleep.start();
  const archiveTimer = setInterval(() => {
    if (ctx.settings.get('layoutMode') !== 'arc') return;
    const expired = ctx.spaces.collectExpiredTodayTabs(ctx.windows);
    for (const { win, tab } of expired) win.closeTab(tab);
  }, 15 * 60 * 1000);
  archiveTimer.unref?.();

  ctx.mcp = new McpServer(ctx);
  const { autoUpdater, shell } = require('electron');
  ctx.updates = new Updates({ version: app.getVersion(), packaged: app.isPackaged,
    nativeUpdater: autoUpdater, openExternal: url => shell.openExternal(url) });
  ctx.updates.on('change', () => ctx.refreshAllWindows());
  autoUpdater.on('before-quit-for-update', () => {
    ctx.quitting = true;
    ctx.settings?.flush();
    ctx.history?.flush();
    ctx.sessionStore?.flush(ctx.windows);
  });
  installPermissions(ctx);
  installAppMenu(ctx);
  installPageActionIpc();
  installUiIpc();
  installPageIpc();
  installLogging(ses);

  // Electron only supports extensions in persistent sessions.
  if (persist) await loadWebBrain(ses);
  if (ctx.webBrainId) await Promise.race([ctx.crx.defaultsReady, new Promise((r) => setTimeout(r, 2500))]);

  const urls = [...urlsFromArgs(process.argv), ...pendingUrls.splice(0)];
  if (!ctx.windows.length && !urls.length && persist && ctx.settings.get('restoreLastSession')) {
    restoreSavedSession();
  }
  if (!ctx.windows.length) {
    const w = ctx.createWindow({ url: urls[0] });
    urls.slice(1).forEach((url) => w.addTab({ url, active: false }));
  } else if (urls.length) {
    // WebBrain's first-run page or restored session already opened a window.
    const w = ctx.windows[0];
    urls.forEach((url) => w.addTab({ url }));
  }
  startupComplete = true;
  openDestinations(pendingUrls.splice(0));

  ctx.mcp.sync();
  ctx.companion.ensureRunning().catch(() => {});
  ctx.companion.startQuotaLoop();
  if (app.isPackaged && ctx.settings.get('checkUpdates') !== false) ctx.updates.start();

  app.on('activate', () => {
    if (!ctx.windows.length) ctx.createWindow({});
  });
}

function restoreSavedSession() {
  const saved = ctx.sessionStore?.load();
  if (!saved?.windows?.length) return false;
  for (const winData of saved.windows) {
    const w = ctx.createWindow({ empty: true, bounds: winData.bounds || undefined });
    const groupMap = new Map();
    const activeIdx = Math.max(0, Math.min(winData.activeIndex || 0, winData.tabs.length - 1));
    winData.tabs.forEach((t, idx) => {
      const isActive = idx === activeIdx;
      const tab = w.addTab({
        url: t.url || 'murshid://newtab',
        active: isActive,
        spaceId: t.spaceId || undefined,
        discarded: !isActive,
        title: t.title || '',
      });
      if (t.groupKey && !w.incognito && ctx.crx) {
        if (!groupMap.has(t.groupKey)) {
          const meta = (winData.groups || []).find((g) => g.key === t.groupKey);
          const gid = ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { tabIds: [tab.id] });
          if (meta) {
            ctx.crx.handlers['tabGroups.update'].call(ctx.crx, {}, gid, {
              title: meta.title || '',
              color: meta.color || 'grey',
              collapsed: Boolean(meta.collapsed),
            });
          }
          groupMap.set(t.groupKey, gid);
        } else {
          ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { groupId: groupMap.get(t.groupKey), tabIds: [tab.id] });
        }
      }
    });
  }
  return true;
}

function installPageActionIpc() {
  ipcMain.on('murshid-page-action', (event, payload) => {
    const w = ctx.windowForContents(event.sender);
    const tab = w?.tabs.find((t) => t.wc === event.sender) || null;
    if (!w || !payload) return;
    if (payload.type === 'peek' && /^https?:/i.test(payload.url || '')) {
      w.openPeek(payload.url);
    } else if (payload.type === 'unhandled-shortcut') {
      ctx.commands.handleUnhandledFromPage(payload, w);
    } else if (payload.type === 'dirty-input' && tab) {
      tab.hasDirtyInput = true;
    }
  });
}

async function loadWebBrain(ses) {
  const dir = paths.webBrainExtensionDir();
  if (!dir) {
    console.warn('[murshid] WebBrain extension not found; starting without it.');
    return;
  }
  try {
    const extension = await ses.extensions.loadExtension(dir, { allowFileAccess: true });
    ctx.webBrainId = extension.id;
    ctx.webBrain = extension;
    console.log(`[murshid] WebBrain ${extension.version} loaded as ${extension.id} from ${dir}`);
  } catch (error) {
    console.error('[murshid] could not load WebBrain:', error);
  }
}

function installLogging(ses) {
  const logDir = path.join(ctx.userData, 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  const logFile = path.join(logDir, 'extensions.log');
  const stream = fs.createWriteStream(logFile, { flags: 'w' });
  const levelName = (level) => (typeof level === 'string' ? level : ['debug', 'info', 'warning', 'error'][level] || String(level));
  ses.serviceWorkers.on('console-message', (_event, details) => {
    const level = levelName(details.level);
    // electron-chrome-extensions logs every API call at info level; keep warnings and errors.
    if (!DEBUG && (level === 'debug' || level === 'info' || level === 'log')) return;
    const line = `[sw ${level}] ${details.message} (${details.sourceUrl || ''}:${details.lineNumber || ''})`;
    stream.write(`${new Date().toISOString()} ${line}\n`);
    if (DEBUG) console.log(line);
  });
  app.on('web-contents-created', (_event, wc) => {
    if (wc.session !== ses) return;
    wc.on('console-message', (details) => {
      let url = '';
      try { url = wc.getURL(); } catch {}
      if (!url.startsWith('chrome-extension://')) return;
      const level = levelName(details.level);
      if (!DEBUG && level !== 'warning' && level !== 'error') return;
      stream.write(`${new Date().toISOString()} [page ${level}] ${details.message} (${details.sourceId || url}:${details.lineNumber || ''})\n`);
    });
    wc.on('preload-error', (_e, preloadPath, error) => {
      stream.write(`${new Date().toISOString()} [preload-error] ${preloadPath}: ${error?.stack || error}\n`);
    });
  });
}

// ------------------------------------------------------------------- chrome UI IPC

// Internal pages cannot navigate to a private extension resource themselves.
// Resolve the bundled page here, never accept a target URL from the caller.
function continueFromChrome(w) {
  if (w.incognito || w.appMode || !ctx.webBrainId) return;
  const url = `chrome-extension://${ctx.webBrainId}/src/ui/murshid.html?receive=${i18n.locale()}`;
  const existing = w.tabs.find(t => t.spaceId === w.activeSpaceId && t.url === url);
  if (existing) w.selectTab(existing);
  else w.addTab({ url });
}

function installUiIpc() {
  const windowOf = (sender) => ctx.windows.find((w) => w.ui === sender
    || w.shield?.webContents === sender
    || w.omniPopup?.owns(sender)
    || w.peek?.owns(sender)
    || w.agentToast?.owns(sender));
  ipcMain.handle('murshid-ui', async (event, command, ...args) => {
    const w = windowOf(event.sender);
    if (!w) return null;
    const tab = w.activeTab;
    const spaces = w.spaces;
    const byId = (id) => w.getTab(Number(id));
    switch (command) {
      case 'ready':
        w.uiReady = true;
        w.pushState();
        if (w.focusOmniboxWhenReady) {
          w.focusOmnibox(w.focusOmniboxWhenReady);
          w.focusOmniboxWhenReady = null;
        }
        return { searchEngine: SEARCH_ENGINES[ctx.settings.get('searchEngine')]?.name };
      case 'layout':
        w.setChromeHeight(args[0]);
        return null;
      case 'profiles-menu':
        if (event.sender === w.ui && !w.incognito) profiles.menu(ctx, w);
        return null;
      case 'newTab':
        w.addTab({});
        return null;
      case 'closeTab':
        w.closeTab(byId(args[0]));
        return null;
      case 'selectTab':
        w.selectTab(byId(args[0]));
        return null;
      case 'moveTab':
        w.moveTab(byId(args[0]), Number(args[1]));
        return null;
      case 'mute': {
        const t = byId(args[0]);
        if (t) t.wc.setAudioMuted(!t.wc.isAudioMuted());
        w.scheduleState();
        return null;
      }
      case 'navigate': {
        // kind: 'input' (typed text), 'url' (a suggestion's address) or 'search' (a query).
        const [text, options] = args;
        const raw = String(text || '');
        const url = options?.kind === 'search'
          ? ctx.settings.searchUrl(raw.trim())
          : resolveInput(raw, (q) => ctx.settings.searchUrl(q));
        w.omniPopup.hide();
        if (options?.newTab || !tab) {
          w.addTab({ url, after: tab || undefined }).typedPending = true;
          return null;
        }
        tab.typedPending = true; // the visit this starts counts as typed in history
        tab.load(url, { fromAddressBar: true });
        // Acknowledge this submission in the state that carries its destination.
        w.pushState({ addressSubmissionId: options?.submissionId });
        tab.wc.focus();
        return null;
      }
      case 'suggest':
        return ctx.omnibox.suggest(w, args[0], args[1] || {});
      case 'recordOmniboxPick':
        if (!w.incognito && args[0]) ctx.omniboxPrefs?.record(String(args[0]));
        return null;
      case 'runAction': {
        const actionId = String(args[0] || '');
        w.omniPopup.hide();
        const c = ctx.commands.run;
        const map = {
          'new-tab': () => c.newTab(w),
          'new-incognito': () => c.newIncognito(),
          'switch-layout': () => c.switchLayout(w),
          'toggle-sidebar': () => c.toggleSidebar(w),
          'toggle-webbrain': () => c.webBrain(w),
          'open-webbrain': () => { if (!w.visiblePanelKey) c.webBrain(w); },
          settings: () => c.settings(w),
          updates: () => c.updates(w),
          about: () => c.about(w),
          'reopen-tab': () => c.reopenTab(w),
          'new-group': () => c.newGroup(w),
          devtools: () => c.devTools(w),
          'toggle-https-only': () => c.toggleHttpsOnly(),
          'sleep-tab': () => c.sleepTab(w),
          'mute-tab': () => { if (tab) { tab.wc.setAudioMuted(!tab.wc.isAudioMuted()); w.scheduleState(); } },
          'app-window': () => c.openAsApp(w),
          'boost-site': () => c.boostSite(w),
          'clear-site-cookies': () => c.clearSiteCookies(w),
          'toggle-site-adblock': () => ctx.toggleAdblock(tab),
          'new-easel': () => c.newEasel(w),
        };
        map[actionId]?.();
        return null;
      }
      case 'askWebBrain': {
        const { prompt, mode } = args[0] || {};
        w.omniPopup.hide();
        return ctx.crx.askWebBrainPrompt(w, prompt, { mode });
      }
      case 'fromChrome':
        if (event.sender === w.ui && event.senderFrame === w.ui.mainFrame) continueFromChrome(w);
        return null;
      case 'chooseLayout': {
        const mode = args[0] === 'arc' ? 'arc' : 'chrome';
        ctx.settings.set('layoutMode', mode);
        ctx.settings.set('layoutChosen', true);
        ctx.settings.flush();
        ctx.refreshAllWindows();
        ctx.windows.forEach((win) => win.layout());
        return mode;
      }
      case 'toggleSidebar':
        ctx.commands.run.toggleSidebar(w);
        return null;
      case 'sidebarResizeStart':
        startPanelDrag(w);
        return null;
      case 'sidebarResize':
        w.resizeSidebar(Number(args[0]));
        return null;
      case 'sidebarResizeEnd':
        endPanelDrag(w);
        return null;
      case 'selectSpace':
        w.selectSpace(String(args[0] || ''));
        return null;
      case 'createSpace': {
        const sp = spaces?.createSpace(args[0] || {});
        if (sp) {
          w.selectSpace(sp.id);
          ctx.refreshAllWindows();
        }
        return sp || null;
      }
      case 'updateSpace':
        spaces?.updateSpace(String(args[0] || ''), args[1] || {});
        ctx.refreshAllWindows();
        return null;
      case 'removeSpace':
        if (spaces?.removeSpace(String(args[0] || ''))) {
          for (const other of ctx.windows) {
            if (other.spaces !== spaces) continue;
            if (other.activeSpaceId === args[0]) other.activeSpaceId = spaces.data.activeSpaceId;
            for (const t of other.tabs) {
              if (t.spaceId === args[0]) t.spaceId = spaces.data.activeSpaceId;
            }
          }
          ctx.scheduleSessionSave();
          ctx.refreshAllWindows();
        }
        return null;
      case 'openPinned': {
        const [pinId, opts] = args;
        const pin = spaces?.data.pinned.find((p) => p.id === pinId);
        if (!pin) return null;
        const existing = w.tabs.find((t) => t.spaceId === pin.spaceId && (t.url === pin.url || t.url === pin.homeUrl));
        if (existing) {
          w.selectTab(existing);
          if (opts?.reset && existing.url !== pin.homeUrl) existing.load(pin.homeUrl);
        } else {
          w.addTab({ url: opts?.reset ? pin.homeUrl : pin.url, spaceId: pin.spaceId });
        }
        return null;
      }
      case 'pinActiveTab':
        if (tab && /^https?:/i.test(tab.url || '')) {
          spaces?.pinTab({ spaceId: tab.spaceId, url: tab.url, title: tab.title, favicon: tab.favicon, folderId: args[0] || null });
          ctx.refreshAllWindows();
        }
        return null;
      case 'unpinTab':
        spaces?.unpinTab(String(args[0] || ''));
        ctx.refreshAllWindows();
        return null;
      case 'createFolder':
        spaces?.createFolder({ spaceId: w.activeSpaceId, title: String(args[0] || 'Folder') });
        ctx.refreshAllWindows();
        return null;
      case 'toggleFolder': {
        const fld = spaces?.data.folders.find((f) => f.id === args[0]);
        if (fld) {
          spaces.updateFolder(fld.id, { collapsed: !fld.collapsed });
          ctx.refreshAllWindows();
        }
        return null;
      }
      case 'removeFolder':
        spaces?.removeFolder(String(args[0] || ''));
        ctx.refreshAllWindows();
        return null;
      case 'addFavorite':
        if (tab && /^https?:/i.test(tab.url || '')) {
          spaces?.addFavorite({ spaceId: tab.spaceId, url: tab.url, title: tab.title, favicon: tab.favicon });
          ctx.refreshAllWindows();
        }
        return null;
      case 'removeFavorite':
        spaces?.removeFavorite(String(args[0] || ''));
        ctx.refreshAllWindows();
        return null;
      case 'restoreArchived': {
        const id = String(args[0] || '');
        const entry = spaces?.getArchive().find((a) => a.id === id);
        if (entry) {
          w.addTab({ url: entry.url, spaceId: entry.spaceId || w.activeSpaceId });
          spaces.removeArchived(id);
          ctx.refreshAllWindows();
        }
        return null;
      }
      case 'clearToday': {
        const spaceId = w.activeSpaceId;
        const targets = w.tabs.filter((t) => t.spaceId === spaceId && t !== w.activeTab);
        for (const t of targets) await w.closeTab(t);
        return null;
      }
      case 'groupMenu': {
        const groupId = Number(args[0]);
        const group = ctx.crx?.groupsForWindow(w.id).find((g) => g.id === groupId);
        if (group) popupGroupMenu(ctx, w, group, args[1] || { x: 0, y: 0 });
        return null;
      }
      case 'toggleGroupCollapse': {
        const groupId = Number(args[0]);
        const group = ctx.crx?.groupsForWindow(w.id).find((g) => g.id === groupId);
        if (group) ctx.crx.updateGroup(groupId, { collapsed: !group.collapsed });
        return null;
      }
      case 'peekClose':
        w.peek.close();
        return null;
      case 'peekPromote':
        w.peek.promoteToTab();
        return null;
      case 'stopAgents':
        ctx.stopAllAgents();
        return null;
      case 'bloodView':
        if (w.ui === event.sender && event.senderFrame === event.sender.mainFrame && tab?.id === args[0]) openView(ctx, tab);
        return null;
      case 'stopResearch':
        if (w.ui === event.sender && !w.incognito) ctx.blood.stop();
        return null;
      case 'resolvePermission':
        return w.resolvePermissionPrompt(args[0], args[1]);
      case 'siteMenu': {
        if (!tab || tab.pendingAddress || !/^https?:/i.test(tab.url || '')) return null;
        if (w.ui !== event.sender || event.senderFrame !== w.ui.mainFrame) return null;
        const { Menu } = require('electron');
        const { hostname: host, origin } = new URL(tab.url);
        const perms = w.incognito ? [] : ctx.permissions?.listForOrigin(origin) || [];
        const adblock = ctx.adblockSite(tab);
        const privacy = ctx.privacy;
        const ses = w.session();
        const scope = privacy.scope(ses, origin);
        const change = (action) => {
          if (w.activeTab !== tab || tab.pendingAddress || tab.wc.isDestroyed() || URL.parse(tab.wc.getURL())?.origin !== origin) return;
          privacy.change(ses, action, origin);
          ctx.refreshAllWindows();
        };
        const items = [
          {
            label: i18n.t('page.settings.privacyHeading') + ' · ' + i18n.t(`privacy.${privacy.effective(ses, origin)}`),
            submenu: [
              { label: origin, enabled: false },
              ...(scope && privacy.level !== 'standard' ? [
                { label: 'WebRTC · ' + i18n.t(`privacy.${privacy.level}`), enabled: false },
              ] : []),
              ...['temporary', 'saved'].filter(key => key !== 'saved' || privacy.canSave(ses)).map(key => ({
                label: i18n.t(`privacy.${key}`), type: 'checkbox', checked: scope === key,
                click: () => change(scope === key ? 'remove' : key),
              })),
              { label: i18n.t('mac.settings'), click: () => w.addTab({ url: 'murshid://settings/#privacy' }) },
            ],
          },
          ...(adblock ? [{
            label: i18n.t('menu.blockAds', { host: adblock.site }),
            type: 'checkbox',
            checked: !adblock.allowed,
            click: () => ctx.toggleAdblock(tab),
          }] : []),
          { label: i18n.t('menu.clearCookies', { host }), click: () => ctx.commands.run.clearSiteCookies(w) },
          ...(!w.incognito ? [
            { label: i18n.t('menu.boostSite'), click: () => ctx.commands.run.boostSite(w) },
            { label: i18n.t('menu.zapElement'), click: () => ctx.commands.run.zapElement(w) },
            { label: i18n.t('menu.openAsApp'), click: () => ctx.commands.run.openAsApp(w) },
          ] : []),
          ...(perms.length ? [
            { type: 'separator' },
            { label: i18n.t('site.resetPermissions'), click: () => ctx.permissions.resetOrigin(origin) },
          ] : []),
        ];
        Menu.buildFromTemplate(items).popup({ window: w.win, x: Math.round(args[0]?.x || 0), y: Math.round(args[0]?.y || 0) });
        return null;
      }
      case 'boostSite':
        ctx.commands.run.boostSite(w);
        return null;
      case 'newEasel':
        ctx.commands.run.newEasel(w);
        return null;
      case 'omniboxFocus':
        w.omniPopup.ensure(); // load the list's page before the first keystroke
        return null;
      case 'omniboxBlur':
        // The address bar lost focus. If it went to the suggestion list (a click
        // there), keep editing; the list hands focus back or picks a row.
        if (w.omniPopup.isFocused()) return true;
        w.omniPopup.hide();
        return false;
      case 'popupRender':
        w.omniPopup.show(args[0] || {});
        return null;
      case 'popupHide':
        w.omniPopup.hide();
        return null;
      case 'popupPick':
        w.ui.send('murshid:popup-pick', { index: Number(args[0]) || 0, newTab: Boolean(args[1]?.newTab) });
        return null;
      case 'popupRefocus':
        w.ui.focus();
        w.ui.send('murshid:omnibox-refocus');
        return null;
      case 'switchToTab': {
        const id = Number(args[0]);
        const target = ctx.windowForTab(id);
        const t = target?.getTab(id);
        w.omniPopup.hide();
        if (!t) return false;
        target.selectTab(t);
        if (target !== w) target.win.focus();
        return true;
      }
      case 'historyRemove': {
        const { url, query } = args[0] || {};
        return ctx.history.remove({ url: url ? String(url) : undefined, query: query ? String(query) : undefined });
      }
      case 'back': return ctx.commands.run.back(w);
      case 'forward': return ctx.commands.run.forward(w);
      case 'reload': return ctx.commands.run.reload(w);
      case 'stop': return ctx.commands.run.stop(w);
      case 'home': return ctx.commands.run.home(w);
      case 'webBrain':
        ctx.crx.togglePanelForActiveTab(w);
        return null;
      case 'adblockSite':
        ctx.toggleAdblock(tab);
        return null;
      case 'panelClose':
        ctx.crx.closePanelInWindow(w);
        return null;
      case 'panelResizeStart':
        startPanelDrag(w);
        return null;
      case 'panelResize':
        w.resizePanel(Number(args[0]));
        return null;
      case 'panelResizeEnd':
        endPanelDrag(w);
        return null;
      case 'updates':
        ctx.commands.run.updates(w);
        return null;
      case 'mainMenu':
        popupMainMenu(ctx, w, args[0] || { x: 0, y: 0 });
        return null;
      case 'tabMenu': {
        const t = byId(args[0]);
        if (t) popupTabMenu(ctx, w, t, args[1] || { x: 0, y: 0 });
        return null;
      }
      case 'downloadsMenu':
        popupDownloadsMenu(w, args[0] || { x: 0, y: 0 });
        return null;
      case 'quotaMenu':
        popupQuotaMenu(ctx, w, args[0] || { x: 0, y: 0 });
        return null;
      case 'find': {
        const [text, options] = args;
        if (!tab) return null;
        if (!text) {
          tab.wc.stopFindInPage('clearSelection');
          return null;
        }
        tab.wc.findInPage(String(text), { forward: options?.forward !== false, findNext: Boolean(options?.findNext), matchCase: false });
        return null;
      }
      case 'findStop': {
        const options = args[1] || {};
        const findTab = options.tabId == null ? tab : byId(options.tabId);
        findTab?.wc.stopFindInPage(args[0] === 'activate' ? 'activateSelection' : 'clearSelection');
        if (options.focusContent !== false) findTab?.wc.focus();
        return null;
      }
      case 'focusContent':
        tab?.wc.focus();
        return null;
      case 'windowControl':
        if (args[0] === 'minimize') w.win.minimize();
        else if (args[0] === 'maximize') (w.win.isMaximized() ? w.win.unmaximize() : w.win.maximize());
        else if (args[0] === 'close') w.win.close();
        return null;
      default:
        return null;
    }
  });
}

function startPanelDrag(w) {
  const { WebContentsView } = require('electron');
  if (w.shield) return;
  const shield = new WebContentsView({
    webPreferences: { preload: path.join(__dirname, 'ui', 'preload.js'), contextIsolation: true, sandbox: true },
  });
  shield.setBackgroundColor('#00000000');
  const { width, height } = w.win.getContentBounds();
  shield.setBounds({ x: 0, y: 0, width, height });
  w.win.contentView.addChildView(shield);
  shield.webContents.loadFile(path.join(__dirname, 'ui', 'shield.html'));
  shield.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape') {
      event.preventDefault();
      endPanelDrag(w);
    }
  });
  w.shield = shield;
}

function endPanelDrag(w) {
  const shield = w.shield;
  if (!shield) return;
  w.shield = null;
  try { w.win.contentView.removeChildView(shield); } catch {}
  try { shield.webContents.close(); } catch {}
}

function popupDownloadsMenu(w, { x, y }) {
  const { Menu, shell } = require('electron');
  const summary = ctx.downloads.summary();
  const items = summary.recent.map((d) => {
    const resumable = d.state === 'interrupted' && d.canResume;
    const status = d.state === 'in_progress'
      ? (d.progress !== null ? i18n.percent(Math.round(d.progress * 100)) : i18n.t('downloads.downloading'))
      : d.state === 'complete' ? '' : resumable ? i18n.t('downloads.interrupted') : i18n.t('downloads.failed');
    return {
      label: status ? i18n.t('downloads.status', { name: d.name, status }) : d.name,
      submenu: [
        { label: i18n.t('downloads.open'), enabled: d.state === 'complete', click: () => ctx.downloads.open(d.id).catch(() => {}) },
        { label: i18n.t('downloads.showInFolder'), enabled: d.state !== 'in_progress', click: () => ctx.downloads.show(d.id) },
        { label: i18n.t(d.paused || resumable ? 'downloads.resume' : 'downloads.pause'), visible: d.state === 'in_progress' || resumable, click: () => ctx.downloads.control(d.id, d.paused || resumable ? 'resume' : 'pause') },
        { label: i18n.t('downloads.cancel'), visible: d.state === 'in_progress' || resumable, click: () => ctx.downloads.control(d.id, 'cancel') },
      ],
    };
  });
  if (!items.length) items.push({ label: i18n.t('downloads.none'), enabled: false });
  items.push({ type: 'separator' }, { label: i18n.t('downloads.openFolder'), click: () => shell.openPath(ctx.downloads.folder()) });
  Menu.buildFromTemplate(items).popup({ window: w.win, x: Math.round(x), y: Math.round(y) });
}

/** Compact "2h 05m", "45m", "3d" until a quota window resets. */
function untilText(resetAt) {
  if (!resetAt) return '';
  const ms = new Date(resetAt).getTime() - Date.now();
  if (!(ms > 0)) return '';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h >= 48) return `${Math.floor(h / 24)}d`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${Math.max(1, m)}m`;
}

/** The toolbar's quota button: one row per subscription, each window below
 * it, plus WebBrain Compass, the cloud service, as its own row. */
function popupQuotaMenu(ctx, w, { x, y }) {
  const { Menu, shell } = require('electron');
  const companion = ctx.companion;
  const summary = companion.summary;
  const items = [];
  if (!companion.running) {
    items.push({ label: i18n.t('quota.notRunning'), enabled: false });
    items.push({
      label: i18n.t(companion.found ? 'menu.companionStart' : 'menu.companionGet'),
      click: () => companion.openPanel(w),
    });
  } else if (!summary) {
    items.push({ label: i18n.t('quota.error'), enabled: false });
  } else if (!summary.accounts.length) {
    items.push({ label: i18n.t('quota.noAccounts'), enabled: false });
  } else {
    for (const a of summary.accounts) {
      const name = a.plan ? `${a.provider} ${a.plan}` : a.provider;
      const sub = [];
      if (a.disabled) {
        sub.push({ label: i18n.t('quota.paused'), enabled: false });
      } else if (a.status === 'loading') {
        sub.push({ label: i18n.t('quota.loading'), enabled: false });
      } else if (a.status === 'error') {
        sub.push({ label: a.error ? `${i18n.t('quota.error')} — ${a.error}` : i18n.t('quota.error'), enabled: false });
      } else if (a.status !== 'ok') {
        sub.push({ label: i18n.t(a.supported ? 'quota.none' : 'quota.unsupported'), enabled: false });
      }
      for (const r of a.rows) {
        const pct = r.remaining == null ? r.detail : i18n.t('quota.left', { pct: i18n.percent(Math.round(r.remaining)) });
        const until = untilText(r.resetAt);
        const line = `${r.label} — ${pct}${until ? ` · ${i18n.t('quota.resetsIn', { time: until })}` : ''}`;
        sub.push({ label: line, enabled: false });
      }
      const top = !a.disabled && a.status === 'ok' ? tightestRow(a.rows) : null;
      const label = top && top.remaining != null
        ? `${name} — ${i18n.t('quota.left', { pct: i18n.percent(Math.round(top.remaining)) })}`
        : name;
      items.push({ label, submenu: sub });
    }
  }

  // WebBrain Compass: the cloud service, with sign-up and weekly usage.
  const compass = companion.compass;
  if (compass) {
    const money = (v) => `$${(Math.round((v || 0) * 1e4) / 1e4).toFixed(2)}`;
    const sub = [];
    if (compass.status === 'loading') {
      sub.push({ label: i18n.t('quota.loading'), enabled: false });
    } else if (compass.status === 'error') {
      sub.push({ label: compass.error ? `${i18n.t('quota.error')} — ${compass.error}` : i18n.t('quota.error'), enabled: false });
    } else if (compass.remaining != null) {
      sub.push({ label: i18n.t('compass.weekly', { used: money(compass.used), limit: money(compass.limit) }), enabled: false });
      const until = untilText(compass.resetAt);
      const pct = i18n.percent(Math.round(compass.remaining));
      sub.push({ label: `${i18n.t('quota.left', { pct })}${until ? ` · ${i18n.t('quota.resetsIn', { time: until })}` : ''}`, enabled: false });
      if (compass.promo) sub.push({ label: i18n.t('compass.promo', { amount: money(compass.promo) }), enabled: false });
      if (compass.error) sub.push({ label: `${i18n.t('quota.error')} — ${compass.error}`, enabled: false });
    }
    const urls = companion.compassUrls();
    if (urls) {
      sub.push({ type: 'separator' });
      sub.push({ label: i18n.t('compass.subscribe'), click: () => shell.openExternal(urls.subscribe) });
      sub.push({ label: i18n.t('compass.account'), click: () => shell.openExternal(urls.account) });
    }
    const name = compass.tier ? `WebBrain Compass ${compass.tier}` : 'WebBrain Compass';
    const label = compass.status === 'ok' && compass.remaining != null
      ? `${name} — ${i18n.t('quota.left', { pct: i18n.percent(Math.round(compass.remaining)) })}`
      : name;
    items.push({ type: 'separator' }, { label, submenu: sub });
  }

  items.push({ type: 'separator' });
  items.push({ label: i18n.t('quota.refresh'), click: () => { companion.requestQuotaRefresh().catch(() => {}); } });
  items.push({ label: i18n.t('quota.openCompanion'), click: () => companion.openPanel(w) });
  Menu.buildFromTemplate(items).popup({ window: w.win, x: Math.round(x), y: Math.round(y) });
}

// ---------------------------------------------------------------- murshid:// page IPC

function installPageIpc() {
  ipcMain.handle('murshid-page', async (event, command, ...args) => {
    let url = '';
    try { url = event.senderFrame?.url || event.sender.getURL(); } catch {}
    if (!url.startsWith('murshid://')) return null;
    const w = ctx.windowForContents(event.sender);
    const tab = w?.tabs.find((t) => t.wc === event.sender);
    const ownsSettings = tab && !w.incognito && w.sesIsPersistent()
      && event.senderFrame === event.sender.mainFrame && new URL(url).hostname === 'settings';
    if (command === 'privacy') {
      if (!tab || event.senderFrame !== event.sender.mainFrame || new URL(url).hostname !== 'settings') return null;
      if (args[0] === 'read') return ctx.privacy.snapshot(w.session());
      if (w.activeTab !== tab) return null;
      const result = ctx.privacy.change(w.session(), args[0], args[1]);
      if (result) ctx.refreshAllWindows();
      return result;
    }
    if (command === 'bloodSite' || command === 'bloodPreview' || command === 'bloodSession') {
      if (!ownsSettings || w.activeTab !== tab) return null;
      if (command === 'bloodSite') return ctx.blood.setSite(args[0], args[1]);
      if (!ctx.blood.sites.includes(args[0])) return null;
      if (command === 'bloodSession') return ctx.blood.setSession(args[0], args[1]);
      const page = await ctx.blood.read(args[0], { sourceTabId: tab.id, useSiteSession: true });
      return page?.text ? { title: page.title, length: page.text.length } : null;
    }
    if (/^(boost|easel)/.test(command) && (!tab || w.incognito)) return null;
    // Update actions belong only to an owned, top-level Updates page.
    if (['updateStatus', 'checkUpdates', 'downloadUpdate', 'installUpdate'].includes(command)) {
      if (!tab || event.senderFrame !== event.sender.mainFrame || new URL(url).hostname !== 'updates') return null;
      if (command === 'updateStatus') return ctx.updates.snapshot();
      if (command === 'checkUpdates') return ctx.updates.check();
      if (command === 'downloadUpdate') return ctx.updates.download();
      return ctx.updates.install();
    }
    switch (command) {
      case 'fromChrome':
        if (tab && w.activeTab === tab && event.senderFrame === event.sender.mainFrame &&
            new URL(url).hostname === 'settings') continueFromChrome(w);
        return null;
      case 'profiles':
        if (!tab || w.incognito || event.senderFrame !== event.sender.mainFrame || new URL(url).hostname !== 'settings') return null;
        return profiles.handle(ctx, ...args);
      case 'info':
        return {
          incognito: Boolean(w?.incognito),
          version: app.getVersion(),
          chrome: process.versions.chrome,
          blood: ctx.blood.engine?.version,
          electron: process.versions.electron,
          node: process.versions.node,
          v8: process.versions.v8,
          platform: `${process.platform} ${process.arch}`,
          webBrain: ctx.webBrain ? { id: ctx.webBrainId, version: ctx.webBrain.version, path: ctx.webBrain.path } : null,
          companion: ctx.companion.status(),
          profile: ctx.userData,
          userAgent: app.userAgentFallback,
        };
      case 'settings':
        return {
          blood: ownsSettings ? { version: ctx.blood.engine?.version, sites: ctx.blood.sites, sessionSites: ctx.blood.sessionSites } : null,
          values: {
            language: ctx.settings.get('language'),
            searchEngine: ctx.settings.get('searchEngine'),
            searchSuggestions: ctx.settings.get('searchSuggestions'),
            startCompanion: ctx.settings.get('startCompanion'),
            identifyAsChrome: ctx.settings.get('identifyAsChrome'),
            adblock: ctx.settings.get('adblock'),
            adblockMode: ctx.settings.get('adblockMode'),
            adblockCustomLists: ctx.settings.get('adblockCustomLists'),
            adblockCustomRules: ctx.settings.get('adblockCustomRules'),
            httpsOnly: ctx.settings.get('httpsOnly'),
            layoutMode: ctx.settings.get('layoutMode'),
            layoutChosen: ctx.settings.get('layoutChosen'),
            tabSleeping: ctx.settings.get('tabSleeping'),
            restoreLastSession: ctx.settings.get('restoreLastSession'),
            mcpEnabled: ctx.settings.get('mcpEnabled'),
            mcpAllowJs: ctx.settings.get('mcpAllowJs'),
            mcpAllowHistory: ctx.settings.get('mcpAllowHistory'),
            mcpApprovedClients: ctx.settings.get('mcpApprovedClients'),
            persistBrowserSession: ctx.settings.get('persistBrowserSession'),
            checkUpdates: ctx.settings.get('checkUpdates'),
          },
          mcpSocketPath: ctx.mcp?.socketPath || '',
          mcpStdioScript: path.join(__dirname, 'mcp', 'stdio.js'),
          historyCount: tab && !w.incognito ? ctx.history.count() : null,
          searchEngines: Object.entries(SEARCH_ENGINES).map(([id, e]) => ({ id, name: e.name })),
          languages: LANGUAGES.map((id) => ({
            id,
            name: id === 'auto' ? i18n.t('page.settings.languageAuto') : i18n.NATIVE_NAMES[id],
            lang: id === 'auto' ? i18n.locale() : id,
          })),
        };
      case 'setSetting': {
        const [key, value] = args;
        if (key === 'language' && LANGUAGES.includes(value)) {
          ctx.settings.set(key, value);
          ctx.settings.flush();
        }
        if (key === 'searchEngine' && SEARCH_ENGINES[value]) ctx.settings.set(key, value);
        if (['startCompanion', 'searchSuggestions', 'identifyAsChrome', 'adblock', 'httpsOnly', 'tabSleeping', 'restoreLastSession', 'mcpEnabled', 'mcpAllowJs', 'mcpAllowHistory'].includes(key)) {
          ctx.settings.set(key, Boolean(value));
        }
        if (key === 'adblockMode' && ['standard', 'strict'].includes(value)) ctx.settings.set(key, value);
        if (key === 'adblockCustomRules' && typeof value === 'string') ctx.settings.set(key, value.slice(0, 100_000));
        if (key === 'layoutMode' && ['chrome', 'arc'].includes(value)) {
          ctx.settings.set('layoutMode', value);
          ctx.settings.set('layoutChosen', true);
          ctx.settings.flush();
        }
        if (key === 'checkUpdates' && typeof value === 'boolean') {
          ctx.settings.set(key, value); ctx.settings.flush();
          if (app.isPackaged) { if (value) ctx.updates.start(); else ctx.updates.stop(); }
        }
        if (key === 'persistBrowserSession' && typeof value === 'boolean') {
          ctx.settings.set(key, value);
          ctx.settings.flush();
        }
        return true;
      }
      case 'adblockAddList': {
        const rawUrl = String(args[0] || '').trim();
        if (!/^https?:\/\//i.test(rawUrl)) throw new Error('Invalid list URL');
        const list = (ctx.settings.get('adblockCustomLists') || []).filter((e) => e.url !== rawUrl);
        list.push({ url: rawUrl, name: rawUrl, enabled: true });
        ctx.settings.set('adblockCustomLists', list);
        await ctx.adblock.refreshCustomLists();
        return ctx.settings.get('adblockCustomLists');
      }
      case 'adblockRemoveList': {
        const rawUrl = String(args[0] || '');
        const list = (ctx.settings.get('adblockCustomLists') || []).filter((e) => e.url !== rawUrl);
        ctx.settings.set('adblockCustomLists', list);
        return list;
      }
      case 'adblockToggleList': {
        const [rawUrl, enabled] = args;
        const list = (ctx.settings.get('adblockCustomLists') || []).map((e) => (e.url === rawUrl ? { ...e, enabled: Boolean(enabled) } : e));
        ctx.settings.set('adblockCustomLists', list);
        return list;
      }
      case 'mcpForgetClient': {
        const name = String(args[0] || '');
        ctx.mcp?.cancelResearch(name);
        const next = { ...(ctx.settings.get('mcpApprovedClients') || {}) };
        delete next[name];
        ctx.settings.set('mcpApprovedClients', next);
        return next;
      }
      case 'mcpClearClients':
        ctx.mcp?.cancelResearch();
        ctx.settings.set('mcpApprovedClients', {});
        return {};
      case 'mcpCopyConfig': {
        if (!tab || w.incognito || event.senderFrame !== event.sender.mainFrame || new URL(url).hostname !== 'settings') return null;
        const snippet = nativeConfig(ctx, args[0]);
        clipboard.writeText(snippet);
        return snippet;
      }
      case 'allowHttpSite': {
        const target = String(args[0] || '');
        ctx.httpsOnly?.allowHost(target);
        if (tab && /^http:\/\//i.test(target)) tab.load(target);
        return true;
      }
      case 'boostList':
        return ctx.boosts?.list() || [];
      case 'boostGet':
        return ctx.boosts?.getForUrl(String(args[0] || '')) || { host: String(args[0] || '').replace(/^www\./, ''), enabled: true, css: '', js: '', zapped: [] };
      case 'boostSave': {
        const saved = ctx.boosts?.setBoost(args[0]?.host, args[0]);
        if (saved) {
          for (const win of ctx.windows) {
            for (const t of win.tabs) {
              if (!win.incognito && ctx.boosts.getForUrl(t.url)?.host === saved.host) ctx.boosts.applyToTab(t);
            }
          }
          ctx.refreshAllWindows();
        }
        return saved;
      }
      case 'boostRemove':
        ctx.boosts?.removeBoost(String(args[0] || ''));
        ctx.refreshAllWindows();
        return true;
      case 'easelList':
        return ctx.easels?.list() || [];
      case 'easelGet':
        return ctx.easels?.get(String(args[0] || '')) || null;
      case 'easelCreate':
        return ctx.easels?.create(args[0]) || null;
      case 'easelSave':
        return ctx.easels?.save(String(args[0] || ''), args[1] || {}) || null;
      case 'easelRemove':
        return ctx.easels?.remove(String(args[0] || '')) || false;
      case 'easelCaptureTab': {
        const easelId = String(args[0] || '');
        if (!tab || w.incognito || w.activeTab !== tab || event.senderFrame !== event.sender.mainFrame ||
            new URL(url).hostname !== 'easel' || !ctx.easels?.get(easelId)) return null;
        const candidate = w.tabs
          .filter((t) => t !== tab && !t.discarded && !t.pendingClose && /^https?:/i.test(t.url) &&
            (ctx.settings.get('layoutMode') !== 'arc' || t.spaceId === tab.spaceId))
          .sort((a, b) => b.lastActiveAt - a.lastActiveAt)[0];
        if (!candidate) return null;
        // Background tabs are detached. Give the most recent page a surface
        // underneath the board for the capture without switching tabs or focus.
        const { view, wc, url: sourceUrl } = candidate;
        const content = w.win.contentView;
        let timer;
        try {
          view.setBounds(tab.view.getBounds());
          content.addChildView(view, 0);
          const image = await Promise.race([
            wc.capturePage().catch(async () => {
              // A tab opened in the background may still need its first paint.
              await new Promise((resolve) => setTimeout(resolve, 120));
              if (wc.isDestroyed() || candidate.url !== sourceUrl) return null;
              return wc.capturePage().catch(() => null);
            }),
            new Promise((resolve) => { timer = setTimeout(() => resolve(null), 3000); }),
          ]);
          if (!image || image.isEmpty() || wc.isDestroyed() || candidate.url !== sourceUrl) return null;
          // Keep transparent page backgrounds and fit the store's data URL limit.
          const { width, height } = image.getSize();
          const preview = (size) => image.resize(width > height ? { width: size } : { height: size });
          let src = (Math.max(width, height) > 640 ? preview(640) : image).toDataURL();
          if (src.length > 500_000) src = preview(300).toDataURL();
          if (src.length > 500_000) return null;
          return ctx.easels.addItem(easelId, { kind: 'image', src, text: candidate.title, url: sourceUrl });
        } finally {
          clearTimeout(timer);
          if (!w.win.isDestroyed() && w.activeTab !== candidate && !wc.isDestroyed()) content.removeChildView(view);
        }
      }
      case 'clearHistory':
        if (!tab || w.incognito || event.senderFrame !== event.sender.mainFrame || new URL(url).hostname !== 'settings') return null;
        ctx.history.clear();
        ctx.omniboxPrefs.clear();
        return ctx.history.count();
      case 'navigate': {
        const target = resolveInput(String(args[0] || ''), (q) => ctx.settings.searchUrl(q));
        if (tab) tab.load(target);
        return null;
      }
      case 'openWebBrain':
        if (w) ctx.crx.clickAction(w);
        return null;
      case 'companion':
        ctx.companion.openPanel(w);
        return null;
      default:
        return null;
    }
  });
}

app.on('window-all-closed', () => {
  if (ctx.quitting || (startupComplete && process.platform !== 'darwin')) app.quit();
});

app.on('will-quit', () => profiles?.finish(reopenProfile));

app.on('before-quit', () => {
  closeViews();
  ctx.blood?.stop();
  ctx.updates?.stop();
  ctx.tabSleep?.stop();
  ctx.mcp?.stop();
  ctx.quitting = true;
  ctx.sessionStore?.flush(ctx.windows);
  ctx.omniboxPrefs?.flush();
  ctx.spaces?.flush();
  ctx.boosts?.flush();
  ctx.easels?.flush();
  ctx.settings?.flush();
  ctx.history?.flush();
});

// Keep a handle on extension IDs for debugging from the console.
module.exports = { ctx, extIdFromUrl, allWebContents };
