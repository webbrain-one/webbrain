'use strict';

// Easels: visual boards for collecting notes, links, captured screenshots, and
// freehand sketches, served via murshid://easel and stored atomically in
// <profile>/murshid-easels.json.

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const EASELS_FILE = 'murshid-easels.json';
const MAX_EASELS = 100;
const MAX_ITEMS = 250;

class EaselsStore {
  /**
   * @param {{userData?: string|null, persist?: boolean, now?: () => number}} [options]
   */
  constructor({ userData = null, persist = true, now = () => Date.now() } = {}) {
    this.file = userData ? path.join(userData, EASELS_FILE) : null;
    this.persist = Boolean(persist && this.file);
    this.now = now;
    /** @type {Array<{id: string, title: string, items: Array<object>, strokes: Array<object>, updatedAt: number}>} */
    this.easels = [];
    this.timer = null;
    if (this.persist) this.load();
  }

  load() {
    if (!this.file) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (Array.isArray(raw?.easels)) {
        this.easels = raw.easels
          .filter((e) => e && typeof e.id === 'string' && typeof e.title === 'string')
          .slice(0, MAX_EASELS)
          .map((e) => ({
            id: e.id,
            title: e.title.slice(0, 120),
            items: Array.isArray(e.items) ? e.items.slice(0, MAX_ITEMS) : [],
            strokes: Array.isArray(e.strokes) ? e.strokes.slice(0, 500) : [],
            updatedAt: Number(e.updatedAt) || 0,
          }));
      }
    } catch {
      // First run or unreadable file: start empty.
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
      fs.writeFileSync(tmp, JSON.stringify({ version: 1, easels: this.easels }, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (error) {
      console.warn('[murshid] could not save easels:', error.message);
    }
  }

  list() {
    return this.easels.map((e) => ({
      id: e.id,
      title: e.title,
      itemCount: e.items.length,
      strokeCount: e.strokes.length,
      updatedAt: e.updatedAt,
    }));
  }

  get(id) {
    return this.easels.find((e) => e.id === id) || null;
  }

  validTitle(title, id) {
    if (typeof title !== 'string') return false;
    const key = title.trim().normalize('NFKC').toLowerCase();
    return key.length > 0 && title.trim().length <= 120 &&
      !/^(untitled|workspace)\s+easel$/.test(key) &&
      !this.easels.some(e => e.id !== id && e.title.trim().normalize('NFKC').toLowerCase() === key);
  }

  create(title) {
    if (!this.validTitle(title)) return null;
    const clean = title.trim();
    const easel = {
      id: `easel-${randomUUID().slice(0, 8)}`,
      title: clean,
      items: [],
      strokes: [],
      updatedAt: this.now(),
    };
    this.easels = [easel, ...this.easels].slice(0, MAX_EASELS);
    this.scheduleSave();
    return easel;
  }

  save(id, patch = {}) {
    const easel = this.get(id);
    if (!easel) return null;
    const title = patch.title === undefined ? easel.title : patch.title;
    if (!this.validTitle(title, id)) return null;
    easel.title = title.trim();
    if (Array.isArray(patch.items)) easel.items = patch.items.slice(0, MAX_ITEMS);
    if (Array.isArray(patch.strokes)) easel.strokes = patch.strokes.slice(0, 500);
    easel.updatedAt = this.now();
    this.scheduleSave();
    return easel;
  }

  addItem(id, item) {
    const easel = this.get(id);
    if (!easel || !this.validTitle(easel.title, id)) return null;
    const entry = {
      id: `item-${randomUUID().slice(0, 8)}`,
      kind: ['note', 'link', 'image'].includes(item?.kind) ? item.kind : 'note',
      x: Number.isFinite(Number(item?.x)) ? Number(item.x) : 40 + (easel.items.length % 5) * 32,
      y: Number.isFinite(Number(item?.y)) ? Number(item.y) : 40 + (easel.items.length % 4) * 32,
      width: Number.isFinite(Number(item?.width)) ? Number(item.width) : 240,
      text: typeof item?.text === 'string' ? item.text.slice(0, 4000) : '',
      url: typeof item?.url === 'string' ? item.url.slice(0, 2048) : '',
      src: typeof item?.src === 'string' && /^(https?:|data:image\/)/i.test(item.src) ? item.src.slice(0, 500_000) : '',
      color: typeof item?.color === 'string' ? item.color : '',
    };
    easel.items = [...easel.items, entry].slice(0, MAX_ITEMS);
    easel.updatedAt = this.now();
    this.scheduleSave();
    return { easel, item: entry };
  }

  remove(id) {
    const before = this.easels.length;
    this.easels = this.easels.filter((e) => e.id !== id);
    if (this.easels.length !== before) {
      this.scheduleSave();
      return true;
    }
    return false;
  }
}

module.exports = { EASELS_FILE, EaselsStore };
