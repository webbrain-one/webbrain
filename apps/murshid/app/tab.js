'use strict';

// One browser tab: a WebContentsView in the browsing session, plus the bits of
// state the tab strip and address bar draw from it.

const { WebContentsView, dialog } = require('electron');
const { mapInternal } = require('./url');
const { t } = require('./i18n');

const ERROR_ABORTED = -3;
const ERROR_PAGE = 'murshid://error';
const MAX_ERROR_PAGES = 32;

/** The address a murshid://error page reports, or null for any other URL. */
function errorPageTarget(url) {
  if (typeof url !== 'string' || !url.startsWith(ERROR_PAGE)) return null;
  try {
    return new URL(url).searchParams.get('url') || null;
  } catch {
    return null;
  }
}

/**
 * Call when a main-frame page commits. Removes the history entries right behind
 * it that only stood in for the same address, so Back leaves a load error instead
 * of landing on it again:
 * - fresh (a murshid://error page Murshid just loaded for a failed address):
 *   Chromium's own entry for that address. Chromium commits it, with its own
 *   error document, before did-fail-load fires. Going Back to it retries the
 *   address, which fails the same way and brings the error page straight back.
 * - earlier murshid://error pages for the same address: a retry that failed
 *   again, or one that has now loaded.
 * Returns how many entries it removed.
 *
 * @param {Electron.NavigationHistory} history
 * @param {string} committedUrl
 * @param {{fresh?: boolean}} [options]
 */
function dropStandInEntries(history, committedUrl, { fresh = false } = {}) {
  const failed = errorPageTarget(committedUrl);
  const target = failed || committedUrl;
  let removed = 0;
  // Removes the entry right behind the active one if isStandIn(its url) holds.
  const dropBehind = (isStandIn) => {
    const index = history.getActiveIndex() - 1;
    if (index < 0 || !isStandIn(history.getEntryAtIndex(index)?.url)) return false;
    if (!history.removeEntryAtIndex(index)) return false;
    removed += 1;
    return history.getActiveIndex() === index; // the active entry moved down one, as it should
  };
  if (fresh && failed) dropBehind((url) => url === failed);
  let more = true;
  while (more) more = dropBehind((url) => errorPageTarget(url) === target);
  return removed;
}

/** Asks whether to leave a page whose beforeunload handler wants to stay. */
function confirmLeave(parent) {
  return dialog.showMessageBoxSync(parent, {
    type: 'question', buttons: [t('leave.leave'), t('leave.stay')], defaultId: 1, cancelId: 1,
    title: t('leave.title'), message: t('leave.message'), noLink: true,
  }) === 0;
}

/**
 * A window.open popup with window features is a plain BrowserWindow (see the
 * window open handler below). Electron treats a beforeunload prompt that nobody
 * answers as "stay", so without this the popup could not be closed and quitting
 * Murshid would stop at it. Popups it opens get the same.
 */
function guardPopup(ctx, win) {
  const wc = win?.webContents;
  if (!wc) return;
  ctx.privacy?.attach(wc);
  wc.on('will-prevent-unload', (event) => {
    if (confirmLeave(win)) event.preventDefault();
    else ctx.quitting = false;
  });
  wc.on('did-create-window', (child) => guardPopup(ctx, child));
}

function tabWebPreferences(ses, inherited = {}) {
  return {
    ...inherited,
    session: ses,
    partition: undefined,
    sandbox: true,
    contextIsolation: true,
    nodeIntegration: false,
    nodeIntegrationInSubFrames: false,
    webviewTag: false,
    spellcheck: true,
    preload: undefined,
  };
}

function discardedContents(id) {
  return {
    id,
    isDestroyed: () => true,
    isAudioMuted: () => false,
    setAudioMuted() {},
    getZoomFactor: () => 1,
    getZoomLevel: () => 0,
    setZoomLevel() {},
    navigationHistory: { canGoBack: () => false, canGoForward: () => false },
    stop() {},
    close() {},
  };
}

class Tab {
  /**
   * @param {import('./window').MurshidWindow} owner
   * @param {{url?: string, webContents?: Electron.WebContents, webPreferences?: object, spaceId?: string, discarded?: boolean, title?: string}} options
   */
  constructor(owner, { url, webContents, webPreferences, spaceId, discarded = false, title = '' } = {}) {
    this.owner = owner;
    this.ctx = owner.ctx;
    const ses = typeof owner.session === 'function' ? owner.session() : this.ctx.ses;
    this.spaceId = spaceId || owner.activeSpaceId || 'default';
    this.lastActiveAt = Date.now();
    this.sleeping = Boolean(discarded);
    this.discarded = Boolean(discarded);
    this.hasDirtyInput = false;
    this.agentAttached = false;
    this.agentMutating = false;
    this.agentName = '';
    this.savedUrl = discarded ? (url || 'murshid://newtab') : '';
    this.savedTitle = title || '';
    this.savedFavicon = null;

    if (this.discarded && !webContents) {
      this.id = owner.nextSyntheticTabId ? owner.nextSyntheticTabId() : Math.floor(Math.random() * 1e8) + 100000;
      this.view = null;
      this.wc = discardedContents(this.id);
      this.title = this.savedTitle;
      this.favicon = null;
      this.loading = false;
      this.audible = false;
      this.crashed = false;
      this.errorFor = null;
      this.errorPages = new Set();
      this.freshErrorFor = null;
      this.initialUrl = this.savedUrl;
      this.zoomShown = false;
      return;
    }

    this.view = new WebContentsView({
      webPreferences: tabWebPreferences(ses, webPreferences),
      ...(webContents ? { webContents } : {}),
    });
    this.view.setBackgroundColor('#00000000');
    this.wc = this.view.webContents;
    this.id = this.wc.id;
    this.title = title || '';
    this.favicon = null;
    this.loading = false;
    this.audible = false;
    this.crashed = false;
    this.errorFor = null; // URL whose load failed; the address bar keeps showing it.
    this.errorPages = new Set(); // addresses this tab has shown murshid://error for
    this.freshErrorFor = null; // the address whose murshid://error page is loading now
    this.initialUrl = url ? this.resolveUrl(url) : '';
    this.zoomShown = false;
    this.wire();
    if (url) this.load(url);
  }

  resolveUrl(url) {
    const target = mapInternal(url) || 'murshid://newtab';
    // The trailing slash is intentional on the extension's opt-out redirect
    // (crx/bridge.js internalTarget). It must load the built-in page directly.
    if (target !== 'murshid://newtab') return target;
    // Extension pages are unavailable in the private session.
    return this.owner.incognito ? 'murshid://newtab/' : this.ctx.newTabUrl();
  }

  load(url, { fromAddressBar = false } = {}) {
    if (this.discarded) {
      this.savedUrl = url;
      this.wake({ loadUrl: url });
      return;
    }
    this.errorFor = null;
    this.crashed = false;
    this.lastActiveAt = Date.now();
    const target = this.resolveUrl(url);
    // Keep the page identity (url, history, permissions) on the committed
    // document. Only an explicit address-bar action gets a provisional URL.
    const pending = fromAddressBar ? { url: target } : null;
    this.pendingAddress = pending;
    const settled = () => {
      // A cancelled load can settle after another submission, even to the
      // same URL. Never clear a newer destination.
      if (!pending || this.pendingAddress !== pending) return;
      this.pendingAddress = null;
      this.typedPending = false;
      this.changed();
    };
    this.wc.loadURL(target).then(settled, settled);
  }

  /** Reloads the page; on the load-error page, tries the failed address again. */
  reload(hard = false) {
    if (this.discarded) {
      this.wake();
      return;
    }
    if (this.errorFor) this.load(this.errorFor);
    else if (hard) this.wc.reloadIgnoringCache();
    else this.wc.reload();
  }

  sleep() {
    if (this.sleeping || this.discarded) return;
    this.sleeping = true;
    try { this.wc.setBackgroundThrottling?.(true); } catch {}
    this.changed();
  }

  discard() {
    if (this.pendingClose || this.discarded || this === this.owner.activeTab || this.wc.isDestroyed?.()) return false;
    this.savedUrl = this.errorFor || this.url || this.initialUrl || 'murshid://newtab';
    this.savedTitle = this.title || '';
    this.savedFavicon = this.favicon || null;
    this.discarded = true;
    this.sleeping = true;
    const oldContents = this.wc;
    this.wc = discardedContents(this.id);
    this.loading = false;
    this.audible = false;
    try { this.owner.win?.contentView?.removeChildView?.(this.view); } catch {}
    this.view = null;
    try { oldContents.close({ waitForBeforeUnload: false }); } catch {}
    this.changed();
    return true;
  }

  wake({ loadUrl } = {}) {
    this.sleeping = false;
    this.lastActiveAt = Date.now();
    if (!this.discarded) {
      try { this.wc.setBackgroundThrottling?.(false); } catch {}
      this.changed();
      return;
    }
    const oldId = this.id;
    const targetUrl = loadUrl || this.savedUrl || 'murshid://newtab';
    const ses = typeof this.owner.session === 'function' ? this.owner.session() : this.ctx.ses;
    this.view = new WebContentsView({ webPreferences: tabWebPreferences(ses) });
    this.view.setBackgroundColor('#00000000');
    this.wc = this.view.webContents;
    this.id = this.wc.id;
    this.discarded = false;
    this.title = this.savedTitle || '';
    this.favicon = this.savedFavicon || null;
    this.initialUrl = this.resolveUrl(targetUrl);
    this.ctx.crx?.migrateTabId?.(oldId, this.id);
    if (!this.owner.incognito) {
      try { this.ctx.extensions?.addTab?.(this.wc, this.owner.win); } catch {}
    }
    this.wire();
    this.owner.attachTabDestroy?.(this);
    this.load(targetUrl);
    this.changed();
  }

  get url() {
    if (this.errorFor) return this.errorFor;
    if (this.discarded) return this.savedUrl || this.initialUrl || '';
    try {
      return this.wc.getURL() || this.initialUrl;
    } catch {
      return '';
    }
  }

  isNewTabPage() {
    const base = this.url.split(/[?#]/)[0];
    return this.ctx.newTabUrls().includes(base);
  }

  sleepSnapshot() {
    const url = this.url;
    return {
      id: this.id,
      lastActiveAt: this.lastActiveAt,
      audible: this.audible,
      agentAttached: this.agentAttached,
      loading: this.loading,
      hasDirtyInput: this.hasDirtyInput,
      isNewTab: this.isNewTabPage(),
      discarded: this.discarded,
      sleeping: this.sleeping,
      url,
      ...this.owner.spaces?.savedTabFlags(this.spaceId, url),
    };
  }

  state() {
    const wc = this.wc;
    const isNewTab = this.isNewTabPage();
    const history = wc.navigationHistory;
    return {
      id: this.id,
      title: this.title || (isNewTab ? t('tab.newTab') : this.url || t('tab.newTab')),
      url: this.url,
      pendingUrl: this.pendingAddress?.url,
      isNewTab,
      favicon: isNewTab ? 'murshid' : this.favicon,
      loading: this.loading,
      audible: this.audible,
      muted: wc.isAudioMuted(),
      crashed: this.crashed,
      sleeping: this.sleeping,
      discarded: this.discarded,
      spaceId: this.spaceId,
      groupId: this.ctx.crx?.groupIdOfTab?.(this.id) ?? -1,
      agentAttached: this.agentAttached,
      agentMutating: this.agentMutating,
      agentName: this.agentName,
      canGoBack: history.canGoBack(),
      canGoForward: history.canGoForward(),
      zoom: Math.round(wc.getZoomFactor() * 100),
      secure: /^https:/i.test(this.url) || /^(murshid|chrome-extension):/i.test(this.url),
    };
  }

  changed() {
    this.owner.scheduleState();
  }

  wire() {
    const wc = this.wc;
    this.ctx.privacy?.attach(wc);
    wc.on('page-title-updated', (_event, title) => {
      // The load-error page keeps the failed site's name as its title, and its
      // own title must not land in that site's history entry.
      if (this.errorFor) return;
      this.title = title;
      if (!this.owner.incognito) this.ctx.history?.setTitle(this.url, title);
      this.changed();
    });
    wc.on('page-favicon-updated', (_event, favicons) => {
      this.favicon = favicons?.find((href) => /^(https?|data):/i.test(href)) || null;
      if (this.favicon && !this.owner.incognito) this.ctx.history?.setFavicon(this.url, this.favicon);
      this.changed();
    });
    wc.on('did-start-loading', () => {
      this.loading = true;
      this.changed();
    });
    wc.on('did-stop-loading', () => {
      this.loading = false;
      this.changed();
    });
    wc.on('did-finish-load', () => {
      if (!this.owner.incognito) this.ctx.boosts?.applyToTab?.(this);
    });
    wc.on('did-start-navigation', (details) => {
      if (details.isMainFrame && !details.isSameDocument) {
        if (!details.url.startsWith('murshid://error')) this.errorFor = null;
        this.favicon = null;
        this.hasDirtyInput = false;
      }
    });
    wc.on('did-navigate', (_event, url, httpResponseCode) => {
      this.pendingAddress = null;
      // Electron focuses the new renderer at commit, after selectTab has
      // already focused the address bar. Keep typing in the same field.
      if (this === this.owner.activeTab && this.isNewTabPage() && wc.isFocused()) {
        if (this.initialUrl) this.owner.ui.focus();
        else this.owner.focusOmnibox();
      }
      this.initialUrl = '';
      this.hasDirtyInput = false;
      this.ctx.httpsOnly?.clearUpgrade?.(wc.id, url);
      this.ctx.mcp?.bumpNavigation?.(this.id);
      const failed = errorPageTarget(url);
      const fresh = Boolean(failed) && failed === this.freshErrorFor;
      this.freshErrorFor = null;
      try {
        dropStandInEntries(wc.navigationHistory, url, { fresh });
      } catch (error) {
        console.warn('[murshid] could not tidy tab history:', error);
      }
      // Only error pages this tab made stand for their address (Back and Forward
      // can bring one back); any other murshid://error URL is just a page.
      this.errorFor = failed && this.errorPages.has(failed) ? failed : null;
      if (this.errorFor) this.title = this.errorFor.replace(/^https?:\/\//, '').split('/')[0];
      // typedPending is set by the address bar; the first commit after it is the typed visit.
      const typed = Boolean(this.typedPending);
      this.typedPending = false;
      if (!(httpResponseCode >= 400) && !this.owner.incognito) this.ctx.history?.recordVisit(url, { typed });
      this.lastVisitUrl = url;
      this.ctx.scheduleSessionSave?.();
      this.changed();
    });
    wc.on('did-navigate-in-page', (_event, url, isMainFrame) => {
      if (!isMainFrame) return;
      // Single-page apps change the URL without loading; a new #fragment alone is not a visit.
      const withoutHash = (u) => String(u || '').split('#')[0];
      if (withoutHash(url) !== withoutHash(this.lastVisitUrl) && !this.owner.incognito) {
        this.ctx.history?.recordVisit(url, { title: this.title });
      }
      this.lastVisitUrl = url;
      this.ctx.scheduleSessionSave?.();
      this.changed();
    });
    wc.on('audio-state-changed', (event) => {
      this.audible = Boolean(event.audible);
      this.changed();
    });
    wc.on('zoom-changed', (_event, direction) => {
      const level = wc.getZoomLevel() + (direction === 'in' ? 0.5 : -0.5);
      wc.setZoomLevel(Math.max(-8, Math.min(9, level)));
      this.changed();
    });
    wc.on('did-fail-load', (_event, code, description, validatedURL, isMainFrame) => {
      if (!isMainFrame || code === ERROR_ABORTED) return;
      if (validatedURL.startsWith('murshid://')) return;
      const upgrade = this.ctx.httpsOnly?.consumeUpgradeFailure?.(wc.id, validatedURL);
      const targetUrl = upgrade?.httpUrl || validatedURL;
      const query = new URLSearchParams({
        url: targetUrl,
        code: String(code),
        description,
        ...(upgrade ? { mode: 'https' } : {}),
      });
      // did-navigate for the error page sets errorFor and tidies the history.
      this.errorPages.delete(targetUrl);
      this.errorPages.add(targetUrl);
      if (this.errorPages.size > MAX_ERROR_PAGES) this.errorPages.delete(this.errorPages.values().next().value);
      this.freshErrorFor = targetUrl;
      this.wc.loadURL(`${ERROR_PAGE}?${query}`).catch(() => {});
    });
    wc.on('console-message', (details) => {
      if (this.owner.incognito) return;
      this.ctx.mcp?.recordConsole?.(this.id, {
        level: details.level,
        message: details.message,
        sourceId: details.sourceId,
        line: details.lineNumber,
        at: Date.now(),
      });
    });
    wc.on('render-process-gone', (_event, details) => {
      if (details.reason === 'clean-exit') return;
      this.pendingAddress = null;
      this.crashed = true;
      this.loading = false;
      this.changed();
    });
    wc.on('enter-html-full-screen', () => this.owner.setHtmlFullscreen(true));
    wc.on('leave-html-full-screen', () => this.owner.setHtmlFullscreen(false));
    wc.on('found-in-page', (_event, result) => this.owner.sendFindResult(this, result));
    wc.on('context-menu', (_event, params) => this.ctx.contextMenu(this, params));
    wc.on('will-prevent-unload', (event) => {
      if (confirmLeave(this.owner.win)) event.preventDefault();
      else if (this.pendingClose) {
        const pending = this.pendingClose;
        this.pendingClose = null;
        pending.resolve(false);
      }
    });
    wc.on('did-create-window', (win) => guardPopup(this.ctx, win));
    wc.on('before-input-event', (event, input) => this.ctx.commands.handleInput(event, input, this.owner, { fromPage: true }));
    wc.on('will-navigate', (event) => {
      if (/^chrome:\/\//i.test(event.url)) {
        event.preventDefault();
        this.load(event.url);
      }
    });

    wc.setWindowOpenHandler((details) => {
      const url = mapInternal(details.url);
      if (/^chrome:/i.test(url) || /^javascript:/i.test(url)) return { action: 'deny' };
      if (url !== details.url) {
        this.owner.addTab({ url, active: details.disposition !== 'background-tab', after: this });
        return { action: 'deny' };
      }
      if (details.disposition === 'new-window') {
        // A popup with window features (sign-in windows, payment flows): give it a
        // real window so window.opener keeps working.
        const ses = typeof this.owner.session === 'function' ? this.owner.session() : this.ctx.ses;
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            autoHideMenuBar: true,
            icon: this.ctx.icon,
            backgroundColor: '#ffffff',
            webPreferences: tabWebPreferences(ses),
          },
        };
      }
      return {
        action: 'allow',
        createWindow: (options) => {
          const tab = this.owner.addTab({
            webContents: options.webContents,
            webPreferences: options.webPreferences,
            active: details.disposition !== 'background-tab',
            after: this,
          });
          return tab.wc;
        },
      };
    });
  }

  destroy() {
    try {
      if (!this.wc.isDestroyed()) this.wc.close({ waitForBeforeUnload: false });
    } catch {
      // Already gone.
    }
  }
}

module.exports = { Tab, tabWebPreferences, errorPageTarget, dropStandInEntries };
