'use strict';

// Boosts: Arc-style per-site restyling (CSS, element zapping, optional JS).
// Persisted atomically in <profile>/murshid-boosts.json.

const fs = require('node:fs');
const path = require('node:path');

const BOOSTS_FILE = 'murshid-boosts.json';
const MAX_CSS = 64 * 1024;
const MAX_JS = 64 * 1024;
const MAX_ZAPPED = 200;

function normalizeBoostHost(urlOrHost) {
  let host = String(urlOrHost || '').trim().toLowerCase();
  if (!host) return '';
  try {
    if (host.includes('://')) {
      const u = new URL(host);
      if (!/^https?:$/i.test(u.protocol)) return '';
      host = u.hostname.toLowerCase();
    }
  } catch {
    return '';
  }
  return host.replace(/^www\./, '');
}

function buildZapCss(selectors) {
  if (!Array.isArray(selectors) || !selectors.length) return '';
  const valid = selectors.filter((s) => typeof s === 'string' && s.trim() && !/[{}]/.test(s)).slice(0, MAX_ZAPPED);
  if (!valid.length) return '';
  return `${valid.join(',\n')} { display: none !important; }`;
}

// Self-contained one-shot element zapper run inside a tab's page via executeJavaScript.
// Resolves to { selector } on click, or null on Escape / right-click cancel.
const ZAPPER_SCRIPT = `(() => new Promise((resolve) => {
  if (window.__murshidZapCleanup) window.__murshidZapCleanup();
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
  const shadow = host.attachShadow({ mode: 'closed' });
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;pointer-events:none;border:2px solid #d4a64a;background:rgba(212,166,74,0.16);border-radius:4px;transition:all 40ms ease;display:none;';
  const tip = document.createElement('div');
  tip.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#140f0d;color:#f1e6d0;border:1px solid #d4a64a;padding:6px 12px;border-radius:999px;font:600 12px/1.2 system-ui,sans-serif;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.35);';
  tip.textContent = 'Click any element to zap it (Esc to finish)';
  shadow.append(box, tip);
  document.documentElement.append(host);

  const cssEscape = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\\\$&'));
  const selectorFor = (el) => {
    if (!el || el === document.documentElement || el === document.body) return null;
    if (el.id) return '#' + cssEscape(el.id);
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement && parts.length < 5) {
      let part = cur.tagName.toLowerCase();
      if (cur.id) { parts.unshift('#' + cssEscape(cur.id)); break; }
      const cls = [...cur.classList].filter((c) => c && !/^__/.test(c)).slice(0, 2);
      if (cls.length) part += '.' + cls.map(cssEscape).join('.');
      const parent = cur.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === cur.tagName);
        if (same.length > 1) part += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
      }
      parts.unshift(part);
      cur = parent;
    }
    return parts.join(' > ');
  };

  let target = null;
  const finish = (val) => {
    window.removeEventListener('mousemove', onMove, true);
    window.removeEventListener('click', onClick, true);
    window.removeEventListener('contextmenu', onCancel, true);
    window.removeEventListener('keydown', onKey, true);
    host.remove();
    delete window.__murshidZapCleanup;
    resolve(val);
  };
  const onMove = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el === host || el === document.documentElement || el === document.body) {
      box.style.display = 'none';
      target = null;
      return;
    }
    target = el;
    const r = el.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = r.left + 'px';
    box.style.top = r.top + 'px';
    box.style.width = r.width + 'px';
    box.style.height = r.height + 'px';
  };
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const sel = selectorFor(target || e.target);
    finish(sel ? { selector: sel } : null);
  };
  const onCancel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    finish(null);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finish(null);
    }
  };
  window.__murshidZapCleanup = () => finish(null);
  window.addEventListener('mousemove', onMove, true);
  window.addEventListener('click', onClick, true);
  window.addEventListener('contextmenu', onCancel, true);
  window.addEventListener('keydown', onKey, true);
}))()`;

class BoostsStore {
  /**
   * @param {{userData?: string|null, persist?: boolean, now?: () => number}} [options]
   */
  constructor({ userData = null, persist = true, now = () => Date.now() } = {}) {
    this.file = userData ? path.join(userData, BOOSTS_FILE) : null;
    this.persist = Boolean(persist && this.file);
    this.now = now;
    /** @type {Map<string, {host: string, enabled: boolean, css: string, js: string, zapped: string[], updatedAt: number}>} */
    this.boosts = new Map();
    this.timer = null;
    if (this.persist) this.load();
  }

  load() {
    if (!this.file) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      const entries = raw?.boosts;
      if (entries && typeof entries === 'object') {
        for (const [hostKey, entry] of Object.entries(entries)) {
          const host = normalizeBoostHost(hostKey);
          if (!host || !entry) continue;
          this.boosts.set(host, {
            host,
            enabled: entry.enabled !== false,
            css: typeof entry.css === 'string' ? entry.css.slice(0, MAX_CSS) : '',
            js: typeof entry.js === 'string' ? entry.js.slice(0, MAX_JS) : '',
            zapped: Array.isArray(entry.zapped) ? entry.zapped.filter((s) => typeof s === 'string').slice(0, MAX_ZAPPED) : [],
            updatedAt: Number(entry.updatedAt) || 0,
          });
        }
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
      fs.writeFileSync(tmp, JSON.stringify({ version: 1, boosts: Object.fromEntries(this.boosts.entries()) }, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (error) {
      console.warn('[murshid] could not save boosts:', error.message);
    }
  }

  list() {
    return [...this.boosts.values()].map((b) => ({ ...b, zapped: [...b.zapped] }));
  }

  getForUrl(url) {
    const host = normalizeBoostHost(url);
    return host ? this.boosts.get(host) || null : null;
  }

  setBoost(urlOrHost, { enabled = true, css = '', js = '', zapped } = {}) {
    const host = normalizeBoostHost(urlOrHost);
    if (!host) return null;
    const prev = this.boosts.get(host);
    const next = {
      host,
      enabled: Boolean(enabled),
      css: String(css ?? prev?.css ?? '').slice(0, MAX_CSS),
      js: String(js ?? prev?.js ?? '').slice(0, MAX_JS),
      zapped: Array.isArray(zapped) ? zapped.filter((s) => typeof s === 'string').slice(0, MAX_ZAPPED) : [...(prev?.zapped || [])],
      updatedAt: this.now(),
    };
    this.boosts.set(host, next);
    this.scheduleSave();
    return next;
  }

  addZapped(urlOrHost, selector) {
    const host = normalizeBoostHost(urlOrHost);
    if (!host || typeof selector !== 'string' || !selector.trim()) return null;
    const prev = this.boosts.get(host) || { host, enabled: true, css: '', js: '', zapped: [], updatedAt: this.now() };
    const clean = selector.trim();
    if (!prev.zapped.includes(clean)) prev.zapped = [...prev.zapped, clean].slice(0, MAX_ZAPPED);
    prev.enabled = true;
    prev.updatedAt = this.now();
    this.boosts.set(host, prev);
    this.scheduleSave();
    return prev;
  }

  removeBoost(urlOrHost) {
    const host = normalizeBoostHost(urlOrHost);
    if (!host) return false;
    const deleted = this.boosts.delete(host);
    if (deleted) this.scheduleSave();
    return deleted;
  }

  cssFor(url) {
    const boost = this.getForUrl(url);
    if (!boost || !boost.enabled) return '';
    return [boost.css, buildZapCss(boost.zapped)].filter(Boolean).join('\n').trim();
  }

  jsFor(url) {
    const boost = this.getForUrl(url);
    if (!boost || !boost.enabled) return '';
    return boost.js.trim();
  }

  async applyToTab(tab) {
    if (!tab?.wc || tab.wc.isDestroyed?.()) return;
    const url = tab.url;
    const css = this.cssFor(url);
    const js = this.jsFor(url);
    if (css) {
      try { await tab.wc.insertCSS(css, { cssOrigin: 'user' }); } catch {}
    }
    if (js) {
      try { await tab.wc.executeJavaScript(js); } catch {}
    }
  }
}

module.exports = {
  BOOSTS_FILE,
  ZAPPER_SCRIPT,
  normalizeBoostHost,
  buildZapCss,
  BoostsStore,
};
