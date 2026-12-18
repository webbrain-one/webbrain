'use strict';

// Learned command-bar / omnibox ranking preferences.
// Remembers which suggestions (URLs, actions, searches) the user actually picks
// so frequent destinations rise in future suggestions. Stored locally in
// <profile>/murshid-omnibox-prefs.json when browser data is persisted.

const fs = require('node:fs');
const path = require('node:path');

const PREFS_FILE = 'murshid-omnibox-prefs.json';
const MAX_KEYS = 500;
const DAY_MS = 24 * 60 * 60 * 1000;

class OmniboxPrefs {
  /**
   * @param {{userData?: string|null, persist?: boolean, now?: () => number}} [options]
   */
  constructor({ userData = null, persist = true, now = () => Date.now() } = {}) {
    this.file = userData ? path.join(userData, PREFS_FILE) : null;
    this.persist = Boolean(persist && this.file);
    this.now = now;
    /** @type {Map<string, {count: number, lastPicked: number}>} */
    this.picks = new Map();
    this.timer = null;
    if (this.persist) this.load();
  }

  load() {
    if (!this.file) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      const entries = raw?.picks;
      if (entries && typeof entries === 'object') {
        for (const [key, val] of Object.entries(entries)) {
          // Older versions included the full prompt in these unused ranking keys.
          if (!key.startsWith('webbrain:') && val && Number(val.count) > 0) {
            this.picks.set(key, {
              count: Math.min(1000, Math.floor(Number(val.count))),
              lastPicked: Number(val.lastPicked) || 0,
            });
          }
        }
      }
    } catch {
      // First run or unreadable file: start empty.
    }
  }

  scheduleSave() {
    if (!this.persist) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 1000);
    this.timer.unref?.();
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.persist || !this.file) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ version: 1, picks: Object.fromEntries(this.picks.entries()) }));
      fs.renameSync(tmp, this.file);
    } catch (error) {
      console.warn('[murshid] could not save omnibox prefs:', error.message);
    }
  }

  record(key) {
    if (!key || typeof key !== 'string' || key.startsWith('webbrain:')) return;
    const prev = this.picks.get(key);
    this.picks.delete(key);
    this.picks.set(key, {
      count: Math.min(1000, (prev?.count || 0) + 1),
      lastPicked: this.now(),
    });
    while (this.picks.size > MAX_KEYS) {
      this.picks.delete(this.picks.keys().next().value);
    }
    this.scheduleSave();
  }

  /** Multiplicative score boost >= 1 for learned items. */
  boost(key, now = this.now()) {
    const entry = this.picks.get(key);
    if (!entry) return 1;
    const ageDays = Math.max(0, (now - entry.lastPicked) / DAY_MS);
    const decay = ageDays < 7 ? 1 : ageDays < 30 ? 0.6 : 0.25;
    return 1 + Math.min(6, entry.count * 0.5) * decay;
  }

  clear() {
    this.picks.clear();
    clearTimeout(this.timer);
    this.timer = null;
    if (this.file) {
      try { fs.rmSync(this.file, { force: true }); } catch {}
    }
  }
}

module.exports = { OmniboxPrefs, PREFS_FILE };
