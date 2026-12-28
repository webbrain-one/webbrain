'use strict';

// Peek overlay: Shift-clicking a link (or "Peek link") opens a centered card
// over the active tab without disturbing the underlying tab. Composed of a
// transparent frame view (app/ui/peek.html) and a real sandboxed WebContentsView
// for the previewed page.

const { WebContentsView } = require('electron');
const path = require('node:path');
const { tabWebPreferences } = require('./tab');

const HEADER_H = 40;

class PeekOverlay {
  /** @param {import('./window').MurshidWindow} w */
  constructor(w) {
    this.w = w;
    this.open = false;
    this.url = '';
    this.title = '';
    this.backdropView = null;
    this.pageView = null;
    this.frameReady = false;
  }

  ensureBackdrop() {
    if (this.backdropView) return this.backdropView;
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
    wc.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'Escape') {
        event.preventDefault();
        this.close();
        return;
      }
      this.w.ctx.commands.handleInput(event, input, this.w);
    });
    wc.on('did-finish-load', () => {
      this.frameReady = true;
      this.pushState();
    });
    wc.loadFile(path.join(__dirname, 'ui', 'peek.html'));
    this.backdropView = view;
    return view;
  }

  show(url) {
    if (!url || !/^https?:/i.test(url) || this.w.win.isDestroyed()) return;
    this.closePageOnly();
    this.url = url;
    this.title = url;
    const backdrop = this.ensureBackdrop();
    const page = new WebContentsView({
      webPreferences: tabWebPreferences(this.w.session()),
    });
    page.setBackgroundColor('#ffffff');
    const wc = page.webContents;
    this.w.ctx.privacy?.attach(wc);
    wc.on('did-navigate', (_e, nextUrl) => {
      this.url = nextUrl;
      this.pushState();
    });
    wc.on('page-title-updated', (_e, nextTitle) => {
      this.title = nextTitle;
      this.pushState();
    });
    wc.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'Escape') {
        event.preventDefault();
        this.close();
        return;
      }
      if (input.type === 'keyDown' && (input.meta || input.control) && input.key.toLowerCase() === 'o') {
        event.preventDefault();
        this.promoteToTab();
        return;
      }
      this.w.ctx.commands.handleInput(event, input, this.w);
    });
    wc.setWindowOpenHandler(({ url: nextUrl }) => {
      if (/^https?:/i.test(nextUrl)) wc.loadURL(nextUrl).catch(() => {});
      return { action: 'deny' };
    });
    wc.loadURL(url).catch(() => {});
    this.pageView = page;

    if (!this.open) {
      this.open = true;
      this.w.win.contentView.addChildView(backdrop);
    }
    this.w.win.contentView.addChildView(page);
    this.layout();
    this.pushState();
    wc.focus();
  }

  layout() {
    if (!this.open || this.w.win.isDestroyed()) return;
    const { width, height } = this.w.win.getContentBounds();
    const top = this.w.chromeHeight;
    const availH = Math.max(120, height - top);
    this.backdropView?.setBounds({ x: 0, y: top, width, height: availH });

    const padX = Math.max(36, Math.round(width * 0.1));
    const padY = Math.max(24, Math.round(availH * 0.08));
    const cardW = Math.max(320, width - padX * 2);
    const cardH = Math.max(220, availH - padY * 2);
    const cardX = Math.round((width - cardW) / 2);
    const cardY = top + Math.round((availH - cardH) / 2);

    this.pageView?.setBounds({
      x: cardX + 1,
      y: cardY + HEADER_H,
      width: Math.max(100, cardW - 2),
      height: Math.max(100, cardH - HEADER_H - 1),
    });
    if (this.frameReady) {
      this.backdropView?.webContents.send('murshid:peek', {
        url: this.url,
        title: this.title,
        card: { x: cardX, y: cardY - top, width: cardW, height: cardH, headerHeight: HEADER_H },
      });
    }
  }

  pushState() {
    if (!this.open || !this.frameReady || !this.backdropView) return;
    this.layout();
  }

  raise() {
    if (!this.open || this.w.win.isDestroyed()) return;
    if (this.backdropView) this.w.win.contentView.addChildView(this.backdropView);
    if (this.pageView) this.w.win.contentView.addChildView(this.pageView);
    this.layout();
  }

  promoteToTab() {
    const targetUrl = this.url;
    this.close();
    if (targetUrl) this.w.addTab({ url: targetUrl, active: true, after: this.w.activeTab || undefined });
  }

  closePageOnly() {
    if (!this.pageView) return;
    try { this.w.win.contentView.removeChildView(this.pageView); } catch {}
    try { if (!this.pageView.webContents.isDestroyed()) this.pageView.webContents.close(); } catch {}
    this.pageView = null;
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.closePageOnly();
    try { if (this.backdropView) this.w.win.contentView.removeChildView(this.backdropView); } catch {}
    this.w.activeTab?.wc?.focus?.();
  }

  owns(contents) {
    return Boolean((this.backdropView && this.backdropView.webContents === contents)
      || (this.pageView && this.pageView.webContents === contents));
  }

  destroy() {
    this.close();
    try { if (this.backdropView && !this.backdropView.webContents.isDestroyed()) this.backdropView.webContents.close(); } catch {}
    this.backdropView = null;
  }
}

module.exports = { PeekOverlay };
