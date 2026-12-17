'use strict';

// Browser commands and their keyboard shortcuts.
// Reserved shortcuts are intercepted in before-input-event (Windows/Linux) or
// the application menu (macOS). Page-yieldable shortcuts (Mod+F, Mod+K, Mod+S)
// let the page handle keydown first and run here if unhandled via commands-preload.js.

const isMac = process.platform === 'darwin';

const PAGE_YIELDABLE = new Set(['mod:f', 'mod:k', 'mod:s']);

function createCommands(ctx) {
  const tabOf = (w) => w?.activeTab || null;
  // Tab.reload tries a failed address again instead of reloading murshid://error.
  const reload = (w, hard = false) => tabOf(w)?.reload(hard);
  const zoom = (w, delta) => {
    const tab = tabOf(w);
    if (!tab) return;
    const wc = tab.wc;
    const level = delta === 0 ? 0 : Math.max(-8, Math.min(9, wc.getZoomLevel() + delta));
    wc.setZoomLevel(level);
    w.scheduleState();
  };

  const run = {
    newTab: (w) => {
      if (w && ctx.settings?.get?.('layoutMode') === 'arc' && !w.appMode) {
        w.focusOmnibox({ commandBar: true });
        return;
      }
      (w || ctx.createWindow({ empty: true })).addTab({ url: 'murshid://newtab' });
    },
    newWindow: () => ctx.createWindow({}),
    newIncognito: () => ctx.createWindow({ incognito: true }),
    closeTab: (w) => w && w.closeTab(tabOf(w)),
    closeWindow: (w) => w?.win.close(),
    reopenTab: (w) => w?.reopenClosedTab(),
    nextTab: (w) => w?.cycleTab(1),
    prevTab: (w) => w?.cycleTab(-1),
    selectIndex: (w, n) => w?.selectTabIndex(n),
    focusOmnibox: (w) => w?.focusOmnibox(),
    reload: (w) => reload(w),
    hardReload: (w) => reload(w, true),
    stop: (w) => tabOf(w)?.wc.stop(),
    back: (w) => { const h = tabOf(w)?.wc.navigationHistory; if (h?.canGoBack()) h.goBack(); },
    forward: (w) => { const h = tabOf(w)?.wc.navigationHistory; if (h?.canGoForward()) h.goForward(); },
    home: (w) => tabOf(w)?.load('murshid://newtab'),
    find: (w) => { if (w) { w.ui.focus(); w.ui.send('murshid:find-open'); } },
    findNext: (w) => w?.ui.send('murshid:find-step', 1),
    findPrev: (w) => w?.ui.send('murshid:find-step', -1),
    zoomIn: (w) => zoom(w, 0.5),
    zoomOut: (w) => zoom(w, -0.5),
    zoomReset: (w) => zoom(w, 0),
    devTools: (w) => {
      const wc = tabOf(w)?.wc;
      if (!wc) return;
      if (wc.isDevToolsOpened()) wc.closeDevTools();
      else wc.openDevTools({ mode: 'detach' });
    },
    panelDevTools: (w) => w?.panelContents()?.openDevTools({ mode: 'detach' }),
    uiDevTools: (w) => w?.ui.openDevTools({ mode: 'detach' }),
    viewSource: (w) => {
      const url = tabOf(w)?.url;
      if (url && /^https?:/i.test(url)) w.addTab({ url: `view-source:${url}`, after: tabOf(w) });
    },
    print: (w) => tabOf(w)?.wc.print(),
    fullscreen: (w) => w && w.win.setFullScreen(!w.win.isFullScreen()),
    webBrain: (w) => w && !w.incognito && ctx.crx.togglePanelForActiveTab(w),
    webBrainCommand: (w, name) => !w?.incognito && ctx.sendExtensionCommand(w, name),
    toggleSidebar: (w) => {
      if (ctx.settings?.get?.('layoutMode') !== 'arc') return;
      const show = w?.sidebarConstrained || ctx.settings.get('sidebarCollapsed');
      if (w?.sidebarConstrained) ctx.crx.closePanelInWindow(w);
      ctx.settings.set('sidebarCollapsed', !show);
      ctx.refreshAllWindows?.();
      w?.layout();
    },
    switchLayout: () => {
      const next = ctx.settings?.get?.('layoutMode') === 'arc' ? 'chrome' : 'arc';
      ctx.settings?.set?.('layoutMode', next);
      ctx.settings?.set?.('layoutChosen', true);
      ctx.refreshAllWindows?.();
      ctx.windows?.forEach((win) => win.layout());
    },
    clearSiteCookies: (w) => ctx.clearSiteCookies?.(tabOf(w)),
    openAsApp: (w) => {
      if (w?.incognito) return;
      const url = tabOf(w)?.url;
      if (url && /^https?:/i.test(url)) ctx.createWindow({ url, appMode: true });
    },
    sleepTab: (w, targetTab) => {
      const tab = targetTab || tabOf(w);
      if (!tab || !w) return;
      if (tab === w.activeTab && w.tabs.length > 1) w.cycleTab(1);
      if (tab !== w.activeTab) tab.discard?.();
    },
    newEasel: (w) => {
      if (w?.incognito) return;
      const easel = ctx.easels?.create?.();
      if (easel) (w || ctx.createWindow({ empty: true })).addTab({ url: `murshid://easel/?id=${encodeURIComponent(easel.id)}` });
    },
    boostSite: (w) => {
      if (w?.incognito) return;
      const tab = tabOf(w);
      if (tab && /^https?:/i.test(tab.url)) {
        w.addTab({ url: `murshid://boost/?host=${encodeURIComponent(new URL(tab.url).hostname)}`, after: tab });
      }
    },
    zapElement: (w) => ctx.zapElementInTab?.(w, tabOf(w)),
    toggleHttpsOnly: () => {
      ctx.settings?.set?.('httpsOnly', !ctx.settings?.get?.('httpsOnly'));
    },
    stopAgents: () => ctx.stopAllAgents?.(),
    newGroup: (w) => {
      const tab = tabOf(w);
      if (tab && ctx.crx && !w?.incognito) {
        ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { tabIds: [tab.id] });
      }
    },
    settings: (w) => (w || ctx.createWindow({ empty: true })).addTab({ url: 'murshid://settings' }),
    updates: (w) => (w || ctx.createWindow({ empty: true })).addTab({ url: 'murshid://updates' }),
    about: (w) => (w || ctx.createWindow({ empty: true })).addTab({ url: 'murshid://about' }),
    quit: () => ctx.quit(),
  };

  // [key, modifiers, command, arg]. "mod" is Ctrl (Cmd on macOS).
  const bindings = [
    ['t', 'mod', 'newTab'],
    ['n', 'mod', 'newWindow'],
    ['n', 'mod+shift', 'newIncognito'],
    ['w', 'mod', 'closeTab'],
    ['F4', 'ctrl', 'closeTab'],
    ['w', 'mod+shift', 'closeWindow'],
    ['t', 'mod+shift', 'reopenTab'],
    ['Tab', 'ctrl', 'nextTab'],
    ['Tab', 'ctrl+shift', 'prevTab'],
    ['PageDown', 'ctrl', 'nextTab'],
    ['PageUp', 'ctrl', 'prevTab'],
    ['l', 'mod', 'focusOmnibox'],
    ['d', 'alt', 'focusOmnibox'],
    ['F6', '', 'focusOmnibox'],
    ['k', 'mod', 'focusOmnibox'],
    ['s', 'mod', 'toggleSidebar'],
    ['\\', 'mod', 'toggleSidebar'],
    ['r', 'mod', 'reload'],
    ['F5', '', 'reload'],
    ['r', 'mod+shift', 'hardReload'],
    ['F5', 'shift', 'hardReload'],
    ['F5', 'ctrl', 'hardReload'],
    ['ArrowLeft', 'alt', 'back'],
    ['ArrowRight', 'alt', 'forward'],
    ['[', 'mod', 'back'],
    [']', 'mod', 'forward'],
    ['Home', 'alt', 'home'],
    ['f', 'mod', 'find'],
    ['F3', '', 'findNext'],
    ['F3', 'shift', 'findPrev'],
    ['g', 'mod', 'findNext'],
    ['g', 'mod+shift', 'findPrev'],
    ['=', 'mod', 'zoomIn'],
    ['+', 'mod', 'zoomIn'],
    ['+', 'mod+shift', 'zoomIn'],
    ['-', 'mod', 'zoomOut'],
    ['0', 'mod', 'zoomReset'],
    ['F12', '', 'devTools'],
    ['i', 'mod+shift', 'devTools'],
    ['j', 'mod+shift', 'devTools'],
    ['u', 'mod', 'viewSource'],
    ['p', 'mod', 'print'],
    ['F11', '', 'fullscreen'],
    ['w', 'alt+shift', 'webBrain'],
    [',', 'alt+shift', 'webBrainCommand', 'decrease-ui-scale'],
    ['.', 'alt+shift', 'webBrainCommand', 'increase-ui-scale'],
    ['q', 'mod+shift', 'quit'],
  ];
  for (let n = 1; n <= 9; n += 1) bindings.push([String(n), isMac ? 'mod' : 'ctrl', 'selectIndex', n]);

  function modifiersMatch(input, spec) {
    const want = new Set(spec ? spec.split('+') : []);
    const ctrl = want.has('ctrl') || (!isMac && want.has('mod'));
    const meta = isMac && want.has('mod');
    return Boolean(input.control) === ctrl
      && Boolean(input.meta) === meta
      && Boolean(input.shift) === want.has('shift')
      && Boolean(input.alt) === want.has('alt');
  }

  function keyMatches(input, key) {
    if (key.length === 1) return input.key.toLowerCase() === key || input.key === key;
    return input.key === key;
  }

  function handleInput(event, input, w, { fromPage = false } = {}) {
    if (input.type !== 'keyDown' || (input.isAutoRepeat && !['Tab', 'PageDown', 'PageUp'].includes(input.key))) return;
    const modKey = isMac ? input.meta && !input.control : input.control && !input.meta;
    const yieldKey = modKey && !input.alt && !input.shift ? `mod:${String(input.key || '').toLowerCase()}` : '';
    if (fromPage && PAGE_YIELDABLE.has(yieldKey)) return; // let the page try first; commands-preload.js returns unhandled ones
    // macOS routes Cmd shortcuts through the application menu instead (except page-yieldable handled by preload).
    if (isMac && input.meta && !PAGE_YIELDABLE.has(yieldKey)) return;
    for (const [key, mods, name, arg] of bindings) {
      if (!keyMatches(input, key) || !modifiersMatch(input, mods)) continue;
      if (name === 'toggleSidebar' && ctx.settings?.get?.('layoutMode') !== 'arc') continue;
      event.preventDefault();
      try { run[name](w, arg); } catch (error) { console.error(`[murshid] ${name} failed:`, error); }
      return;
    }
  }

  function handleUnhandledFromPage(payload, w) {
    if (!payload || !w) return;
    const key = String(payload.key || '').toLowerCase();
    const mod = isMac ? payload.metaKey && !payload.ctrlKey : payload.ctrlKey && !payload.metaKey;
    if (!mod || payload.altKey || payload.shiftKey) return;
    if (key === 'f') run.find(w);
    else if (key === 'k') run.focusOmnibox(w);
    else if (key === 's' && ctx.settings?.get?.('layoutMode') === 'arc') run.toggleSidebar(w);
  }

  return { run, bindings, handleInput, handleUnhandledFromPage };
}

module.exports = { createCommands, PAGE_YIELDABLE };
