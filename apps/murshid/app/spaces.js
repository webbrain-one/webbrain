'use strict';

// Arc-mode Spaces, Favorites, Pinned tabs (with home URL), Folders, and
// 24-hour Auto-Archive. Persisted atomically in <profile>/murshid-spaces.json.

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const SPACES_FILE = 'murshid-spaces.json';
const ARCHIVE_AFTER_MS = 24 * 60 * 60 * 1000;
const MAX_ARCHIVE = 500;

const SPACE_COLORS = [
  { id: 'gold', color: '#a87a22' },
  { id: 'crimson', color: '#9e1b2b' },
  { id: 'teal', color: '#1f7a6e' },
  { id: 'cobalt', color: '#2b5ea8' },
  { id: 'plum', color: '#6b3e7b' },
  { id: 'slate', color: '#52606d' },
];

function defaultState() {
  return {
    version: 1,
    activeSpaceId: 'default',
    spaces: [
      { id: 'default', name: 'Personal', icon: '✦', color: '#a87a22' },
    ],
    favorites: [], // { id, spaceId, title, url, favicon }
    folders: [],   // { id, spaceId, title, collapsed }
    pinned: [],    // { id, spaceId, title, url, homeUrl, favicon, folderId }
    archive: [],   // { id, spaceId, title, url, favicon, archivedAt }
  };
}

function isArchivableUrl(url) {
  return typeof url === 'string' && /^(https?|file):/i.test(url);
}

class SpacesStore {
  /**
   * @param {{userData?: string|null, persist?: boolean, now?: () => number}} [options]
   */
  constructor({ userData = null, persist = true, now = () => Date.now() } = {}) {
    this.file = userData ? path.join(userData, SPACES_FILE) : null;
    this.persist = Boolean(persist && this.file);
    this.now = now;
    this.data = defaultState();
    this.timer = null;
    if (this.persist) this.load();
  }

  load() {
    if (!this.file) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (!raw || typeof raw !== 'object') return;
      const base = defaultState();
      const spaces = Array.isArray(raw.spaces) && raw.spaces.length
        ? raw.spaces.filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string')
        : base.spaces;
      const spaceIds = new Set(spaces.map((s) => s.id));
      const activeSpaceId = spaceIds.has(raw.activeSpaceId) ? raw.activeSpaceId : spaces[0].id;
      this.data = {
        version: 1,
        activeSpaceId,
        spaces: spaces.map((s) => ({
          id: s.id,
          name: s.name.slice(0, 40),
          icon: typeof s.icon === 'string' && s.icon ? s.icon.slice(0, 4) : '✦',
          color: typeof s.color === 'string' && /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#a87a22',
        })),
        favorites: Array.isArray(raw.favorites) ? raw.favorites.filter((f) => f && f.id && f.url && spaceIds.has(f.spaceId)) : [],
        folders: Array.isArray(raw.folders) ? raw.folders.filter((f) => f && f.id && spaceIds.has(f.spaceId)) : [],
        pinned: Array.isArray(raw.pinned) ? raw.pinned.filter((p) => p && p.id && p.homeUrl && spaceIds.has(p.spaceId)) : [],
        archive: Array.isArray(raw.archive) ? raw.archive.filter((a) => a && a.id && a.url).slice(0, MAX_ARCHIVE) : [],
      };
    } catch {
      // First run or unreadable file: keep defaults.
    }
  }

  scheduleSave() {
    if (!this.persist) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 400);
    this.timer.unref?.();
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.persist || !this.file) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (error) {
      console.warn('[murshid] could not save spaces:', error.message);
    }
  }

  snapshot() {
    return {
      activeSpaceId: this.data.activeSpaceId,
      spaces: this.data.spaces.map((s) => ({ ...s })),
      favorites: this.data.favorites.map((f) => ({ ...f })),
      folders: this.data.folders.map((f) => ({ ...f })),
      pinned: this.data.pinned.map((p) => ({ ...p })),
      archive: this.data.archive.slice(0, 100).map((a) => ({ ...a })),
    };
  }

  getArchive() {
    return this.data.archive;
  }

  ensureSpace(spaceId) {
    return this.data.spaces.find((s) => s.id === spaceId) || this.data.spaces[0];
  }

  selectSpace(spaceId) {
    const space = this.data.spaces.find((s) => s.id === spaceId);
    if (!space) return null;
    this.data.activeSpaceId = space.id;
    this.scheduleSave();
    return space;
  }

  createSpace({ name, icon = '✦', color = '#a87a22' } = {}) {
    const cleanName = String(name || '').trim().slice(0, 40) || `Space ${this.data.spaces.length + 1}`;
    const space = {
      id: `space-${randomUUID().slice(0, 8)}`,
      name: cleanName,
      icon: String(icon || '✦').slice(0, 4),
      color: /^#[0-9a-f]{6}$/i.test(String(color)) ? color : SPACE_COLORS[this.data.spaces.length % SPACE_COLORS.length].color,
    };
    this.data.spaces.push(space);
    this.data.activeSpaceId = space.id;
    this.scheduleSave();
    return space;
  }

  updateSpace(spaceId, props = {}) {
    const space = this.data.spaces.find((s) => s.id === spaceId);
    if (!space) return null;
    if (typeof props.name === 'string' && props.name.trim()) space.name = props.name.trim().slice(0, 40);
    if (typeof props.icon === 'string' && props.icon.trim()) space.icon = props.icon.trim().slice(0, 4);
    if (typeof props.color === 'string' && /^#[0-9a-f]{6}$/i.test(props.color)) space.color = props.color;
    this.scheduleSave();
    return space;
  }

  removeSpace(spaceId) {
    if (this.data.spaces.length <= 1) return false;
    const idx = this.data.spaces.findIndex((s) => s.id === spaceId);
    if (idx === -1) return false;
    this.data.spaces.splice(idx, 1);
    this.data.favorites = this.data.favorites.filter((f) => f.spaceId !== spaceId);
    this.data.folders = this.data.folders.filter((f) => f.spaceId !== spaceId);
    this.data.pinned = this.data.pinned.filter((p) => p.spaceId !== spaceId);
    if (this.data.activeSpaceId === spaceId) {
      this.data.activeSpaceId = this.data.spaces[Math.max(0, idx - 1)].id;
    }
    this.scheduleSave();
    return true;
  }

  addFavorite({ spaceId, url, title = '', favicon = null }) {
    if (!url) return null;
    const targetSpace = this.ensureSpace(spaceId).id;
    const existing = this.data.favorites.find((f) => f.spaceId === targetSpace && f.url === url);
    if (existing) return existing;
    const fav = {
      id: `fav-${randomUUID().slice(0, 8)}`,
      spaceId: targetSpace,
      url,
      title: String(title || url).slice(0, 120),
      favicon: favicon || null,
    };
    this.data.favorites.push(fav);
    this.scheduleSave();
    return fav;
  }

  removeFavorite(id) {
    const before = this.data.favorites.length;
    this.data.favorites = this.data.favorites.filter((f) => f.id !== id);
    if (this.data.favorites.length !== before) {
      this.scheduleSave();
      return true;
    }
    return false;
  }

  createFolder({ spaceId, title = 'New Folder' } = {}) {
    const targetSpace = this.ensureSpace(spaceId).id;
    const folder = {
      id: `fld-${randomUUID().slice(0, 8)}`,
      spaceId: targetSpace,
      title: String(title || 'New Folder').trim().slice(0, 60) || 'New Folder',
      collapsed: false,
    };
    this.data.folders.push(folder);
    this.scheduleSave();
    return folder;
  }

  updateFolder(folderId, props = {}) {
    const folder = this.data.folders.find((f) => f.id === folderId);
    if (!folder) return null;
    if (typeof props.title === 'string' && props.title.trim()) folder.title = props.title.trim().slice(0, 60);
    if (typeof props.collapsed === 'boolean') folder.collapsed = props.collapsed;
    this.scheduleSave();
    return folder;
  }

  removeFolder(folderId) {
    const before = this.data.folders.length;
    this.data.folders = this.data.folders.filter((f) => f.id !== folderId);
    if (this.data.folders.length === before) return false;
    for (const p of this.data.pinned) {
      if (p.folderId === folderId) p.folderId = null;
    }
    this.scheduleSave();
    return true;
  }

  pinTab({ spaceId, url, title = '', favicon = null, folderId }) {
    if (!url) return null;
    const targetSpace = this.ensureSpace(spaceId).id;
    const folder = folderId && this.data.folders.find((f) => f.id === folderId && f.spaceId === targetSpace);
    if (folderId && !folder) return null;
    if (folder) folder.collapsed = false;
    const existing = this.data.pinned.find((p) => p.spaceId === targetSpace && p.homeUrl === url);
    if (existing) {
      // The sidebar chooses a destination. Context-menu pins keep their folder.
      if (folderId !== undefined) this.updatePinned(existing.id, { folderId });
      return existing;
    }
    const item = {
      id: `pin-${randomUUID().slice(0, 8)}`,
      spaceId: targetSpace,
      url,
      homeUrl: url,
      title: String(title || url).slice(0, 120),
      favicon: favicon || null,
      folderId: folderId || null,
    };
    this.data.pinned.push(item);
    this.scheduleSave();
    return item;
  }

  updatePinned(pinId, props = {}) {
    const item = this.data.pinned.find((p) => p.id === pinId);
    if (!item) return null;
    if (typeof props.title === 'string' && props.title.trim()) item.title = props.title.trim().slice(0, 120);
    if (typeof props.url === 'string' && props.url) item.url = props.url;
    if (typeof props.favicon === 'string' || props.favicon === null) item.favicon = props.favicon;
    if (props.folderId !== undefined) item.folderId = props.folderId || null;
    this.scheduleSave();
    return item;
  }

  unpinTab(pinId) {
    const before = this.data.pinned.length;
    this.data.pinned = this.data.pinned.filter((p) => p.id !== pinId);
    if (this.data.pinned.length !== before) {
      this.scheduleSave();
      return true;
    }
    return false;
  }

  // Pins and favorites are saved per URL and Space, independently of live tabs.
  savedTabFlags(spaceId, url) {
    return {
      pinned: this.data.pinned.some((p) => p.spaceId === spaceId && (p.url === url || p.homeUrl === url)),
      favorite: this.data.favorites.some((f) => f.spaceId === spaceId && f.url === url),
    };
  }

  archiveTab({ url, title = '', favicon = null, spaceId = null }) {
    if (!isArchivableUrl(url)) return null;
    const entry = {
      id: `arc-${randomUUID().slice(0, 8)}`,
      spaceId: spaceId || this.data.activeSpaceId,
      url,
      title: String(title || url).slice(0, 200),
      favicon: favicon || null,
      archivedAt: this.now(),
    };
    this.data.archive = [entry, ...this.data.archive.filter((a) => a.url !== url)].slice(0, MAX_ARCHIVE);
    this.scheduleSave();
    return entry;
  }

  removeArchived(id) {
    const before = this.data.archive.length;
    this.data.archive = this.data.archive.filter((a) => a.id !== id);
    if (this.data.archive.length !== before) {
      this.scheduleSave();
      return true;
    }
    return false;
  }

  /**
   * Find Today tabs across windows that have been inactive >= `archiveAfterMs`
   * (24h by default), archive them, and return them for closing.
   * Pinned, favorite, active, audible, recording, or agent-attached tabs are skipped.
   */
  collectExpiredTodayTabs(windows, { archiveAfterMs = ARCHIVE_AFTER_MS } = {}) {
    const now = this.now();
    const expired = [];
    for (const w of windows || []) {
      if (!w || w.incognito || w.appMode) continue;
      for (const tab of w.tabs || []) {
        if (tab === w.activeTab || tab.pinned || tab.favorite || tab.pinnedId) continue;
        if (tab.audible || tab.recording || tab.agentAttached || tab.loading || tab.hasDirtyInput) continue;
        if (!isArchivableUrl(tab.url)) continue;
        const lastActive = Number(tab.lastActiveAt) || 0;
        if (!lastActive || (now - lastActive) < archiveAfterMs) continue;
        const saved = this.savedTabFlags(tab.spaceId, tab.url);
        if (saved.pinned || saved.favorite) continue;
        const entry = this.archiveTab({
          url: tab.url,
          title: tab.title,
          favicon: tab.favicon,
          spaceId: tab.spaceId || this.data.activeSpaceId,
        });
        expired.push({ win: w, tab, entry });
      }
    }
    return expired;
  }
}

module.exports = {
  SPACES_FILE,
  ARCHIVE_AFTER_MS,
  SPACE_COLORS,
  SpacesStore,
  isArchivableUrl,
};
