'use strict';

// Murshid browser chrome: renders the state the main process pushes and sends
// user actions back. All browsing happens in the tab views, never here.

const api = window.murshidUI;
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const platform = params.get('platform') || 'win32';
document.body.classList.add(platform === 'darwin' ? 'mac' : platform === 'linux' ? 'linux' : 'win');
if (params.get('incognito') === '1') document.body.classList.add('incognito');
if (params.get('appMode') === '1') document.body.classList.add('app-mode');

// Language (app/i18n.js) ----------------------------------------------------------

const i18n = api.i18n || { locale: 'en', dir: 'ltr', strings: {} };
document.documentElement.lang = i18n.locale;
document.documentElement.dir = i18n.dir;
const rtl = i18n.dir === 'rtl';
// Where the window's own buttons are: the caption buttons are on the right on
// Windows and Linux, the traffic lights on the left on macOS, and both swap
// sides when Chromium mirrors the frame. "start" and "end" are along the line
// of this interface, which may read the other way.
const frameRtl = i18n.frameDir === 'rtl';
const controlsOnLeft = platform === 'darwin' ? !frameRtl : frameRtl;
document.body.classList.add(controlsOnLeft === !rtl ? 'controls-start' : 'controls-end');

function t(key, vars) {
  const text = i18n.strings[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole)) : text;
}
const numberFormat = new Intl.NumberFormat(i18n.locale);
const percentFormat = new Intl.NumberFormat(i18n.locale, { style: 'percent', maximumFractionDigits: 0 });

// data-t-title / data-t-aria-label / data-t-placeholder name a string; data-t-key
// is the keyboard shortcut it mentions.
for (const el of document.querySelectorAll('[data-t-title], [data-t-aria-label], [data-t-placeholder]')) {
  const vars = { key: el.dataset.tKey || '' };
  if (el.dataset.tTitle) el.title = t(el.dataset.tTitle, vars);
  if (el.dataset.tAriaLabel) el.setAttribute('aria-label', t(el.dataset.tAriaLabel, vars));
  if (el.dataset.tPlaceholder) el.placeholder = t(el.dataset.tPlaceholder, vars);
}

const GROUP_HEX = {
  grey: '#8a8178',
  blue: '#2b6cb0',
  red: '#c53030',
  yellow: '#b7791f',
  green: '#2f855a',
  pink: '#b83280',
  purple: '#6b46c1',
  cyan: '#0987a0',
  orange: '#c05621',
};

const els = {
  chrome: $('chrome'),
  tabs: $('tabs'),
  newTab: $('new-tab'),
  sidebarToggle: $('sidebar-toggle'),
  back: $('back'),
  forward: $('forward'),
  reload: $('reload'),
  omnibox: $('omnibox'),
  address: $('address'),
  site: $('site'),
  siteSearchChip: $('site-search-chip'),
  siteSearchLabel: $('site-search-label'),
  siteSearchClear: $('site-search-clear'),
  siteSearchHint: $('site-search-hint'),
  zoom: $('zoom-chip'),
  incognitoBadge: $('incognito-badge'),
  boostBtn: $('boost-btn'),
  webbrain: $('webbrain'),
  webbrainIcon: $('webbrain-icon'),
  bloodView: $('blood-view'),
  researchStop: $('research-stop'),
  researchCount: $('research-count'),
  quota: $('quota'),
  quotaValue: $('quota-value'),
  downloads: $('downloads'),
  downloadRing: $('download-ring'),
  profileMenu: $('profile-menu'),
  menu: $('menu'),
  updates: $('updates'),
  adblock: $('adblock'),
  layoutBanner: $('layout-banner'),
  permBar: $('permission-bar'),
  permMessage: $('perm-message'),
  permDetail: $('perm-detail'),
  permScreenWrap: $('perm-screen-wrap'),
  permScreenSelect: $('perm-screen-select'),
  permAllow: $('perm-allow'),
  permOnce: $('perm-once'),
  permBlock: $('perm-block'),
  findbar: $('findbar'),
  findInput: $('find-input'),
  findCount: $('find-count'),
  sidebar: $('sidebar'),
  sidebarSplitter: $('sidebar-splitter'),
  spaceDot: $('space-dot'),
  spaceName: $('space-name'),
  spaceAdd: $('space-add'),
  favAdd: $('fav-add'),
  favoritesGrid: $('favorites-grid'),
  folderAdd: $('folder-add'),
  pinAdd: $('pin-add'),
  pinnedList: $('pinned-list'),
  todayClear: $('today-clear'),
  sidebarNewTab: $('sidebar-new-tab'),
  todayList: $('today-list'),
  archiveDrawer: $('archive-drawer'),
  archiveFilter: $('archive-filter'),
  archiveList: $('archive-list'),
  spaceSwitcher: $('space-switcher'),
  libArchive: $('lib-archive'),
  libEasel: $('lib-easel'),
  libBoost: $('lib-boost'),
  panelHeader: $('panel-header'),
  panelTitle: $('panel-title'),
  splitter: $('splitter'),
  caption: $('caption'),
};

// Populate static localized text nodes.
$('layout-banner-title').textContent = t('welcome.title');
$('layout-banner-desc').textContent = t('welcome.desc');
$('from-chrome').textContent = t('welcome.fromChrome');
$('choose-chrome-title').textContent = t('welcome.chromeTitle');
$('choose-chrome-desc').textContent = t('welcome.chromeDesc');
$('choose-arc-title').textContent = t('welcome.arcTitle');
$('choose-arc-desc').textContent = t('welcome.arcDesc');
els.incognitoBadge.textContent = t('ui.incognito');
$('fav-label').textContent = t('arc.favorites');
els.favAdd.textContent = t('arc.add');
$('pinned-label').textContent = t('arc.pinned');
els.folderAdd.textContent = t('arc.folder');
els.pinAdd.textContent = t('arc.pin');
$('today-label').textContent = t('arc.today');
els.todayClear.textContent = t('arc.clearToday');
$('archive-label').textContent = t('arc.archive');
els.archiveFilter.placeholder = t('arc.archiveSearch');
$('lib-archive-label').textContent = t('arc.archive');
$('lib-easel-label').textContent = t('arc.easels');
$('lib-boost-label').textContent = t('arc.boosts');

let state = { tabs: [], activeId: null, panel: null, groups: [], layoutMode: 'chrome', layoutChosen: true };
let editing = false; // the address bar holds what the user is typing
let archiveOpen = false;
const tabEls = new Map();

const MURSHID_ICON = '../../assets/icons/murshid.svg';

function activeTab() {
  return state.tabs.find((t) => t.id === state.activeId) || null;
}

// -------------------------------------------------------------------- tabs

function faviconFor(tab) {
  if (tab.crashed) return { svg: 'i-warn' };
  if (tab.loading) return { spinner: true };
  if (tab.favicon === 'murshid' || tab.isNewTab) return { img: MURSHID_ICON };
  if (/^chrome-extension:/.test(tab.url) && state.webBrain?.icon) return { img: state.webBrain.icon };
  if (/^murshid:/.test(tab.url)) return { img: MURSHID_ICON };
  if (tab.favicon) return { img: tab.favicon };
  return { svg: 'i-globe' };
}

function renderFavicon(holder, tab) {
  const f = faviconFor(tab);
  const key = JSON.stringify(f);
  if (holder.dataset.key === key) return;
  holder.dataset.key = key;
  holder.textContent = '';
  if (f.spinner) {
    const s = document.createElement('i');
    s.className = 'spinner';
    holder.append(s);
  } else if (f.img) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.src = f.img;
    img.onerror = () => { holder.dataset.key = ''; holder.innerHTML = '<svg><use href="#i-globe"/></svg>'; };
    holder.append(img);
  } else {
    holder.innerHTML = `<svg><use href="#${f.svg}"/></svg>`;
  }
}

function createTabEl(tab) {
  const el = document.createElement('div');
  el.className = 'tab';
  el.setAttribute('role', 'tab');
  el.dataset.id = String(tab.id);
  el.innerHTML = `
    <span class="favicon"></span>
    <span class="title" dir="auto"></span>
    <button class="audio" hidden tabindex="-1"></button>
    <button class="close" tabindex="-1"><svg><use href="#i-close"/></svg></button>`;
  el.querySelector('.close').setAttribute('aria-label', t('ui.closeTab'));
  el.querySelector('.close').addEventListener('click', (event) => {
    event.stopPropagation();
    api.invoke('closeTab', Number(el.dataset.id));
  });
  el.querySelector('.audio').addEventListener('click', (event) => {
    event.stopPropagation();
    api.invoke('mute', Number(el.dataset.id));
  });
  el.addEventListener('pointerdown', (event) => onTabPointerDown(event, el));
  el.addEventListener('auxclick', (event) => {
    if (event.button === 1) api.invoke('closeTab', Number(el.dataset.id));
  });
  el.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    api.invoke('tabMenu', Number(el.dataset.id), { x: event.clientX, y: event.clientY });
  });
  return el;
}

function renderTabs() {
  if (state.layoutMode === 'arc' || state.appMode) return;
  for (const chip of els.tabs.querySelectorAll('.group-chip')) chip.remove();
  const groupMap = new Map((state.groups || []).map((g) => [g.id, g]));
  const emittedGroups = new Set();
  const seen = new Set();

  const desiredChildren = [];
  state.tabs.forEach((tab) => {
    const group = tab.groupId > 0 ? groupMap.get(tab.groupId) : null;
    if (group && !emittedGroups.has(group.id)) {
      emittedGroups.add(group.id);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'group-chip';
      chip.style.setProperty('--group-color', GROUP_HEX[group.color] || GROUP_HEX.gold || '#a87a22');
      chip.textContent = group.title || t('tabMenu.groupUnnamed', { id: group.id });
      chip.addEventListener('click', () => api.invoke('toggleGroupCollapse', group.id));
      chip.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        api.invoke('groupMenu', group.id, { x: e.clientX, y: e.clientY });
      });
      desiredChildren.push(chip);
    }

    let el = tabEls.get(tab.id);
    if (!el) {
      el = createTabEl(tab);
      tabEls.set(tab.id, el);
    }
    seen.add(tab.id);
    const active = tab.id === state.activeId;
    const collapsedHidden = Boolean(group?.collapsed && !active);
    el.hidden = collapsedHidden;
    el.classList.toggle('active', active);
    el.classList.toggle('sleeping', Boolean(tab.sleeping || tab.discarded));
    el.classList.toggle('agent-active', Boolean(tab.agentAttached));
    el.classList.toggle('grouped', Boolean(group));
    if (group) el.style.setProperty('--group-color', GROUP_HEX[group.color] || '#a87a22');
    else el.style.removeProperty('--group-color');
    el.setAttribute('aria-selected', String(active));
    el.title = tab.title + (tab.displayUrl ? `\n${tab.displayUrl}` : '');
    el.querySelector('.title').textContent = tab.title;
    renderFavicon(el.querySelector('.favicon'), tab);
    const audio = el.querySelector('.audio');
    audio.hidden = !(tab.audible || tab.muted);
    audio.innerHTML = tab.muted ? '<svg><use href="#i-muted"/></svg>' : '<svg><use href="#i-sound"/></svg>';
    desiredChildren.push(el);
  });

  desiredChildren.forEach((node, idx) => {
    if (els.tabs.children[idx] !== node) els.tabs.insertBefore(node, els.tabs.children[idx] || null);
  });
  for (const [id, el] of tabEls) {
    if (!seen.has(id)) {
      el.remove();
      tabEls.delete(id);
    }
  }
  requestAnimationFrame(updateNarrowTabs);
}

// Tabs too narrow for a title show only their icon. Every tab has the same
// flex basis, so they share one width and one decision. Measured tab by tab,
// each toggle reflowed the strip before the next tab was read, and a narrow
// tab (no padding) shrinks more than a titled one, so the strip settled with
// some tabs icon-only and the rest titled.
function updateNarrowTabs() {
  const count = tabEls.size;
  const narrow = count > 0 && els.tabs.getBoundingClientRect().width / count < 72;
  for (const el of tabEls.values()) el.classList.toggle('narrow', narrow);
}

// Drag to reorder ------------------------------------------------------------

let drag = null;

function onTabPointerDown(event, el) {
  if (event.button !== 0 || event.target.closest('.close, .audio')) return;
  const id = Number(el.dataset.id);
  if (id !== state.activeId) api.invoke('selectTab', id);
  drag = { el, id, startX: event.clientX, moved: false, pointerId: event.pointerId };
  el.setPointerCapture(event.pointerId);
}

window.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const dx = event.clientX - drag.startX;
  if (!drag.moved && Math.abs(dx) < 6) return;
  if (!drag.moved) {
    drag.moved = true;
    drag.el.classList.add('dragging');
    drag.others = [...els.tabs.children].filter((c) => c !== drag.el);
  }
  drag.el.style.transform = `translateX(${dx}px)`;
});

window.addEventListener('pointerup', (event) => {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const { el, id, moved } = drag;
  drag = null;
  el.classList.remove('dragging');
  el.style.transform = '';
  if (!moved) return;
  const rect = el.getBoundingClientRect();
  const center = event.clientX - (rect.width / 2) + (rect.width / 2);
  const children = [...els.tabs.children].filter((c) => c.classList.contains('tab') && c !== el);
  // Tabs run right to left in Arabic and Persian.
  let index = children.findIndex((c) => {
    const r = c.getBoundingClientRect();
    const middle = r.left + r.width / 2;
    return rtl ? center > middle : center < middle;
  });
  if (index === -1) index = children.length;
  api.invoke('moveTab', id, index);
});

// --------------------------------------------------------------- toolbar

function prettyUrl(url) {
  if (!url) return '';
  return url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
}

function addressSubmission(tab) {
  return omni.submitting?.tabId === tab?.id ? omni.submitting : null;
}

function renderToolbar() {
  const tab = activeTab();
  els.sidebarToggle.hidden = state.layoutMode !== 'arc' || Boolean(state.appMode);
  els.back.disabled = !tab?.canGoBack;
  els.forward.disabled = !tab?.canGoForward;
  const loading = Boolean(tab?.loading);
  els.reload.querySelector('use').setAttribute('href', loading ? '#i-stop' : '#i-reload');
  els.reload.title = loading ? t('ui.stopTip') : t('ui.reloadTip', { key: 'Ctrl+R' });
  els.reload.setAttribute('aria-label', loading ? t('ui.stop') : t('ui.reload'));

  // The input stays document.activeElement after focus moves to a tab view, so
  // also check that this page has focus before treating it as in use.
  const addressInUse = document.hasFocus() && document.activeElement === els.address;
  const submitting = addressSubmission(tab);
  const address = submitting?.value ?? tab?.displayUrl;
  if (!editing && !addressInUse && !omni.siteSearch) {
    els.address.value = prettyUrl(address);
  }
  // A pending destination has no verified connection yet.
  const secure = tab?.secure && !tab.pendingUrl && !submitting;
  els.site.className = secure && address ? 'secure' : '';
  const privacy = !tab?.pendingUrl && !submitting && state.privacy;
  els.site.title = t('page.settings.privacyHeading') + (privacy ? ' · ' + t(`privacy.${privacy}`) : '');
  els.site.setAttribute('aria-label', els.site.title);
  els.site.classList.toggle('privacy-exception', privacy === 'temporary' || privacy === 'saved');
  els.site.querySelector('use')?.setAttribute('href', !address ? '#i-search' : secure ? '#i-lock' : '#i-globe');
  if (!els.site.querySelector('use')) els.site.innerHTML = '<svg><use href="#i-search"/></svg>';
  els.zoom.hidden = !tab || tab.zoom === 100;
  if (tab) els.zoom.textContent = percentFormat.format(tab.zoom / 100);

  els.incognitoBadge.hidden = !state.incognito;
  const profile = state.profile;
  els.profileMenu.hidden = !profile || Boolean(state.incognito);
  if (!els.profileMenu.hidden) {
    const avatar = els.profileMenu.firstElementChild;
    avatar.textContent = profile.icon || Array.from(profile.name)[0]?.toLocaleUpperCase(i18n.locale);
    avatar.style.backgroundColor = profile.color;
    els.profileMenu.title = `${t('profiles.title')} · ${profile.name}`;
    els.profileMenu.setAttribute('aria-label', els.profileMenu.title);
  }
  els.boostBtn.hidden = Boolean(state.incognito || !/^https?:/i.test(tab?.url || ''));
  els.boostBtn.classList.toggle('active', Boolean(state.boost?.enabled));

  const webBrainLoaded = state.webBrain?.loaded && !state.incognito;
  els.address.placeholder = t('ui.addressPlaceholder') + (webBrainLoaded ? ' · @WebBrain' : '');
  els.webbrain.hidden = Boolean(state.incognito);
  els.webbrain.disabled = !webBrainLoaded;
  els.webbrain.title = webBrainLoaded ? t('ui.webBrainTip', { key: 'Alt+Shift+W' }) : t('ui.webBrainMissing');
  if (state.webBrain?.icon && els.webbrainIcon.dataset.src !== state.webBrain.icon) {
    els.webbrainIcon.dataset.src = state.webBrain.icon;
    els.webbrainIcon.src = state.webBrain.icon;
    els.panelHeader.querySelector('img').src = state.webBrain.icon;
  }
  els.webbrain.classList.toggle('open', Boolean(state.panel));
  els.bloodView.hidden = !state.bloodView || Boolean(state.researchCount);
  els.researchStop.hidden = !state.researchCount;
  els.researchCount.textContent = state.researchCount > 1 ? state.researchCount : '';

  // The quota pill: the least remaining window across the subscriptions
  // the Companion serves (its value is computed in the main process).
  const companion = state.companion;
  els.quota.hidden = !companion?.found || Boolean(state.incognito);
  if (companion?.found) {
    const tightest = companion.quota?.tightest;
    els.quota.classList.toggle('off', !companion.running);
    els.quota.classList.toggle('low', Boolean(tightest) && tightest.remaining <= 10);
    const pct = tightest ? percentFormat.format(tightest.remaining / 100) : '—';
    els.quotaValue.textContent = pct;
    els.quota.title = tightest
      ? `${t('ui.quotaTip')} — ${t('quota.left', { pct })}`
      : t('ui.quotaTip');
  }

  // The shield: ads and trackers blocked on this site, or allowed here.
  const adblock = state.adblock;
  els.adblock.hidden = !adblock;
  if (adblock) {
    const label = t(adblock.allowed ? 'ui.adblockAllowed' : 'ui.adblockBlocking', { host: adblock.site });
    els.adblock.title = label;
    els.adblock.setAttribute('aria-label', label);
    els.adblock.setAttribute('aria-pressed', String(!adblock.allowed));
    els.adblock.classList.toggle('allowed', adblock.allowed);
    els.adblock.querySelector('use').setAttribute('href', adblock.allowed ? '#i-shield-off' : '#i-shield');
  }

  els.updates.hidden = !['available', 'ready'].includes(state.updates?.status);
  if (!els.updates.hidden) {
    const label = t('menu.updateAvailable', { version: state.updates.latestVersion });
    els.updates.title = label; els.updates.setAttribute('aria-label', label);
  }
  const dl = state.downloads;
  els.downloads.hidden = !dl || dl.count === 0;
  if (dl && dl.count) {
    const active = dl.recent.find((d) => d.state === 'in_progress');
    els.downloadRing.style.setProperty('--p', active ? String(active.progress ?? 0.15) : '0');
    els.downloadRing.hidden = !active;
  }
}

function renderBanners() {
  els.layoutBanner.hidden = Boolean(state.layoutChosen || state.incognito || state.appMode);
  $('from-chrome').hidden = !state.webBrain?.loaded || state.incognito || state.appMode;
  const perm = state.permissionPrompt;
  els.permBar.hidden = !perm;
  if (!perm) return;
  els.permMessage.textContent = perm.message || '';
  els.permDetail.textContent = perm.detail || '';
  const isScreen = perm.kind === 'screen';
  els.permScreenWrap.hidden = !isScreen;
  if (isScreen) {
    els.permScreenSelect.replaceChildren();
    for (const s of perm.sources || []) {
      const opt = document.createElement('option');
      opt.value = String(s.index);
      opt.textContent = s.name;
      els.permScreenSelect.append(opt);
    }
    els.permAllow.textContent = t('permission.share');
    els.permOnce.hidden = true;
    els.permBlock.textContent = t('screen.cancel');
  } else {
    els.permAllow.textContent = t('permission.allow');
    els.permOnce.hidden = !perm.canRemember;
    els.permOnce.textContent = t('permission.allowOnce');
    els.permBlock.textContent = t('permission.block');
  }
}

function makeSidebarRow({ title, favicon, isNewTab, active, sleeping, agentAttached, onClick, actionLabel, onAction, onReset, onContextMenu }) {
  const row = document.createElement('div');
  row.className = `sb-row${active ? ' active' : ''}${sleeping ? ' sleeping' : ''}${agentAttached ? ' agent-active' : ''}`;
  row.title = title;
  const ico = document.createElement('span');
  ico.className = 'sb-ico';
  renderFavicon(ico, { favicon, isNewTab, url: '' });
  const label = document.createElement('span');
  label.className = 'sb-title';
  label.dir = 'auto';
  label.textContent = title;
  row.append(ico, label);
  if (onReset) {
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'sb-act';
    reset.textContent = '↺';
    reset.title = t('arc.resetPinned');
    reset.addEventListener('click', (e) => { e.stopPropagation(); onReset(); });
    row.append(reset);
  }
  if (onAction) {
    const act = document.createElement('button');
    act.type = 'button';
    act.className = 'sb-act';
    act.textContent = actionLabel || '×';
    act.addEventListener('click', (e) => { e.stopPropagation(); onAction(); });
    row.append(act);
  }
  row.addEventListener('click', onClick);
  if (onContextMenu) row.addEventListener('contextmenu', (e) => { e.preventDefault(); onContextMenu(e); });
  return row;
}

function renderSidebar() {
  const show = state.layoutMode === 'arc' && !state.sidebarCollapsed && !state.appMode && !state.htmlFullscreen;
  els.sidebar.hidden = !show;
  els.sidebarSplitter.hidden = !show;
  if (!show) return;

  const top = els.chrome.getBoundingClientRect().height;
  const sb = state.sidebar || { width: 260, splitter: 5 };
  els.sidebar.style.top = `${top}px`;
  els.sidebar.style.width = `${sb.width}px`;
  els.sidebarSplitter.style.top = `${top}px`;
  els.sidebarSplitter.style.insetInlineStart = `${sb.width}px`;
  els.sidebarSplitter.style.width = `${sb.splitter}px`;

  const spacesData = state.spaces || { spaces: [{ id: 'default', name: 'Personal', icon: '✦', color: '#a87a22' }], favorites: [], folders: [], pinned: [], archive: [] };
  const activeSpaceId = state.activeSpaceId || spacesData.activeSpaceId || 'default';
  const activeSpace = spacesData.spaces.find((s) => s.id === activeSpaceId) || spacesData.spaces[0];
  els.sidebar.style.setProperty('--space-color', activeSpace.color || '#a87a22');
  els.spaceDot.style.background = activeSpace.color || '#a87a22';
  els.spaceName.textContent = `${activeSpace.icon} ${activeSpace.name}`;
  const currentUrl = activeTab()?.url;
  const canSave = !state.incognito && /^https?:/i.test(currentUrl || '');

  // Favorites grid
  const favs = spacesData.favorites.filter((f) => f.spaceId === activeSpace.id);
  els.favAdd.disabled = !canSave || favs.some((f) => f.url === currentUrl);
  els.favoritesGrid.replaceChildren(...favs.map((fav) => {
    const tile = document.createElement('div');
    tile.className = 'fav-tile';
    tile.title = fav.title || fav.url;
    if (fav.favicon) {
      const img = document.createElement('img');
      img.src = fav.favicon;
      img.alt = '';
      img.onerror = () => img.replaceWith(document.createTextNode((fav.title || '•')[0]));
      tile.append(img);
    } else {
      tile.textContent = (fav.title || fav.url || '•').replace(/^https?:\/\//, '')[0]?.toUpperCase() || '•';
    }
    const del = document.createElement('span');
    del.className = 'fav-del';
    del.textContent = '×';
    del.addEventListener('click', (e) => { e.stopPropagation(); api.invoke('removeFavorite', fav.id); });
    tile.append(del);
    tile.addEventListener('click', () => {
      const open = state.tabs.find((tab) => tab.spaceId === activeSpace.id && tab.url === fav.url);
      if (open) api.invoke('selectTab', open.id);
      else api.invoke('navigate', fav.url, { kind: 'url', newTab: true });
    });
    return tile;
  }));

  // Pinned & Folders
  const folders = spacesData.folders.filter((f) => f.spaceId === activeSpace.id);
  const pinned = spacesData.pinned.filter((p) => p.spaceId === activeSpace.id);
  const currentPin = pinned.find((p) => p.homeUrl === currentUrl);
  els.pinAdd.disabled = !canSave || currentPin?.folderId === null;
  const pinRow = (pin) => makeSidebarRow({
    title: pin.title,
    favicon: pin.favicon,
    active: currentUrl === pin.url || currentUrl === pin.homeUrl,
    onClick: () => api.invoke('openPinned', pin.id),
    onReset: () => api.invoke('openPinned', pin.id, { reset: true }),
    onAction: () => api.invoke('unpinTab', pin.id),
  });
  const pinnedFrag = document.createDocumentFragment();
  for (const fld of folders) {
    const head = document.createElement('div');
    head.className = 'sb-folder-head';
    head.innerHTML = `
      <button type="button" class="sb-folder-toggle"><svg><use href="#i-folder"/></svg><span class="sb-title" dir="auto"></span></button>
      <button type="button" class="sb-mini-btn sb-folder-pin"></button>
      <button type="button" class="sb-mini-btn sb-folder-remove">×</button>`;
    head.querySelector('.sb-title').textContent = fld.title;
    const toggle = head.querySelector('.sb-folder-toggle');
    toggle.title = fld.title;
    toggle.setAttribute('aria-expanded', String(!fld.collapsed));
    toggle.addEventListener('click', () => api.invoke('toggleFolder', fld.id));
    const add = head.querySelector('.sb-folder-pin');
    add.textContent = t('arc.pin');
    add.disabled = !canSave || currentPin?.folderId === fld.id;
    add.setAttribute('aria-label', `${t('arc.pin')} · ${fld.title}`);
    add.addEventListener('click', () => api.invoke('pinActiveTab', fld.id));
    const remove = head.querySelector('.sb-folder-remove');
    remove.title = `${t('mac.delete')} · ${fld.title}`;
    remove.setAttribute('aria-label', remove.title);
    remove.addEventListener('click', () => api.invoke('removeFolder', fld.id));
    pinnedFrag.append(head);
    if (!fld.collapsed) {
      const body = document.createElement('div');
      body.className = 'sb-folder-body';
      for (const pin of pinned.filter((p) => p.folderId === fld.id)) body.append(pinRow(pin));
      pinnedFrag.append(body);
    }
  }
  for (const pin of pinned.filter((p) => !p.folderId)) pinnedFrag.append(pinRow(pin));
  els.pinnedList.replaceChildren(pinnedFrag);

  // Today tabs
  const visibleToday = state.tabs.filter((tab) => state.incognito || !tab.spaceId || tab.spaceId === activeSpace.id);
  els.todayClear.disabled = visibleToday.length < 2;
  const groupMap = new Map((state.groups || []).map((g) => [g.id, g]));
  const seenGroups = new Set();
  const todayFrag = document.createDocumentFragment();
  for (const tab of visibleToday) {
    const group = tab.groupId > 0 ? groupMap.get(tab.groupId) : null;
    if (group && !seenGroups.has(group.id)) {
      seenGroups.add(group.id);
      const gh = document.createElement('div');
      gh.className = 'sb-group-badge';
      gh.style.setProperty('--group-color', GROUP_HEX[group.color] || '#a87a22');
      gh.textContent = group.title || t('tabMenu.groupUnnamed', { id: group.id });
      gh.addEventListener('click', () => api.invoke('toggleGroupCollapse', group.id));
      todayFrag.append(gh);
    }
    if (group?.collapsed && tab.id !== state.activeId) continue;
    todayFrag.append(makeSidebarRow({
      title: tab.title,
      favicon: tab.favicon,
      isNewTab: tab.isNewTab,
      active: tab.id === state.activeId,
      sleeping: tab.sleeping || tab.discarded,
      agentAttached: tab.agentAttached,
      onClick: () => api.invoke('selectTab', tab.id),
      onAction: () => api.invoke('closeTab', tab.id),
      onContextMenu: (e) => api.invoke('tabMenu', tab.id, { x: e.clientX, y: e.clientY }),
    }));
  }
  els.todayList.replaceChildren(todayFrag);

  // Archive drawer
  els.archiveDrawer.hidden = !archiveOpen || state.incognito;
  els.libArchive.classList.toggle('active', archiveOpen);
  if (archiveOpen) {
    const q = els.archiveFilter.value.trim().toLowerCase();
    const list = (spacesData.archive || [])
      .filter((a) => !q || (a.title || '').toLowerCase().includes(q) || a.url.toLowerCase().includes(q))
      .slice(0, 40);
    els.archiveList.replaceChildren(...list.map((entry) => makeSidebarRow({
      title: entry.title || entry.url,
      favicon: entry.favicon,
      onClick: () => api.invoke('restoreArchived', entry.id),
    })));
  }

  // Space switcher
  els.spaceSwitcher.replaceChildren(...spacesData.spaces.map((sp) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `space-pill${sp.id === activeSpace.id ? ' active' : ''}`;
    btn.style.setProperty('--space-color', sp.color || '#a87a22');
    btn.textContent = `${sp.icon} ${sp.name}`;
    btn.addEventListener('click', () => api.invoke('selectSpace', sp.id));
    return btn;
  }));
}

function renderPanel() {
  const p = state.panel;
  const top = els.chrome.getBoundingClientRect().height;
  els.panelHeader.hidden = !p;
  els.splitter.hidden = !p;
  if (!p) return;
  els.panelHeader.style.top = `${top}px`;
  els.panelHeader.style.width = `${p.width}px`;
  els.panelTitle.textContent = p.title || 'WebBrain';
  els.splitter.style.top = `${top}px`;
  // The panel is at the end of the line (the left in right-to-left languages).
  els.splitter.style.insetInlineEnd = `${p.width}px`;
  els.splitter.style.width = `${p.splitter}px`;
}

function render() {
  document.body.classList.toggle('hide-chrome', Boolean(state.htmlFullscreen));
  document.body.classList.toggle('fullscreen', Boolean(state.fullscreen));
  document.body.classList.toggle('arc', state.layoutMode === 'arc' && !state.appMode);
  document.body.classList.toggle('incognito', Boolean(state.incognito));
  document.body.classList.toggle('app-mode', Boolean(state.appMode));
  els.caption.hidden = true; // native caption buttons come from the title bar overlay
  renderTabs();
  renderToolbar();
  renderBanners();
  renderSidebar();
  renderPanel();
}

// --------------------------------------------------------------- events

els.newTab.addEventListener('click', () => api.invoke('newTab'));
els.sidebarToggle.addEventListener('click', () => api.invoke('toggleSidebar'));
els.back.addEventListener('click', () => api.invoke('back'));
els.forward.addEventListener('click', () => api.invoke('forward'));
els.reload.addEventListener('click', () => api.invoke(activeTab()?.loading ? 'stop' : 'reload'));
els.updates.addEventListener('click', () => api.invoke('updates'));
els.webbrain.addEventListener('click', () => api.invoke('webBrain'));
els.bloodView.addEventListener('click', () => api.invoke('bloodView', state.activeId));
els.researchStop.addEventListener('click', () => api.invoke('stopResearch'));
els.boostBtn.addEventListener('click', () => api.invoke('boostSite'));
els.site.addEventListener('click', () => {
  const r = els.site.getBoundingClientRect();
  api.invoke('siteMenu', { x: r.left, y: r.bottom + 2 });
});
els.quota.addEventListener('click', () => {
  const r = els.quota.getBoundingClientRect();
  api.invoke('quotaMenu', { x: r.left, y: r.bottom + 2 });
});
els.adblock.addEventListener('click', () => api.invoke('adblockSite'));
els.profileMenu.addEventListener('click', () => api.invoke('profiles-menu'));
els.menu.addEventListener('click', () => {
  const r = els.menu.getBoundingClientRect();
  api.invoke('mainMenu', { x: r.right - 4, y: r.bottom + 2 });
});
els.downloads.addEventListener('click', () => {
  const r = els.downloads.getBoundingClientRect();
  api.invoke('downloadsMenu', { x: r.left, y: r.bottom + 2 });
});
$('panel-close').addEventListener('click', () => api.invoke('panelClose'));
$('choose-chrome').addEventListener('click', () => api.invoke('chooseLayout', 'chrome'));
$('from-chrome').addEventListener('click', () => api.invoke('fromChrome'));
$('choose-arc').addEventListener('click', () => api.invoke('chooseLayout', 'arc'));

els.permAllow.addEventListener('click', () => {
  const perm = state.permissionPrompt;
  if (!perm) return;
  if (perm.kind === 'screen') {
    api.invoke('resolvePermission', perm.id, Number(els.permScreenSelect.value || 0));
  } else {
    api.invoke('resolvePermission', perm.id, 'allow');
  }
});
els.permOnce.addEventListener('click', () => {
  const perm = state.permissionPrompt;
  if (perm) api.invoke('resolvePermission', perm.id, 'once');
});
els.permBlock.addEventListener('click', () => {
  const perm = state.permissionPrompt;
  if (!perm) return;
  api.invoke('resolvePermission', perm.id, perm.kind === 'screen' ? -1 : 'block');
});

els.spaceAdd.addEventListener('click', () => {
  const count = (state.spaces?.spaces?.length || 1) + 1;
  api.invoke('createSpace', { name: `Space ${count}` });
});
els.favAdd.addEventListener('click', () => api.invoke('addFavorite'));
els.pinAdd.addEventListener('click', () => api.invoke('pinActiveTab'));
els.folderAdd.addEventListener('click', () => {
  const used = new Set(state.spaces?.folders.filter((f) => f.spaceId === state.activeSpaceId).map((f) => f.title));
  const folder = t('arc.folder').replace(/^\+\s*/, '');
  let n = 1;
  while (used.has(`${folder} ${numberFormat.format(n)}`)) ++n;
  api.invoke('createFolder', `${folder} ${numberFormat.format(n)}`);
});
els.todayClear.addEventListener('click', () => api.invoke('clearToday'));
els.sidebarNewTab.addEventListener('click', () => api.invoke('newTab'));
els.libArchive.addEventListener('click', () => {
  archiveOpen = !archiveOpen;
  renderSidebar();
  if (archiveOpen) {
    els.archiveFilter.focus({ preventScroll: true });
    els.archiveDrawer.scrollIntoView({ block: 'start', container: 'nearest' });
  } else {
    els.todayList.querySelector('.active')?.scrollIntoView({ block: 'nearest', container: 'nearest' });
  }
});
els.archiveFilter.addEventListener('input', () => renderSidebar());
els.libEasel.addEventListener('click', () => api.invoke('newEasel'));
els.libBoost.addEventListener('click', () => api.invoke('boostSite'));

els.caption.addEventListener('click', (event) => {
  const control = event.target.closest('button')?.dataset.control;
  if (control) api.invoke('windowControl', control);
});

// Address bar suggestions ---------------------------------------------------
//
// The main process finds the suggestions (app/omnibox.js). The rows are drawn
// by a separate view laid over the page (app/omnibox-popup.js, popup.js),
// because the tab views sit above this page. Typing, keys and which row is
// highlighted stay here.

const omni = {
  commandBar: false,
  userText: '', // what was typed, without the inline completion
  inline: null, // { completion } appended to userText and selected
  items: [],
  itemsFor: null, // the userText the rows were found for
  selected: 0,
  engine: '',
  siteSearch: null, // active site search { id, name, color }
  siteSearchHint: null, // hint when typed keyword matches a Site Search
  open: false,
  seq: 0,
  pending: null,
  submissionSeq: 0,
  submitting: null,
  composing: false,
  popupFocused: false, // a click in the list took focus for a moment
};

function updateSiteSearchUI() {
  if (omni.siteSearch) {
    els.siteSearchChip.hidden = false;
    els.siteSearchLabel.textContent = t('popup.searchWith', { engine: omni.siteSearch.name });
    els.siteSearchHint.hidden = true;
  } else {
    els.siteSearchChip.hidden = true;
    if (omni.siteSearchHint && editing) {
      els.siteSearchHint.hidden = false;
      els.siteSearchHint.textContent = t('omnibox.tabToSearch', { site: omni.siteSearchHint.name });
    } else {
      els.siteSearchHint.hidden = true;
    }
  }
}

function exitSiteSearch() {
  if (!omni.siteSearch) return;
  omni.siteSearch = null;
  updateSiteSearchUI();
}

els.siteSearchClear.addEventListener('click', () => {
  exitSiteSearch();
  els.address.focus();
  requestSuggestions(false);
});

function caretAtEnd() {
  const a = els.address;
  return a.selectionStart === a.value.length && a.selectionEnd === a.value.length;
}

function omniboxRect() {
  const r = els.omnibox.getBoundingClientRect();
  return { x: r.left, y: r.top, width: r.width, height: r.height };
}

function requestSuggestions(allowInline) {
  const text = omni.userText;
  if (!text.trim() && !omni.siteSearch) {
    omni.siteSearchHint = null;
    updateSiteSearchUI();
    closeSuggestions();
    return;
  }
  const seq = ++omni.seq;
  omni.pending = api.invoke('suggest', text, { seq, allowInline, siteSearchId: omni.siteSearch?.id || null }).then((result) => {
    if (!result || result.seq !== omni.seq || document.activeElement !== els.address) return;
    omni.pending = null;
    showSuggestions(result, text, true);
  });
}

function showSuggestions(result, text, fresh) {
  const previousKey = omni.items[omni.selected]?.key;
  omni.items = result.items || [];
  omni.itemsFor = text;
  omni.engine = result.engine || omni.engine;
  omni.siteSearchHint = result.siteSearchHint || null;
  updateSiteSearchUI();
  if (fresh) {
    omni.selected = 0;
    omni.inline = null;
    if (result.inline && els.address.value === text && caretAtEnd()) {
      omni.inline = result.inline;
      els.address.value = text + result.inline.completion;
      els.address.setSelectionRange(text.length, els.address.value.length);
    }
  } else {
    // Search suggestions arrived: keep the same row highlighted if it is still there.
    const kept = previousKey ? omni.items.findIndex((item) => item.key === previousKey) : 0;
    omni.selected = Math.max(0, kept);
    if (kept < 0) restoreTyped();
  }
  renderSuggestions();
}

function renderSuggestions() {
  if (!omni.items.length) {
    closeSuggestions();
    return;
  }
  omni.open = true;
  els.omnibox.classList.add('open');
  api.invoke('popupRender', {
    items: omni.items,
    selected: omni.selected,
    input: omni.userText,
    engine: omni.engine,
    rect: omniboxRect(),
  });
}

function closeSuggestions() {
  omni.seq += 1; // answers still on their way are no longer wanted
  omni.pending = null;
  omni.items = [];
  omni.itemsFor = null;
  omni.selected = 0;
  omni.inline = null;
  omni.siteSearchHint = null;
  updateSiteSearchUI();
  if (!omni.open) return;
  omni.open = false;
  els.omnibox.classList.remove('open');
  api.invoke('popupHide');
}

/** Back to what was typed, with the inline completion (if any) selected after it. */
function restoreTyped() {
  const text = omni.userText;
  els.address.value = text + (omni.inline?.completion || '');
  els.address.setSelectionRange(text.length, els.address.value.length);
}

function moveSelection(delta) {
  if (!omni.open || !omni.items.length) return;
  const next = Math.max(0, Math.min(omni.items.length - 1, omni.selected + delta));
  if (next === omni.selected) return;
  omni.selected = next;
  if (next === 0) {
    restoreTyped();
  } else {
    const item = omni.items[next];
    els.address.value = item.fill ?? omni.userText;
    const end = els.address.value.length;
    els.address.setSelectionRange(end, end);
  }
  renderSuggestions();
}

function endEditing() {
  editing = false;
  omni.commandBar = false;
  omni.popupFocused = false;
  exitSiteSearch();
  closeSuggestions();
  if (document.activeElement === els.address) els.address.blur();
  renderToolbar();
}

async function submitAddress(value, kind, newTab) {
  // Blur repaints immediately, and the invoke reply can arrive before the
  // corresponding toolbar state. Only that state may retire this value.
  const submission = newTab ? null : { id: ++omni.submissionSeq, tabId: state.activeId, value };
  omni.submitting = submission;
  endEditing();
  try {
    await api.invoke('navigate', value, { kind, newTab, submissionId: submission?.id });
  } catch (error) {
    console.error('Navigation failed', error);
    if (submission && omni.submitting === submission) {
      omni.submitting = null;
      renderToolbar();
    }
  }
}

/** Enter, or a click in the list: do what the highlighted row (or the text) says. */
function accept({ index = omni.selected, newTab = false, wwwCom = false } = {}) {
  // Enter can arrive in the same tick as a paste or the final keystroke.
  // Never fall through to a web search while a prompt/command is resolving.
  if (omni.pending) {
    const seq = omni.seq;
    omni.pending.then(() => {
      if (seq === omni.seq && !omni.pending) accept({ index: 0, newTab, wwwCom });
    });
    return;
  }
  newTab ||= omni.commandBar;
  const value = els.address.value.trim();
  const item = omni.open ? omni.items[index] : null;
  // Every row must belong to the current input, including a highlighted row
  // left over while replacement suggestions are still in flight.
  const usable = item && omni.itemsFor === omni.userText ? item : null;

  if (wwwCom && !omni.siteSearch) {
    // Ctrl+Enter: "example" → www.example.com
    const word = (omni.userText || value).trim();
    if (/^[\p{L}\p{N}-]+$/u.test(word)) {
      submitAddress(`www.${word}.com`, 'input', newTab);
      return;
    }
  }
  if (usable?.type === 'unavailable') return;
  if (usable?.key && usable.type !== 'webbrain') api.invoke('recordOmniboxPick', usable.key);

  if (usable?.type === 'action') {
    endEditing();
    api.invoke('runAction', usable.actionId);
    return;
  }
  if (usable?.type === 'webbrain') {
    endEditing();
    api.invoke('askWebBrain', { prompt: usable.prompt, mode: usable.mode });
    return;
  }
  if (usable?.type === 'archive') {
    endEditing();
    api.invoke('restoreArchived', usable.archiveId);
    return;
  }
  if (usable?.type === 'tab') {
    endEditing();
    api.invoke('switchToTab', usable.tabId);
    return;
  }
  if (usable?.type === 'url' || usable?.type === 'site-search') {
    submitAddress(usable.url, 'url', newTab);
    return;
  }
  if (usable && usable.query !== undefined) {
    submitAddress(usable.query, 'search', newTab);
    return;
  }
  if (!value) return;
  if (/^[>%@?]|^\/(?:ask|act)(?:\s|$)/i.test(value)) {
    // Escape dismissed the results, or the filter matched nothing.
    omni.userText = value;
    requestSuggestions(false);
    return;
  }
  submitAddress(value, 'input', newTab);
}

els.address.addEventListener('focus', () => {
  if (omni.popupFocused) {
    // Coming back from a click in the list: carry on where the typing was.
    omni.popupFocused = false;
    return;
  }
  api.invoke('omniboxFocus');
  const tab = activeTab();
  if (tab && !editing && !omni.siteSearch) els.address.value = addressSubmission(tab)?.value ?? tab.displayUrl ?? '';
  requestAnimationFrame(() => {
    // select() can steal focus back if Enter already moved it to the page.
    if (document.hasFocus() && document.activeElement === els.address && !editing) els.address.select();
  });
});
els.address.addEventListener('compositionstart', () => { omni.composing = true; });
els.address.addEventListener('compositionend', () => { omni.composing = false; });
els.address.addEventListener('input', (event) => {
  editing = true;
  omni.userText = els.address.value;
  // Only complete inline while typing forwards at the end (not after deleting or pasting).
  const allowInline = !omni.siteSearch && event.inputType === 'insertText' && !event.isComposing && !omni.composing && caretAtEnd();
  requestSuggestions(allowInline);
});
els.address.addEventListener('blur', () => {
  api.invoke('omniboxBlur').then((keep) => {
    if (keep) {
      omni.popupFocused = true;
      return;
    }
    if (document.hasFocus() && document.activeElement === els.address) return;
    stopEditingAndShowUrl();
  });
});

/** Give up what was typed and show the page's address again. */
function stopEditingAndShowUrl() {
  editing = false;
  omni.commandBar = false;
  omni.popupFocused = false;
  exitSiteSearch();
  closeSuggestions();
  renderToolbar();
}
els.address.addEventListener('keydown', (event) => {
  if (event.isComposing || omni.composing) return;
  const modified = event.ctrlKey || event.altKey || event.metaKey;
  switch (event.key) {
    case 'Backspace':
      if (omni.siteSearch && els.address.value === '' && !modified) {
        event.preventDefault();
        exitSiteSearch();
        closeSuggestions();
      }
      return;
    case 'ArrowDown':
    case 'ArrowUp':
      if (modified) return;
      event.preventDefault();
      if (omni.open) {
        moveSelection(event.key === 'ArrowDown' ? 1 : -1);
      } else if (event.key === 'ArrowDown' && els.address.value.trim()) {
        editing = true;
        omni.userText = els.address.value;
        requestSuggestions(false);
      }
      return;
    case 'Tab':
      if (!modified && !event.shiftKey && !omni.siteSearch && omni.siteSearchHint && omni.selected === 0) {
        event.preventDefault();
        omni.siteSearch = omni.siteSearchHint;
        omni.siteSearchHint = null;
        omni.userText = '';
        els.address.value = '';
        updateSiteSearchUI();
        requestSuggestions(false);
        return;
      }
      if (!omni.open || modified) return;
      event.preventDefault();
      moveSelection(event.shiftKey ? -1 : 1);
      return;
    case 'Enter':
      event.preventDefault();
      accept({ newTab: event.altKey, wwwCom: event.ctrlKey && !event.altKey });
      return;
    case 'Escape': {
      event.preventDefault();
      if (omni.siteSearch) {
        exitSiteSearch();
        closeSuggestions();
        return;
      }
      if (omni.open) {
        // First Esc: close the list and drop the completion or highlighted row.
        els.address.value = omni.userText;
        closeSuggestions();
        return;
      }
      editing = false;
      omni.commandBar = false;
      const tab = activeTab();
      els.address.value = addressSubmission(tab)?.value ?? tab?.displayUrl ?? '';
      els.address.select();
      if (!tab?.isNewTab) api.invoke('focusContent');
      return;
    }
    case 'Delete': {
      // Shift+Delete forgets the highlighted history row.
      const item = omni.open && event.shiftKey ? omni.items[omni.selected] : null;
      if (!item?.removable) return;
      event.preventDefault();
      const target = item.type === 'history-search' ? { query: item.query } : { url: item.url };
      const keep = omni.selected;
      const hadInline = Boolean(omni.inline);
      api.invoke('historyRemove', target).then(() => {
        const seq = ++omni.seq;
        return api.invoke('suggest', omni.userText, { seq, allowInline: hadInline });
      }).then((result) => {
        if (!result || result.seq !== omni.seq) return;
        // Same list minus the forgotten row, with the highlight staying in place.
        omni.items = result.items || [];
        omni.itemsFor = omni.userText;
        omni.inline = result.inline || null;
        omni.selected = Math.min(keep, Math.max(0, omni.items.length - 1));
        if (omni.selected === 0) {
          restoreTyped();
        } else {
          els.address.value = omni.items[omni.selected].fill;
          els.address.setSelectionRange(els.address.value.length, els.address.value.length);
        }
        renderSuggestions();
      });
      return;
    }
    default:
  }
});
els.omnibox.addEventListener('submit', (event) => event.preventDefault());

// Side panel & sidebar resize
els.splitter.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  els.splitter.setPointerCapture(event.pointerId);
  els.splitter.classList.add('dragging');
  api.invoke('panelResizeStart');
  const move = (e) => api.invoke('panelResize', e.clientX);
  const up = () => {
    els.splitter.classList.remove('dragging');
    els.splitter.removeEventListener('pointermove', move);
    els.splitter.removeEventListener('pointerup', up);
    api.invoke('panelResizeEnd');
  };
  els.splitter.addEventListener('pointermove', move);
  els.splitter.addEventListener('pointerup', up);
});

els.sidebarSplitter.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  els.sidebarSplitter.setPointerCapture(event.pointerId);
  els.sidebarSplitter.classList.add('dragging');
  api.invoke('sidebarResizeStart');
  const move = (e) => api.invoke('sidebarResize', e.clientX);
  const up = () => {
    els.sidebarSplitter.classList.remove('dragging');
    els.sidebarSplitter.removeEventListener('pointermove', move);
    els.sidebarSplitter.removeEventListener('pointerup', up);
    api.invoke('sidebarResizeEnd');
  };
  els.sidebarSplitter.addEventListener('pointermove', move);
  els.sidebarSplitter.addEventListener('pointerup', up);
});

// Find in page -------------------------------------------------------------

function openFind() {
  els.findbar.hidden = false;
  els.findInput.focus();
  els.findInput.select();
  if (els.findInput.value) api.invoke('find', els.findInput.value, { findNext: false });
}
function closeFind({ focusContent = true, tabId = null } = {}) {
  els.findbar.hidden = true;
  els.findCount.textContent = '';
  els.findInput.classList.remove('miss');
  api.invoke('findStop', 'clear', { focusContent, tabId });
}
function stepFind(direction) {
  if (els.findbar.hidden) { openFind(); return; }
  if (els.findInput.value) api.invoke('find', els.findInput.value, { forward: direction > 0, findNext: true });
}
els.findInput.addEventListener('input', () => {
  const text = els.findInput.value;
  if (!text) {
    els.findCount.textContent = '';
    els.findInput.classList.remove('miss');
  }
  api.invoke('find', text, { findNext: false });
});
els.findInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') { event.preventDefault(); stepFind(event.shiftKey ? -1 : 1); }
  if (event.key === 'Escape') { event.preventDefault(); closeFind(); }
});
$('find-next').addEventListener('click', () => stepFind(1));
$('find-prev').addEventListener('click', () => stepFind(-1));
$('find-close').addEventListener('click', closeFind);

// ------------------------------------------------------------- main process

api.on('murshid:state', (next) => {
  const previousTabId = state.activeId;
  const switched = next.activeId !== state.activeId;
  const sidebarWasHidden = els.sidebar.hidden;
  state = next;
  if (switched || next.addressSubmissionId === omni.submitting?.id) omni.submitting = null;
  if (switched) {
    editing = false;
    omni.commandBar = false;
    exitSiteSearch();
    els.address.value = activeTab()?.displayUrl || '';
    omni.popupFocused = false;
    closeSuggestions();
    if (!els.findbar.hidden) closeFind({ focusContent: false, tabId: previousTabId });
  }
  render();
  // Keep a manual scroll position during unrelated loading and title updates.
  if (!els.sidebar.hidden && (switched || sidebarWasHidden)) {
    els.todayList.querySelector('.active')?.scrollIntoView({ block: 'nearest', container: 'nearest' });
    els.spaceSwitcher.querySelector('.active')?.scrollIntoView({ block: 'nearest', container: 'nearest' });
  }
  if (switched && document.hasFocus() && document.activeElement === els.address) {
    // Switched tabs with the address bar focused: show the new tab's address.
    els.address.value = activeTab()?.displayUrl || '';
    els.address.select();
  }
});
api.on('murshid:focus-omnibox', (opts) => {
  editing = false;
  omni.commandBar = false;
  exitSiteSearch();
  omni.popupFocused = false;
  closeSuggestions();
  els.address.focus();
  if (opts?.commandBar) {
    omni.commandBar = true;
    els.address.value = '';
    omni.userText = '';
    editing = true;
    api.invoke('omniboxFocus');
  } else {
    els.address.select();
  }
});
api.on('murshid:suggest-update', (result) => {
  if (!result || result.seq !== omni.seq || !omni.open) return;
  showSuggestions(result, omni.itemsFor ?? omni.userText, false);
});
api.on('murshid:popup-pick', ({ index, newTab } = {}) => {
  accept({ index: Number(index) || 0, newTab: Boolean(newTab) });
});
api.on('murshid:omnibox-refocus', () => {
  // The main process gave this page focus back; the address bar's focus
  // handler sees popupFocused and leaves the text and caret alone.
  if (document.activeElement !== els.address) els.address.focus();
});
api.on('murshid:omnibox-close', () => {
  if (document.hasFocus() && document.activeElement === els.address) {
    omni.popupFocused = false;
    closeSuggestions();
  } else {
    stopEditingAndShowUrl();
  }
});
api.on('murshid:find-open', openFind);
api.on('murshid:find-step', stepFind);
api.on('murshid:find-result', (result) => {
  if (!result.finalUpdate && result.matches === undefined) return;
  const n = result.matches || 0;
  els.findCount.textContent = els.findInput.value
    ? t('ui.findCount', { current: numberFormat.format(n ? result.activeMatchOrdinal : 0), total: numberFormat.format(n) })
    : '';
  els.findInput.classList.toggle('miss', Boolean(els.findInput.value) && n === 0);
});

// Tell the main process how tall the chrome is (the find bar / banners change it).
new ResizeObserver(() => {
  api.invoke('layout', els.chrome.getBoundingClientRect().height);
  renderSidebar();
  renderPanel();
}).observe(els.chrome);
window.addEventListener('resize', () => {
  renderTabs();
  renderSidebar();
  if (omni.open) renderSuggestions(); // the list follows the address bar's width
});

api.invoke('ready');
