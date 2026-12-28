'use strict';

const { siteOrigin } = require('./index');

// Both engines expose origin-scoped DOMStorage over their private protocols.
// Keep storage values out of page scripts supplied by Murshid, the viewer
// renderer, the network bridge, files, logs and agent APIs.
const EMPTY = 'data:text/html,' + encodeURIComponent(
  '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'">');

function change(method, data, origin) {
  const id = data?.storageId;
  if (id?.isLocalStorage !== true || id.securityOrigin !== origin
      || (id.storageKey !== undefined && id.storageKey !== origin + '/')) return;
  if (method === 'DOMStorage.domStorageItemsCleared') return { clear: true };
  if (typeof data.key !== 'string') return;
  if (method === 'DOMStorage.domStorageItemRemoved') return { key: data.key };
  if ((method === 'DOMStorage.domStorageItemAdded' || method === 'DOMStorage.domStorageItemUpdated')
      && typeof data.newValue === 'string') return { key: data.key, value: data.newValue };
}

class LiveStorage {
  constructor(origin, call, fail) {
    if (!origin || siteOrigin(origin) !== origin) throw Error('Site origin required');
    this.origin = origin;
    this.storageId = { securityOrigin: origin, isLocalStorage: true };
    this.fail = fail;
    this.blood = { call, pending: new Map() };
    this.chromium = { pending: new Map() };
  }

  async start(session) {
    if (!session?.isPersistent() || this.closed) throw Error('Regular site session required');
    // Chromium needs a frame with the site's storage key. Use an inert
    // document with no requests, page JS or visible tab. Attaching to the
    // user's tab instead would compete with DevTools and follow navigation.
    const { WebContentsView } = require('electron');
    this.view = new WebContentsView({ webPreferences: {
      session, javascript: false, sandbox: true, contextIsolation: true, nodeIntegration: false,
    } });
    const wc = this.view.webContents;
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', event => event.preventDefault());
    const lost = () => { if (!this.closed) this.fail(); };
    wc.once('render-process-gone', lost);
    wc.once('destroyed', lost);
    await wc.loadURL(EMPTY, { baseURLForDataURL: this.origin + '/' });
    if (this.closed || wc.mainFrame.origin !== this.origin) throw Error('Site storage unavailable');
    wc.debugger.attach('1.3');
    wc.debugger.once('detach', lost);
    this.chromium.call = (method, params) => {
      if (this.closed || wc.mainFrame.origin !== this.origin) throw Error('Site storage unavailable');
      return wc.debugger.sendCommand(method, params);
    };
    await this.chromium.call('DOMStorage.enable');
    const { entries } = await this.chromium.call('DOMStorage.getDOMStorageItems', { storageId: this.storageId });
    wc.debugger.on('message', (_event, method, data) => this.enqueue(this.blood, method, data));
    for (const [key, value] of entries) this.blood.pending.set(key, value);
    // The very first inline script can synchronously check localStorage.
    await this.flush();
  }

  // Only Blood's visible document sends edits back to Chromium. Chromium
  // broadcasts the committed changes (including changes from other tabs) to
  // the blank Blood target. That target isn't subscribed, so writes never
  // feed back into the profile. No persistent shadow copy is needed.
  fromPage(method, data) {
    this.enqueue(this.chromium, method, data);
  }

  enqueue(side, method, data) {
    if (this.closed) return;
    const item = change(method, data, this.origin);
    if (!item) return;
    if (item.clear) {
      side.pending.clear();
      side.pending.set(null, null);
    } else {
      side.pending.set(item.key, item.value);
    }
    if (!this.running) this.flush().catch(() => { if (!this.closed) this.fail(); });
  }

  async flush() {
    if (this.running) return this.running;
    this.running = this.drain();
    try { await this.running; } finally { this.running = null; }
  }

  async drain() {
    const storageId = this.storageId;
    while (!this.closed && (this.chromium.pending.size || this.blood.pending.size)) {
      // Bound the number of pending pipe commands for storage-heavy sites.
      const writes = [];
      for (const side of [this.chromium, this.blood]) {
        for (const [key, value] of side.pending) {
          side.pending.delete(key);
          if (key === null) {
            writes.push(side.call('DOMStorage.clear', { storageId }));
            break;
          }
          const method = value === undefined ? 'DOMStorage.removeDOMStorageItem' : 'DOMStorage.setDOMStorageItem';
          writes.push(side.call(method, { storageId, key, value }));
          if (writes.length >= 16) break;
        }
      }
      await Promise.all(writes);
    }
  }

  close() {
    this.closed = true;
    this.chromium.pending.clear();
    this.blood.pending.clear();
    const wc = this.view?.webContents;
    if (wc && !wc.isDestroyed()) wc.close();
    this.view = null;
  }
}

module.exports = { LiveStorage };
