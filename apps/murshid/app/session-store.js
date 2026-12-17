'use strict';

// Session capture and restore for Murshid windows and tabs.
// Incognito and standalone app windows are never captured or restored.
// Writes are debounced and atomic (temp file then rename).

const fs = require('node:fs');
const path = require('node:path');

const SESSION_FILE = 'murshid-session.json';

function isRestorableUrl(url, newTabUrls = []) {
  if (typeof url !== 'string' || !url.trim()) return false;
  if (newTabUrls.includes(url.split(/[?#]/)[0])) return true;
  return /^(https?|file|murshid):/i.test(url);
}

/**
 * Snapshot all persistent standard browser windows into a JSON-serializable object.
 * @param {Array<object>} windows
 * @param {{newTabUrls?: string[], groupsOfWindow?: (win: object) => Array<object>}} [options]
 */
function captureSession(windows, { newTabUrls = [], groupsOfWindow = () => [] } = {}) {
  const out = [];
  for (const w of windows || []) {
    if (!w || w.incognito || w.appMode || w.closingWindow || w.win?.isDestroyed?.()) continue;
    const windowGroups = (groupsOfWindow(w) || []).filter((g) => g && g.id > 0);
    const membership = new Map();
    for (const group of windowGroups) {
      for (const tabId of group.tabIds || []) membership.set(tabId, String(group.id));
    }
    const tabs = [];
    let activeIndex = 0;
    for (const tab of w.tabs || []) {
      const url = tab.errorFor || tab.url || '';
      if (!isRestorableUrl(url, newTabUrls)) continue;
      if (tab === w.activeTab) activeIndex = tabs.length;
      const normalizedUrl = newTabUrls.includes(url.split(/[?#]/)[0]) ? 'murshid://newtab' : url;
      tabs.push({
        url: normalizedUrl,
        title: String(tab.title || '').slice(0, 300),
        spaceId: tab.spaceId || null,
        containerId: tab.containerId || null,
        pinned: Boolean(tab.pinned),
        favorite: Boolean(tab.favorite),
        groupKey: membership.get(tab.id) ?? null,
      });
    }
    if (!tabs.length) continue;
    let bounds = null;
    try {
      if (w.win && !w.win.isMaximized?.() && !w.win.isFullScreen?.()) {
        bounds = w.win.getBounds();
      }
    } catch {}
    const groups = windowGroups
      .map((g) => ({
        key: String(g.id),
        title: String(g.title || ''),
        color: String(g.color || 'grey'),
        collapsed: Boolean(g.collapsed),
      }));
    out.push({ bounds, activeIndex, tabs, groups });
  }
  return { version: 1, savedAt: Date.now(), windows: out };
}

class SessionStore {
  /**
   * @param {{userData?: string|null, persist?: boolean, newTabUrls?: () => string[], groupsOfWindow?: (win: object) => Array<object>}} [options]
   */
  constructor({ userData = null, persist = true, newTabUrls = () => ['murshid://newtab/', 'murshid://newtab'], groupsOfWindow = () => [] } = {}) {
    this.file = userData ? path.join(userData, SESSION_FILE) : null;
    this.persist = Boolean(persist && this.file);
    this.newTabUrls = newTabUrls;
    this.groupsOfWindow = groupsOfWindow;
    this.snapshot = null;
    this.timer = null;
  }

  setPersist(persist) {
    this.persist = Boolean(persist && this.file);
    if (!this.persist) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  capture(windows) {
    if (!this.persist) return null;
    const next = captureSession(windows, {
      newTabUrls: this.newTabUrls(),
      groupsOfWindow: this.groupsOfWindow,
    });
    // Closing the last standard window triggers both a save and a quit flush.
    // Neither should replace its pre-close snapshot with an empty session.
    if (next.windows.length) this.snapshot = next;
    return this.snapshot;
  }

  scheduleSave(windows) {
    if (!this.persist) return;
    this.capture(windows);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 500);
    this.timer.unref?.();
  }

  flush(windows) {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.persist || !this.file) return;
    if (windows) this.capture(windows);
    if (!this.snapshot) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.snapshot, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (error) {
      console.warn('[murshid] could not save session:', error.message);
    }
  }

  load() {
    if (!this.persist || !this.file) return null;
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (!raw || !Array.isArray(raw.windows)) return null;
      return {
        version: Number(raw.version) || 1,
        savedAt: Number(raw.savedAt) || 0,
        windows: raw.windows.filter((w) => w && Array.isArray(w.tabs) && w.tabs.length > 0),
      };
    } catch {
      return null;
    }
  }

  clear() {
    this.snapshot = null;
    clearTimeout(this.timer);
    this.timer = null;
    if (this.file) {
      try { fs.rmSync(this.file, { force: true }); } catch {}
    }
  }
}

module.exports = { SESSION_FILE, isRestorableUrl, captureSession, SessionStore };
