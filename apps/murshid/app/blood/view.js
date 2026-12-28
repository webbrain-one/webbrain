'use strict';

// The viewer is a local surface, outside the tab list, MCP and WebBrain.
// Only a toolbar or native context-menu click can bind it to a tab.
const { BrowserWindow } = require('electron');
const path = require('node:path');
const { publicUrl, viewUrl } = require('./index');
const { tabDocument } = require('./session');
const { t } = require('../i18n');

const viewers = new WeakMap();

function canView(ctx, tab) {
  return Boolean(ctx.blood?.engine && tab && !tab.owner.incognito && !tab.wc.isDestroyed()
    && tab.wc.session === ctx.ses && viewUrl(tab.wc.getURL()));
}

function openView(ctx, tab) {
  if (!canView(ctx, tab) || tab.owner.activeTab !== tab) return;
  const source = tab.wc;
  const url = source.getURL();
  const existing = viewers.get(source);
  if (existing) return existing.focus();
  const preview = new BrowserWindow({
    parent: tab.owner.win, title: t('blood.view'), width: 1040, height: 820,
    minWidth: 440, minHeight: 400, show: false, autoHideMenuBar: true,
    backgroundColor: '#fbf7ef',
    webPreferences: {
      preload: path.join(__dirname, 'view-preload.js'), sandbox: true,
      nodeIntegration: false, contextIsolation: true, partition: 'murshid-blood-view',
    },
  });
  viewers.set(source, preview);
  const wc = preview.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', event => event.preventDefault());
  const cancel = () => ctx.blood.stop(job => job.owner === wc);
  const close = () => { if (!preview.isDestroyed()) preview.destroy(); };
  const navigated = () => { if (source.getURL() !== url) close(); };
  source.once('destroyed', close);
  source.on('did-navigate', close);
  source.on('did-navigate-in-page', navigated);
  preview.once('closed', () => {
    cancel();
    viewers.delete(source);
    source.removeListener('destroyed', close);
    source.removeListener('did-navigate', close);
    source.removeListener('did-navigate-in-page', navigated);
  });
  let serial = 0;
  wc.ipc.handle('blood-view', async (event, mode) => {
    if (event.senderFrame !== wc.mainFrame || !canView(ctx, tab) || source.getURL() !== url) return null;
    const guest = Boolean(publicUrl(url));
    if (mode === 'info') return { site: new URL(url).origin, guest };
    if (mode !== 'tab' && !(mode === 'guest' && guest)) return null;
    const ticket = ++serial;
    cancel();
    const page = await ctx.blood.view(url, {
      owner: wc, sourceTabId: tab.id,
      snapshot: mode === 'tab' ? () => tabDocument(source, url) : undefined,
    });
    if (ticket !== serial || preview.isDestroyed() || source.isDestroyed() || source.getURL() !== url) return null;
    return page && { title: page.title, text: page.text, image: page.image, cancelled: page.cancelled };
  });
  preview.once('ready-to-show', () => preview.show());
  preview.loadFile(path.join(__dirname, 'view.html')).catch(close);
}

module.exports = { canView, openView };
