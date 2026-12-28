'use strict';

const { Menu, clipboard, shell } = require('electron');
const { t, number, percent } = require('./i18n');

const { bloodMenu, handleBloodMenu } = require('./blood/view');

const isMac = process.platform === 'darwin';

const GROUP_COLORS = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];

/** macOS application menu. Windows and Linux have none (keys: commands.js). */
function installAppMenu(ctx) {
  if (!isMac) {
    Menu.setApplicationMenu(null);
    return;
  }
  const c = ctx.commands.run;
  const w = () => ctx.lastFocusedWindow();
  const item = (key, accelerator, fn) => ({
    label: t(key), accelerator, click: () => { if (!handleBloodMenu(ctx, key)) fn(w()); },
  });
  const role = (name, key) => ({ role: name, label: t(key) });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'Murshid',
      submenu: [
        item('mac.about', undefined, c.about),
        item('page.updates.check', undefined, c.updates),
        { type: 'separator' },
        item('mac.settings', 'Cmd+,', c.settings),
        { type: 'separator' },
        role('services', 'mac.services'),
        { type: 'separator' },
        role('hide', 'mac.hide'),
        role('hideOthers', 'mac.hideOthers'),
        role('unhide', 'mac.unhide'),
        { type: 'separator' },
        { label: t('mac.quit'), accelerator: 'Cmd+Q', click: () => ctx.quit() },
      ],
    },
    {
      label: t('mac.file'),
      submenu: [
        item('mac.newTab', 'Cmd+T', c.newTab),
        item('mac.newWindow', 'Cmd+N', c.newWindow),
        ...bloodMenu(ctx),
        item('mac.newIncognito', 'Cmd+Shift+N', c.newIncognito),
        item('mac.reopenTab', 'Cmd+Shift+T', c.reopenTab),
        item('mac.openLocation', 'Cmd+L', c.focusOmnibox),
        { type: 'separator' },
        item('mac.closeTab', 'Cmd+W', c.closeTab),
        item('mac.closeWindow', 'Cmd+Shift+W', c.closeWindow),
        { type: 'separator' },
        item('mac.print', 'Cmd+P', c.print),
      ],
    },
    {
      label: t('mac.edit'),
      submenu: [
        role('undo', 'mac.undo'), role('redo', 'mac.redo'), { type: 'separator' },
        role('cut', 'mac.cut'), role('copy', 'mac.copy'), role('paste', 'mac.paste'),
        role('pasteAndMatchStyle', 'mac.pasteAndMatchStyle'),
        role('delete', 'mac.delete'), role('selectAll', 'mac.selectAll'), { type: 'separator' },
        // Cmd+F is page-yieldable so Google Docs / web editors get first crack;
        // unhandled Cmd+F still opens Find via commands-preload.js.
        item('mac.find', undefined, c.find),
        item('mac.findNext', 'Cmd+G', c.findNext),
        item('mac.findPrev', 'Cmd+Shift+G', c.findPrev),
      ],
    },
    {
      label: t('mac.view'),
      submenu: [
        item('mac.reload', 'Cmd+R', c.reload),
        item('mac.hardReload', 'Cmd+Shift+R', c.hardReload),
        { type: 'separator' },
        item('mac.actualSize', 'Cmd+0', c.zoomReset),
        item('mac.zoomIn', 'Cmd+=', c.zoomIn),
        item('mac.zoomOut', 'Cmd+-', c.zoomOut),
        { type: 'separator' },
        item('mac.toggleSidebar', 'Cmd+\\', c.toggleSidebar),
        item('mac.switchLayout', undefined, c.switchLayout),
        item('mac.webBrainPanel', 'Alt+Shift+W', c.webBrain),
        { type: 'separator' },
        item('mac.fullscreen', 'Ctrl+Cmd+F', c.fullscreen),
        item('mac.viewSource', 'Cmd+Alt+U', c.viewSource),
        item('mac.devTools', 'Cmd+Alt+I', c.devTools),
      ],
    },
    {
      label: t('mac.history'),
      submenu: [
        item('mac.back', 'Cmd+[', c.back),
        item('mac.forward', 'Cmd+]', c.forward),
        item('mac.home', 'Cmd+Shift+H', c.home),
      ],
    },
    {
      label: t('mac.tab'),
      submenu: [
        item('mac.nextTab', 'Cmd+Alt+Right', c.nextTab),
        item('mac.prevTab', 'Cmd+Alt+Left', c.prevTab),
        ...Array.from({ length: 9 }, (_, i) => ({
          label: i === 8 ? t('mac.lastTab') : t('mac.tabN', { n: number(i + 1) }),
          accelerator: `Cmd+${i + 1}`,
          click: () => c.selectIndex(w(), i + 1),
        })),
      ],
    },
    {
      label: t('mac.window'),
      role: 'windowMenu',
      submenu: [
        role('minimize', 'mac.minimize'),
        role('zoom', 'mac.zoom'),
        { type: 'separator' },
        role('front', 'mac.front'),
      ],
    },
  ]));
}

/** The toolbar's "⋮" menu. */
function popupMainMenu(ctx, w, { x, y }) {
  const c = ctx.commands.run;
  const tab = w.activeTab;
  const zoom = tab ? Math.round(tab.wc.getZoomFactor() * 100) : 100;
  const mod = isMac ? 'Cmd' : 'Ctrl';
  const companion = ctx.companion.status();
  const isArc = ctx.settings?.get?.('layoutMode') === 'arc';
  const isWebPage = Boolean(tab?.url && /^https?:/i.test(tab.url));

  // Ad blocking for the site in this tab; unticking allows its ads.
  const adblock = ctx.adblockSite(tab);
  const adblockItems = adblock ? [
    {
      label: t('menu.blockAds', { host: adblock.site }),
      type: 'checkbox',
      checked: !adblock.allowed,
      click: () => ctx.toggleAdblock(tab),
    },
    {
      label: t('menu.clearCookies', { host: adblock.site }),
      click: () => c.clearSiteCookies(w),
    },
  ] : [];

  const menu = Menu.buildFromTemplate([
    { label: t('menu.newTab'), accelerator: `${mod}+T`, click: () => c.newTab(w) },
    { label: t('menu.newWindow'), accelerator: `${mod}+N`, click: () => c.newWindow() },
    ...bloodMenu(ctx, w),
    { label: t('menu.newIncognito'), accelerator: `${mod}+Shift+N`, click: () => c.newIncognito() },
    { label: t('menu.reopenTab'), accelerator: `${mod}+Shift+T`, click: () => c.reopenTab(w) },
    { type: 'separator' },
    ...(!w.incognito ? [{ label: t('menu.webBrainPanel'), accelerator: 'Alt+Shift+W', click: () => c.webBrain(w) }] : []),
    {
      label: t(companion.running ? 'menu.companionRunning' : companion.found ? 'menu.companionStart' : 'menu.companionGet'),
      click: () => ctx.companion.openPanel(w),
    },
    {
      label: isArc ? t('menu.switchChrome') : t('menu.switchArc'),
      click: () => c.switchLayout(w),
    },
    { type: 'separator' },
    {
      label: t('menu.zoom', { zoom: percent(zoom) }),
      submenu: [
        { label: t('menu.zoomIn'), accelerator: `${mod}+=`, click: () => c.zoomIn(w) },
        { label: t('menu.zoomOut'), accelerator: `${mod}+-`, click: () => c.zoomOut(w) },
        { label: t('menu.zoomReset'), accelerator: `${mod}+0`, click: () => c.zoomReset(w) },
      ],
    },
    { label: t('menu.find'), accelerator: `${mod}+F`, click: () => c.find(w) },
    { label: t('menu.print'), accelerator: `${mod}+P`, click: () => c.print(w) },
    { label: t('menu.downloadsFolder'), click: () => shell.openPath(ctx.downloads.folder()) },
    ...adblockItems,
    { type: 'separator' },
    {
      label: t('menu.moreTools'),
      submenu: [
        ...(!w.incognito ? [
          { label: t('menu.openAsApp'), enabled: isWebPage, click: () => c.openAsApp(w) },
          { label: t('menu.boostSite'), enabled: isWebPage, click: () => c.boostSite(w) },
          { label: t('menu.zapElement'), enabled: isWebPage, click: () => c.zapElement(w) },
          { label: t('menu.newEasel'), click: () => c.newEasel(w) },
          { type: 'separator' },
        ] : []),
        { label: t('menu.devTools'), accelerator: 'F12', click: () => c.devTools(w) },
        { label: t('menu.viewSource'), accelerator: `${mod}+U`, click: () => c.viewSource(w) },
        { label: t('menu.inspectPanel'), enabled: Boolean(w.panelContents()), click: () => c.panelDevTools(w) },
        { label: t('menu.inspectUI'), click: () => c.uiDevTools(w) },
        { type: 'separator' },
        { label: t('menu.copyAddress'), enabled: Boolean(tab?.url), click: () => clipboard.writeText(tab.url) },
      ],
    },
    { type: 'separator' },
    { label: t('menu.settings'), click: () => c.settings(w) },
    { label: t('menu.about'), click: () => c.about(w) },
    {
      label: ctx.updates?.snapshot().status === 'available'
        ? t('menu.updateAvailable', { version: ctx.updates.snapshot().latestVersion })
        : t('page.updates.check'),
      click: () => c.updates(w),
    },
    { type: 'separator' },
    { label: t('menu.exit'), accelerator: isMac ? 'Cmd+Q' : `${mod}+Shift+Q`, click: () => ctx.quit() },
  ]);
  menu.popup({ window: w.win, x: Math.round(x), y: Math.round(y) });
}

function popupTabMenu(ctx, w, tab, { x, y }) {
  const tabs = w.tabsInLayout();
  const groupId = ctx.crx?.groupIdOfTab?.(tab.id) ?? -1;
  const groups = ctx.crx?.groupsForWindow?.(w.id) || [];
  const isWeb = /^https?:/i.test(tab.url || '');
  const groupSubmenu = !w.incognito && ctx.crx ? [
    {
      label: t('tabMenu.newGroup'),
      click: () => ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { tabIds: [tab.id] }),
    },
    ...(groups.length ? [{ type: 'separator' }] : []),
    ...groups.map((g) => ({
      label: g.title || t('tabMenu.groupUnnamed', { id: g.id }),
      type: 'checkbox',
      checked: g.id === groupId,
      click: () => ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { groupId: g.id, tabIds: [tab.id] }),
    })),
    ...(groupId > 0 ? [
      { type: 'separator' },
      { label: t('tabMenu.ungroup'), click: () => ctx.crx.handlers['tabs.ungroup'].call(ctx.crx, {}, [tab.id]) },
    ] : []),
  ] : [];

  const arcItems = w.spaces && isWeb ? [
    {
      label: t('tabMenu.pinToSpace'),
      click: () => {
        w.spaces.pinTab({ spaceId: tab.spaceId, url: tab.url, title: tab.title, favicon: tab.favicon });
        ctx.refreshAllWindows?.();
      },
    },
    {
      label: t('tabMenu.addFavorite'),
      click: () => {
        w.spaces.addFavorite({ spaceId: tab.spaceId, url: tab.url, title: tab.title, favicon: tab.favicon });
        ctx.refreshAllWindows?.();
      },
    },
  ] : [];

  const menu = Menu.buildFromTemplate([
    { label: t('tabMenu.newTabRight'), click: () => w.addTab({ after: tab }) },
    { type: 'separator' },
    { label: t('tabMenu.reload'), click: () => tab.reload() },
    { label: t('tabMenu.duplicate'), click: () => w.addTab({ url: tab.url, after: tab }) },
    { label: t(tab.wc.isAudioMuted() ? 'tabMenu.unmute' : 'tabMenu.mute'), click: () => { tab.wc.setAudioMuted(!tab.wc.isAudioMuted()); w.scheduleState(); } },
    {
      label: t('tabMenu.sleep'),
      enabled: tab !== w.activeTab && !tab.discarded,
      click: () => ctx.commands.run.sleepTab(w, tab),
    },
    ...(!w.incognito ? [{ label: t('tabMenu.openWebBrain'), click: () => { w.selectTab(tab); ctx.crx.clickAction(w); } }] : []),
    ...(groupSubmenu.length ? [{ label: t('tabMenu.group'), submenu: groupSubmenu }] : []),
    ...arcItems,
    { type: 'separator' },
    { label: t('tabMenu.close'), click: () => w.closeTab(tab) },
    {
      label: t('tabMenu.closeOthers'),
      enabled: tabs.length > 1,
      click: () => tabs.filter((other) => other !== tab).forEach((other) => w.closeTab(other)),
    },
    {
      label: t('tabMenu.closeRight'),
      enabled: tabs.indexOf(tab) < tabs.length - 1,
      click: () => tabs.slice(tabs.indexOf(tab) + 1).forEach((other) => w.closeTab(other)),
    },
    { type: 'separator' },
    { label: t('tabMenu.reopen'), enabled: w.closedTabs.length > 0, click: () => w.reopenClosedTab() },
  ]);
  menu.popup({ window: w.win, x: Math.round(x), y: Math.round(y) });
}

function popupGroupMenu(ctx, w, group, { x, y }) {
  if (!ctx.crx || !group) return;
  const menu = Menu.buildFromTemplate([
    {
      label: t(group.collapsed ? 'groupMenu.expand' : 'groupMenu.collapse'),
      click: () => ctx.crx.updateGroup(group.id, { collapsed: !group.collapsed }),
    },
    {
      label: t('groupMenu.color'),
      submenu: GROUP_COLORS.map((color) => ({
        label: color,
        type: 'radio',
        checked: group.color === color,
        click: () => ctx.crx.updateGroup(group.id, { color }),
      })),
    },
    { label: t('groupMenu.ungroup'), click: () => ctx.crx.ungroupAll(group.id) },
    {
      label: t('groupMenu.closeAll'),
      click: () => {
        for (const id of [...group.tabIds]) {
          const tab = w.getTab(id);
          if (tab) w.closeTab(tab);
        }
      },
    },
  ]);
  menu.popup({ window: w.win, x: Math.round(x), y: Math.round(y) });
}

module.exports = { installAppMenu, popupMainMenu, popupTabMenu, popupGroupMenu, GROUP_COLORS };
