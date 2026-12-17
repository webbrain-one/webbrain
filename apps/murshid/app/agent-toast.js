'use strict';

// Non-intrusive floating toast shown while WebBrain or a local MCP agent is
// actively mutating a page in this window. Offers a single-click Stop button
// that detaches agent sessions immediately.

const { WebContentsView } = require('electron');
const path = require('node:path');
const i18n = require('./i18n');

const TOAST_W = 340;
const TOAST_H = 44;

class AgentToast {
  /** @param {import('./window').MurshidWindow} w */
  constructor(w) {
    this.w = w;
    this.view = null;
    this.ready = false;
    this.open = false;
    this.payload = null;
  }

  ensure() {
    if (this.view) return this.view;
    const view = new WebContentsView({
      webPreferences: {
        preload: path.join(__dirname, 'ui', 'preload.js'),
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        spellcheck: false,
        ...(this.w.ctx.uiPartition ? { partition: this.w.ctx.uiPartition } : {}),
      },
    });
    view.setBackgroundColor('#00000000');
    const wc = view.webContents;
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', (e) => e.preventDefault());
    wc.on('did-finish-load', () => {
      this.ready = true;
      if (this.payload) wc.send('murshid:toast', this.payload);
    });
    wc.loadFile(path.join(__dirname, 'ui', 'toast.html'));
    this.view = view;
    return view;
  }

  show({ agentName = 'WebBrain', action = '' } = {}) {
    if (this.w.win.isDestroyed()) return;
    const view = this.ensure();
    this.payload = { agentName, action };
    if (this.ready) view.webContents.send('murshid:toast', this.payload);
    if (!this.open) {
      this.open = true;
      this.w.win.contentView.addChildView(view);
    }
    this.layout();
  }

  layout() {
    if (!this.open || !this.view || this.w.win.isDestroyed()) return;
    const { width, height } = this.w.win.getContentBounds();
    const x = Math.max(8, Math.round((width - TOAST_W) / 2));
    const y = Math.max(this.w.chromeHeight + 8, height - TOAST_H - 18);
    this.view.setBounds({
      x: i18n.frameDir() === 'rtl' ? width - x - TOAST_W : x,
      y,
      width: Math.min(TOAST_W, Math.max(200, width - 16)),
      height: TOAST_H,
    });
  }

  raise() {
    if (!this.open || !this.view || this.w.win.isDestroyed()) return;
    this.w.win.contentView.addChildView(this.view);
    this.layout();
  }

  hide() {
    if (!this.open) return;
    this.open = false;
    this.payload = null;
    try { if (this.view) this.w.win.contentView.removeChildView(this.view); } catch {}
  }

  owns(contents) {
    return Boolean(this.view && this.view.webContents === contents);
  }

  destroy() {
    this.hide();
    try { if (this.view && !this.view.webContents.isDestroyed()) this.view.webContents.close(); } catch {}
    this.view = null;
  }
}

module.exports = { AgentToast };
