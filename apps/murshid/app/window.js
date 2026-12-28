'use strict';

// A Murshid browser window. The window's own webContents is the browser chrome
// (tab strip / Arc sidebar, toolbar, permission bar, side panel header), drawn
// by app/ui. Tabs, the side panel, the omnibox list, Peek and the agent toast
// are WebContentsViews laid over it.

const { BrowserWindow, WebContentsView, nativeTheme, screen } = require('electron');
const path = require('node:path');
const { Tab } = require('./tab');
const { canView } = require('./blood/view');
const { OmniboxPopup } = require('./omnibox-popup');
const { PeekOverlay } = require('./peek');
const { AgentToast } = require('./agent-toast');
const { displayUrl } = require('./url');
const i18n = require('./i18n');
const { initialWindowBounds, displayWorkAreas } = require('./window-bounds');

const DEFAULT_CHROME_HEIGHT = 80;
const PANEL_HEADER_HEIGHT = 40;
const SPLITTER_WIDTH = 5;
const PANEL_MIN = 320;
const PANEL_MAX_FRACTION = 0.6;
const SIDEBAR_MIN = 200;
const SIDEBAR_MAX_FRACTION = 0.4;
const PAGE_MIN_WITH_PANELS = 200;

const THEME = {
  dark: { strip: '#140f0d', symbol: '#f1e6d0' },
  light: { strip: '#ece2cf', symbol: '#2a1d16' },
};

function themeColors(incognito) {
  if (incognito) return { strip: '#19141b', symbol: '#f1e6d0' };
  return nativeTheme.shouldUseDarkColors ? THEME.dark : THEME.light;
}

// Restored tabs must also have unique bridge IDs across windows.
let syntheticTabSeq = 1_000_000;

class MurshidWindow {
  /**
   * @param {object} ctx shared app context (session, extensions, settings, ...)
   * @param {{bounds?: Electron.Rectangle, incognito?: boolean, appMode?: boolean, spaceId?: string}} [options]
   */
  constructor(ctx, { bounds, incognito = false, appMode = false, spaceId = null } = {}) {
    this.ctx = ctx;
    this.incognito = Boolean(incognito);
    this.appMode = Boolean(appMode);
    this.spaces = this.incognito ? null : ctx.spaces;
    this.activeSpaceId = spaceId || this.spaces?.data?.activeSpaceId || 'default';
    this.windowSession = this.incognito && typeof ctx.createIncognitoSession === 'function'
      ? ctx.createIncognitoSession()
      : null;
    // The chrome and suggestion list fetch favicons themselves.
    this.uiPartition = this.incognito ? `murshid-incognito-ui-${ctx.incognitoSeq}` : ctx.uiPartition;
    this.tabs = [];
    this.activeTab = null;
    this.chromeHeight = DEFAULT_CHROME_HEIGHT;
    this.htmlFullscreen = false;
    this.panelViews = new Map(); // key -> { view, url }
    this.visiblePanelKey = null;
    this.closedTabs = [];
    this.stateTimer = null;
    this.uiReady = false;
    this.permissionQueue = [];
    this.currentPermission = null;
    this.omniPopup = new OmniboxPopup(this);
    this.peek = new PeekOverlay(this);
    this.agentToast = new AgentToast(this);

    const isMac = process.platform === 'darwin';
    const colors = themeColors(this.incognito);
    const saved = bounds || this.ctx.settings.get('windowBounds');

    this.win = new BrowserWindow({
      ...initialWindowBounds(saved, displayWorkAreas(screen)),
      minWidth: 520,
      minHeight: 380,
      show: false,
      title: this.incognito ? 'Murshid (Private)' : 'Murshid',
      icon: ctx.icon,
      backgroundColor: colors.strip,
      titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
      ...(isMac
        ? { trafficLightPosition: { x: 14, y: 12 } }
        : { titleBarOverlay: { color: colors.strip, symbolColor: colors.symbol, height: 38 } }),
      webPreferences: {
        preload: path.join(__dirname, 'ui', 'preload.js'),
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        spellcheck: false,
        ...(this.uiPartition ? { partition: this.uiPartition } : {}),
      },
    });
    this.id = this.win.id;
    this.ui = this.win.webContents;
    this.ui.loadFile(path.join(__dirname, 'ui', 'index.html'), {
      query: {
        platform: process.platform,
        ...(this.incognito ? { incognito: '1' } : {}),
        ...(this.appMode ? { appMode: '1' } : {}),
      },
    });
    this.ui.on('before-input-event', (event, input) => this.ctx.commands.handleInput(event, input, this));
    this.ui.setWindowOpenHandler(() => ({ action: 'deny' }));
    this.ui.on('will-navigate', (event) => event.preventDefault());

    this.win.once('ready-to-show', () => this.win.show());
    this.win.on('resize', () => {
      this.layout();
      this.scheduleState();
    });
    this.win.on('maximize', () => this.scheduleState());
    this.win.on('unmaximize', () => this.scheduleState());
    this.win.on('enter-full-screen', () => { this.layout(); this.scheduleState(); });
    this.win.on('leave-full-screen', () => { this.htmlFullscreen = false; this.layout(); this.scheduleState(); });
    this.win.on('focus', () => {
      if (this.activeTab && !this.incognito && !this.activeTab.discarded) {
        this.ctx.extensions.selectTab(this.activeTab.wc);
      }
      this.ctx.onWindowFocused?.(this);
    });
    this.win.on('close', (event) => {
      this.rememberBounds();
      if (!this.tabs.length) return;
      event.preventDefault();
      if (this.closingWindow) return;
      // Capture the full window before closeTab starts draining its tabs.
      if (!this.ctx.quitting) this.ctx.sessionStore?.flush(this.ctx.windows);
      this.closingWindow = true;
      (async () => {
        while (this.tabs.length) {
          if (!await this.closeTab(this.tabs[0])) {
            this.closingWindow = false;
            this.ctx.quitting = false;
            this.ctx.scheduleSessionSave?.();
            return;
          }
        }
        this.closingWindow = false;
        if (!this.win.isDestroyed()) this.win.close();
      })().catch((error) => {
        this.closingWindow = false;
        this.ctx.quitting = false;
        this.ctx.scheduleSessionSave?.();
        console.error('[murshid] could not close window:', error);
      });
    });
    this.win.on('closed', () => this.onClosed());

    this.onTheme = () => {
      if (!isMac) {
        const c = themeColors(this.incognito);
        try { this.win.setTitleBarOverlay({ color: c.strip, symbolColor: c.symbol }); } catch {}
      }
    };
    nativeTheme.on('updated', this.onTheme);
  }

  session() {
    return this.windowSession || this.ctx.ses;
  }

  sesIsPersistent() {
    if (this.incognito) return false;
    try { return this.session()?.isPersistent?.() !== false; } catch { return true; }
  }

  nextSyntheticTabId() {
    return ++syntheticTabSeq;
  }

  // ---------------------------------------------------------------- tabs

  /**
   * @param {{url?: string, active?: boolean, after?: Tab, index?: number,
   *          webContents?: Electron.WebContents, webPreferences?: object,
   *          spaceId?: string, discarded?: boolean, title?: string}} options
   */
  addTab({ url, active = true, after, index, webContents, webPreferences, spaceId, discarded = false, title = '' } = {}) {
    const tab = new Tab(this, {
      url: webContents ? undefined : (url || 'murshid://newtab'),
      webContents,
      webPreferences,
      spaceId: this.spaces?.ensureSpace(spaceId || this.activeSpaceId).id || this.activeSpaceId,
      discarded,
      title,
    });
    let at = this.tabs.length;
    if (Number.isInteger(index)) at = Math.max(0, Math.min(index, this.tabs.length));
    else if (after && this.tabs.includes(after)) at = this.tabs.indexOf(after) + 1;
    this.tabs.splice(at, 0, tab);
    if (!this.incognito && !tab.discarded) {
      // electron-chrome-extensions activates every tab synchronously as
      // it registers it, including Ctrl+click and other background opens.
      this.registeringTab = tab;
      try {
        this.ctx.extensions.addTab(tab.wc, this.win);
        if (!active && this.activeTab) this.ctx.extensions.selectTab(this.activeTab.wc);
      } finally {
        this.registeringTab = null;
      }
    }
    this.attachTabDestroy(tab);
    if (active || !this.activeTab) this.selectTab(tab);
    else this.scheduleState();
    this.ctx.scheduleSessionSave?.();
    return tab;
  }

  attachTabDestroy(tab) {
    if (!tab.wc || typeof tab.wc.once !== 'function') return;
    const contents = tab.wc;
    contents.once('destroyed', () => {
      // Discard closes the old renderer asynchronously, possibly after a wake.
      if (tab.wc !== contents) return;
      const entry = tab.pendingClose;
      if (entry && entry.url) {
        this.closedTabs.push({ url: entry.url, index: entry.index, spaceId: tab.spaceId });
        if (this.closedTabs.length > 25) this.closedTabs.shift();
      }
      this.forgetTab(tab);
      entry?.resolve(true);
      if (entry && !this.tabs.length && !this.closingWindow && !this.win.isDestroyed()) this.win.close();
    });
  }

  getTab(id) {
    return this.tabs.find((tab) => tab.id === id) || null;
  }

  tabsInLayout() {
    if (this.ctx.settings.get('layoutMode') !== 'arc') return this.tabs;
    return this.tabs.filter((tab) => tab.spaceId === this.activeSpaceId);
  }

  selectSpace(id) {
    if (!this.spaces?.selectSpace(id)) return;
    this.activeSpaceId = id;
    let recent = null;
    for (const tab of this.tabs) {
      if (tab.spaceId === id && (!recent || tab.lastActiveAt > recent.lastActiveAt)) recent = tab;
    }
    if (this.activeTab?.spaceId === id) this.selectTab(this.activeTab);
    else if (recent) this.selectTab(recent);
    else this.addTab({ spaceId: id });
  }

  selectTab(tab) {
    if (!tab || !this.tabs.includes(tab)) return;
    const previous = this.activeTab;
    if (previous !== tab) {
      this.closeOmnibox();
      if (previous && !previous.discarded) previous.lastActiveAt = Date.now();
    }
    if (tab.discarded || tab.sleeping) tab.wake();
    tab.lastActiveAt = Date.now();
    // Keep the active Space in sync even while the user is in Classic layout.
    if (tab.spaceId && tab.spaceId !== this.activeSpaceId) {
      this.activeSpaceId = tab.spaceId;
      this.spaces?.selectSpace(tab.spaceId);
    }
    this.activeTab = tab;
    if (previous && previous !== tab && previous.view && !previous.wc?.isDestroyed?.()) {
      try { this.win.contentView.removeChildView(previous.view); } catch {}
    }
    if (tab.view) this.win.contentView.addChildView(tab.view);
    if (!this.incognito && !tab.discarded) {
      this.ctx.extensions.selectTab(tab.wc);
    }
    this.syncPanel();
    this.layout();
    this.omniPopup.raise();
    this.peek.raise();
    this.agentToast.raise();
    this.pushState();
    if (tab.isNewTabPage()) this.focusOmnibox();
    else if (!tab.discarded) tab.wc.focus();
  }

  closeTab(tab) {
    if (!tab || !this.tabs.includes(tab)) return Promise.resolve(false);
    if (tab.discarded || tab.wc.isDestroyed?.()) {
      const idx = this.tabs.indexOf(tab);
      if (!tab.isNewTabPage() && tab.url) {
        this.closedTabs.push({ url: tab.url, index: idx, spaceId: tab.spaceId });
        if (this.closedTabs.length > 25) this.closedTabs.shift();
        if (!this.closingWindow) this.spaces?.archiveTab({ url: tab.url, title: tab.title, favicon: tab.favicon, spaceId: tab.spaceId });
      }
      this.forgetTab(tab);
      if (!this.tabs.length && !this.closingWindow && !this.win.isDestroyed()) this.win.close();
      return Promise.resolve(true);
    }
    if (tab.pendingClose) return tab.pendingClose.promise;
    let resolve;
    const promise = new Promise((done) => { resolve = done; });
    const closingUrl = tab.isNewTabPage() ? '' : tab.url;
    if (closingUrl && !this.closingWindow) {
      this.spaces?.archiveTab({ url: closingUrl, title: tab.title, favicon: tab.favicon, spaceId: tab.spaceId });
    }
    tab.pendingClose = { url: closingUrl, index: this.tabs.indexOf(tab), promise, resolve };
    try { tab.wc.close({ waitForBeforeUnload: true }); }
    catch { tab.pendingClose = null; resolve(false); }
    return promise;
  }

  forgetTab(tab) {
    const idx = this.tabs.indexOf(tab);
    if (idx === -1) return;
    let neighbor;
    if (this.activeTab === tab) {
      const visible = this.tabsInLayout();
      const visibleIndex = visible.indexOf(tab);
      neighbor = visible[visibleIndex + 1] || visible[visibleIndex - 1];
    }
    this.tabs.splice(idx, 1);
    if (tab.view) {
      try { this.win.contentView.removeChildView(tab.view); } catch {}
    }
    if (!this.incognito) {
      try { if (!tab.wc.isDestroyed()) this.ctx.extensions.removeTab(tab.wc); } catch {}
      this.ctx.crx?.onTabRemoved(tab.id);
      this.ctx.mcp?.forgetTab?.(tab.id);
    }
    this.destroyPanel(`tab:${tab.id}`);
    if (this.activeTab === tab) {
      this.activeTab = null;
      const next = neighbor || this.tabs[Math.min(idx, this.tabs.length - 1)];
      if (next) this.selectTab(next);
    }
    this.scheduleState();
    this.ctx.scheduleSessionSave?.();
  }

  reopenClosedTab() {
    const entry = this.closedTabs.pop();
    if (entry) this.addTab(entry);
  }

  moveTab(tab, toIndex) {
    const from = this.tabs.indexOf(tab);
    if (from === -1) return;
    this.tabs.splice(from, 1);
    this.tabs.splice(Math.max(0, Math.min(toIndex, this.tabs.length)), 0, tab);
    this.scheduleState();
    this.ctx.scheduleSessionSave?.();
  }

  cycleTab(delta) {
    const tabs = this.tabsInLayout();
    if (!this.activeTab || tabs.length < 2) return;
    const idx = tabs.indexOf(this.activeTab);
    this.selectTab(tabs[(idx + delta + tabs.length) % tabs.length]);
  }

  selectTabIndex(n) {
    const tabs = this.tabsInLayout();
    const tab = n === 9 ? tabs.at(-1) : tabs[n - 1];
    if (tab) this.selectTab(tab);
  }

  // ------------------------------------------------------- overlays & prompts

  openPeek(url) {
    this.peek.show(url);
  }

  showAgentToast({ agentName, action } = {}) {
    this.agentToast.show({ agentName, action });
    this.omniPopup.raise();
    this.peek.raise();
  }

  hideAgentToast() {
    this.agentToast.hide();
  }

  showPermissionPrompt(prompt) {
    return new Promise((resolve) => {
      this.permissionQueue.push({ kind: 'permission', prompt, resolve });
      this.advancePermissionQueue();
    });
  }

  showScreenSharePrompt(prompt) {
    return new Promise((resolve) => {
      this.permissionQueue.push({ kind: 'screen', prompt, resolve });
      this.advancePermissionQueue();
    });
  }

  advancePermissionQueue() {
    if (this.currentPermission || !this.permissionQueue.length) return;
    this.currentPermission = this.permissionQueue.shift();
    this.scheduleState();
  }

  resolvePermissionPrompt(id, answer) {
    const cur = this.currentPermission;
    if (!cur || cur.prompt.id !== id) return false;
    this.currentPermission = null;
    try { cur.resolve(answer); } catch {}
    this.scheduleState();
    this.advancePermissionQueue();
    return true;
  }

  // -------------------------------------------------------------- layout

  setChromeHeight(height) {
    const value = Math.max(0, Math.min(360, Math.round(height)));
    if (value === this.chromeHeight) return;
    this.chromeHeight = value;
    this.layout();
  }

  setHtmlFullscreen(on) {
    this.htmlFullscreen = on;
    this.win.setFullScreen(on);
    this.layout();
    this.scheduleState();
  }

  arcSidebarWidth(totalWidth) {
    const max = Math.max(SIDEBAR_MIN, Math.floor(totalWidth * SIDEBAR_MAX_FRACTION));
    const saved = this.ctx.settings?.get?.('sidebarWidth') || 260;
    return Math.max(SIDEBAR_MIN, Math.min(max, saved));
  }

  resizeSidebar(clientX) {
    const { width } = this.win.getContentBounds();
    const rtl = i18n.dir() === 'rtl';
    const next = Math.round(rtl ? width - clientX - SPLITTER_WIDTH / 2 : clientX - SPLITTER_WIDTH / 2);
    const max = Math.max(SIDEBAR_MIN, Math.floor(width * SIDEBAR_MAX_FRACTION));
    this.ctx.settings?.set?.('sidebarWidth', Math.max(SIDEBAR_MIN, Math.min(max, next)));
    this.layout();
    this.scheduleState();
  }

  panelWidth(totalWidth) {
    const max = Math.max(PANEL_MIN, Math.floor(totalWidth * PANEL_MAX_FRACTION));
    return Math.max(PANEL_MIN, Math.min(max, this.ctx.settings.get('sidePanelWidth') || 420));
  }

  layout() {
    if (this.win.isDestroyed()) return;
    const { width, height } = this.win.getContentBounds();
    const panel = !this.incognito && this.visiblePanelKey ? this.panelViews.get(this.visiblePanelKey) : null;
    if (this.htmlFullscreen) {
      this.activeTab?.view?.setBounds({ x: 0, y: 0, width, height });
      if (panel) panel.view.setVisible(false);
      this.peek.layout();
      this.agentToast.layout();
      return;
    }
    const top = this.chromeHeight;
    const isArc = !this.appMode && this.ctx.settings?.get?.('layoutMode') === 'arc';
    const sidebarCollapsed = Boolean(this.ctx.settings?.get?.('sidebarCollapsed'));
    // A narrow window cannot fit both sidebars. Keep the page usable and
    // bring Arc back automatically when WebBrain closes or the window grows.
    const available = width - PANEL_MIN - PAGE_MIN_WITH_PANELS - 2 * SPLITTER_WIDTH;
    this.sidebarConstrained = Boolean(isArc && panel && available < SIDEBAR_MIN);
    const sidebarW = isArc && !sidebarCollapsed && !this.sidebarConstrained
      ? Math.min(this.arcSidebarWidth(width), panel ? available : width) : 0;
    const sidebarTotal = sidebarW ? sidebarW + SPLITTER_WIDTH : 0;
    const panelW = panel ? this.panelWidth(Math.max(PANEL_MIN, width - sidebarTotal)) : 0;
    const panelTotal = panel ? panelW + SPLITTER_WIDTH : 0;
    const contentW = Math.max(0, width - sidebarTotal - panelTotal);
    const rtl = i18n.dir() === 'rtl';
    const onScreen = (x, w) => (i18n.frameDir() === 'rtl' ? width - x - w : x);
    const contentX = rtl ? panelTotal : sidebarTotal;

    this.activeTab?.view?.setBounds({
      x: onScreen(contentX, contentW),
      y: top,
      width: contentW,
      height: Math.max(0, height - top),
    });
    if (panel) {
      panel.view.setVisible(true);
      panel.view.setBounds({
        x: onScreen(rtl ? 0 : width - panelW, panelW),
        y: top + PANEL_HEADER_HEIGHT,
        width: panelW,
        height: Math.max(0, height - top - PANEL_HEADER_HEIGHT),
      });
    }
    this.panelGeometry = panel ? { width: panelW, splitter: SPLITTER_WIDTH, header: PANEL_HEADER_HEIGHT } : null;
    this.sidebarGeometry = sidebarW ? { width: sidebarW, splitter: SPLITTER_WIDTH } : null;
    this.peek.layout();
    this.agentToast.layout();
  }

  // ----------------------------------------------------------- side panel

  /** Show whichever panel the side panel state says belongs to the active tab. */
  syncPanel() {
    if (this.incognito) {
      this.hidePanel();
      return;
    }
    const want = this.ctx.crx?.panelFor(this) || null; // { key, url } | null
    if (!want) {
      this.hidePanel();
      return;
    }
    let entry = this.panelViews.get(want.key);
    if (!entry) {
      const view = new WebContentsView({
        webPreferences: {
          session: this.ctx.ses,
          sandbox: true,
          contextIsolation: true,
          nodeIntegration: false,
          spellcheck: true,
        },
      });
      view.setBackgroundColor(nativeTheme.shouldUseDarkColors ? '#1d1714' : '#fbf7ef');
      view.webContents.on('before-input-event', (event, input) => this.ctx.commands.handleInput(event, input, this));
      view.webContents.on('context-menu', (_event, params) => this.ctx.contextMenu(null, params, view.webContents));
      view.webContents.setWindowOpenHandler(({ url }) => {
        this.addTab({ url, active: true });
        return { action: 'deny' };
      });
      view.webContents.on('page-title-updated', () => this.scheduleState());
      entry = { view, url: null, key: want.key };
      this.panelViews.set(want.key, entry);
      this.ctx.crx?.trackPanelContents(view.webContents, this, want);
    }
    if (entry.url !== want.url) {
      entry.url = want.url;
      entry.view.webContents.loadURL(want.url).catch(() => {});
    }
    if (this.visiblePanelKey && this.visiblePanelKey !== want.key) {
      const old = this.panelViews.get(this.visiblePanelKey);
      if (old) try { this.win.contentView.removeChildView(old.view); } catch {}
    }
    if (this.visiblePanelKey !== want.key) {
      this.win.contentView.addChildView(entry.view);
      this.visiblePanelKey = want.key;
      this.omniPopup.raise();
      this.peek.raise();
      this.agentToast.raise();
    }
    this.layout();
    this.scheduleState();
  }

  hidePanel() {
    if (!this.visiblePanelKey) return;
    const entry = this.panelViews.get(this.visiblePanelKey);
    if (entry) try { this.win.contentView.removeChildView(entry.view); } catch {}
    this.visiblePanelKey = null;
    this.layout();
    this.scheduleState();
  }

  destroyPanel(key) {
    const entry = this.panelViews.get(key);
    if (!entry) return;
    if (this.visiblePanelKey === key) this.hidePanel();
    this.panelViews.delete(key);
    try { entry.view.webContents.close(); } catch {}
  }

  panelContents() {
    const entry = this.visiblePanelKey && this.panelViews.get(this.visiblePanelKey);
    return entry ? entry.view.webContents : null;
  }

  resizePanel(clientX) {
    const { width } = this.win.getContentBounds();
    const next = Math.round(i18n.dir() === 'rtl' ? clientX - SPLITTER_WIDTH / 2 : width - clientX - SPLITTER_WIDTH / 2);
    const max = Math.max(PANEL_MIN, Math.floor(width * PANEL_MAX_FRACTION));
    this.ctx.settings.set('sidePanelWidth', Math.max(PANEL_MIN, Math.min(max, next)));
    this.layout();
    this.scheduleState();
  }

  // ------------------------------------------------------------- UI state

  /** Close the address bar's suggestion list, if it is open. */
  closeOmnibox() {
    if (!this.omniPopup.open) return;
    this.omniPopup.hide();
    if (this.uiReady) this.ui.send('murshid:omnibox-close');
  }

  focusOmnibox({ commandBar = false } = {}) {
    if (!this.uiReady) {
      this.focusOmniboxWhenReady = { commandBar };
      return;
    }
    this.ui.focus();
    this.ui.send('murshid:focus-omnibox', { commandBar });
  }

  sendFindResult(tab, result) {
    if (tab === this.activeTab) this.ui.send('murshid:find-result', result);
  }

  scheduleState() {
    if (this.stateTimer) return;
    this.stateTimer = setTimeout(() => {
      this.stateTimer = null;
      this.pushState();
    }, 16);
  }

  pushState({ addressSubmissionId } = {}) {
    if (this.win.isDestroyed() || !this.uiReady) return;
    const newTabUrls = this.ctx.newTabUrls();
    const panelEntry = !this.incognito && this.visiblePanelKey && this.panelViews.get(this.visiblePanelKey);
    let panelTitle = 'WebBrain';
    try { panelTitle = panelEntry?.view.webContents.getTitle() || 'WebBrain'; } catch {}
    const isArc = !this.appMode && this.ctx.settings?.get?.('layoutMode') === 'arc';
    const curPerm = this.currentPermission
      ? { kind: this.currentPermission.kind, ...this.currentPermission.prompt }
      : null;

    this.ui.send('murshid:state', {
      addressSubmissionId,
      platform: process.platform,
      incognito: this.incognito,
      profile: this.incognito ? null : this.ctx.profile,
      appMode: this.appMode,
      maximized: this.win.isMaximized(),
      fullscreen: this.win.isFullScreen(),
      htmlFullscreen: this.htmlFullscreen,
      activeId: this.activeTab?.id ?? null,
      layoutMode: isArc ? 'arc' : 'chrome',
      layoutChosen: this.ctx.settings?.get?.('layoutChosen') !== false,
      sidebarCollapsed: Boolean(this.sidebarConstrained || this.ctx.settings?.get?.('sidebarCollapsed')),
      sidebar: this.sidebarGeometry,
      activeSpaceId: this.activeSpaceId,
      spaces: this.spaces?.snapshot() || null,
      groups: !this.incognito ? (this.ctx.crx?.groupsForWindow?.(this.id) || []) : [],
      boost: !this.incognito && this.activeTab ? (this.ctx.boosts?.getForUrl?.(this.activeTab.url) || null) : null,
      httpsOnly: Boolean(this.ctx.settings?.get?.('httpsOnly')),
      permissionPrompt: curPerm,
      tabs: this.tabs.map((tab) => {
        const s = tab.state();
        return { ...s, displayUrl: displayUrl(s.pendingUrl || s.url, newTabUrls) };
      }),
      panel: this.panelGeometry ? { ...this.panelGeometry, title: /^chrome-extension:/.test(panelTitle) ? 'WebBrain' : panelTitle } : null,
      webBrain: this.incognito ? { loaded: false, version: null, icon: null } : this.ctx.webBrainInfo(),
      bloodView: canView(this.ctx, this.activeTab),
      researchCount: this.incognito ? 0 : (this.ctx.blood?.jobs.size || 0),
      downloads: this.ctx.downloads?.summary() || null,
      updates: this.ctx.updates?.snapshot() || null,
      adblock: this.ctx.adblockSite?.(this.activeTab) || null,
      privacy: this.ctx.privacy?.indicator(this.session(), this.activeTab?.url) || null,
      companion: this.incognito ? null : (this.ctx.companion?.uiState() || null),
    });
  }

  rememberBounds() {
    if (this.win.isDestroyed() || this.win.isFullScreen() || this.win.isMinimized()) return;
    if (!this.win.isMaximized() && !this.incognito && !this.appMode) {
      this.ctx.settings.set('windowBounds', this.win.getBounds());
    }
    this.ctx.rememberSession?.(this);
  }

  onClosed() {
    if (this.incognito) this.ctx.privacy?.forgetSession(this.session());
    nativeTheme.off('updated', this.onTheme);
    while (this.permissionQueue.length) {
      const item = this.permissionQueue.shift();
      try { item.resolve(null); } catch {}
    }
    if (this.currentPermission) {
      try { this.currentPermission.resolve(null); } catch {}
      this.currentPermission = null;
    }
    for (const tab of [...this.tabs]) {
      if (!this.incognito) this.ctx.crx?.onTabRemoved(tab.id);
      tab.destroy();
    }
    for (const key of [...this.panelViews.keys()]) this.destroyPanel(key);
    this.omniPopup.destroy();
    this.peek.destroy();
    this.agentToast.destroy();
    this.tabs = [];
    this.ctx.onWindowClosed(this);
  }
}

module.exports = { MurshidWindow, PANEL_HEADER_HEIGHT };
