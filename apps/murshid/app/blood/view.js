'use strict';

// Only a native menu or the trusted toolbar can create a Blood window.
// Neither its webContents nor its private engine belongs to an agent tab.
const { BrowserWindow } = require('electron');
const path = require('node:path');
const { publicUrl, viewUrl } = require('./index');
const { tabDocument } = require('./session');
const { LivePage, address } = require('./live');
const { t } = require('../i18n');

const viewers = new WeakMap();
const windows = new Set();

function canView(ctx, tab) {
  return Boolean(ctx.blood?.engine && tab && !tab.owner.incognito && !tab.wc.isDestroyed()
    && tab.wc.session === ctx.ses && viewUrl(tab.wc.getURL()));
}

function openView(ctx, tab) {
  if (!ctx.blood?.engine || (tab && (!canView(ctx, tab) || tab.owner.activeTab !== tab))) return;
  const source = tab?.wc;
  const url = source?.getURL() || '';
  const existing = viewers.get(source);
  if (existing) return existing.focus();
  const win = new BrowserWindow({
    title: 'Murshid · Blood Browser', width: 1180, height: 840,
    minWidth: 480, minHeight: 400, show: false, autoHideMenuBar: true,
    backgroundColor: '#fbf7ef',
    webPreferences: {
      preload: path.join(__dirname, 'view-preload.js'), sandbox: true,
      nodeIntegration: false, contextIsolation: true, partition: 'murshid-blood-view',
    },
  });
  windows.add(win);
  const wc = win.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', event => event.preventDefault());
  const send = (type, data) => { if (!wc.isDestroyed()) wc.send('blood-update', type, data); };
  let live, ready, serial = 0;
  const cancel = () => ctx.blood.stop(job => job.owner === wc);
  const attached = () => source && viewers.get(source) === win && canView(ctx, tab) && source.getURL() === url;
  const navigated = () => { if (source.getURL() !== url) detach(); };
  function detach() {
    if (!source || viewers.get(source) !== win) return;
    viewers.delete(source);
    source.removeListener('destroyed', detach);
    source.removeListener('did-navigate', detach);
    source.removeListener('did-navigate-in-page', navigated);
    cancel();
    send('detached');
  }
  if (source) {
    viewers.set(source, win);
    source.once('destroyed', detach);
    source.on('did-navigate', detach);
    source.on('did-navigate-in-page', navigated);
  }
  const close = () => { if (!win.isDestroyed()) win.destroy(); };
  win.once('closed', () => {
    windows.delete(win);
    live?.close();
    detach();
  });
  wc.once('render-process-gone', close);
  wc.on('before-input-event', (event, key) => {
    if (key.type !== 'keyDown') return;
    const mod = process.platform === 'darwin' ? key.meta : key.control;
    const command = mod ? ({ l: 'location', r: 'reload', w: 'close', '[': 'back', ']': 'forward' })[key.key.toLowerCase()]
      : key.alt ? ({ ArrowLeft: 'back', ArrowRight: 'forward' })[key.key]
        : key.key === 'F5' ? 'reload' : null;
    if (!command) return;
    event.preventDefault();
    if (command === 'close') win.close();
    else send('shortcut', command);
  });

  wc.ipc.handle('blood-view', async (event, command, data) => {
    if (event.senderFrame !== wc.mainFrame) return null;
    if (command === 'info') return { url, automatic: Boolean(publicUrl(url)), snapshot: !!attached() };
    if (command === 'snapshot') {
      if (!attached()) return null;
      const ticket = ++serial;
      cancel();
      const page = await ctx.blood.view(url, {
        owner: wc, sourceTabId: tab.id, snapshot: () => tabDocument(source, url),
      });
      if (ticket !== serial || !attached()) return null;
      return page && { title: page.title, text: page.text, image: page.image, cancelled: page.cancelled };
    }
    if (command === 'cancel') { serial++; cancel(); return; }
    if (command === 'go') {
      const target = address(data?.value, text => ctx.settings.searchUrl(text));
      if (!target) return false;
      let current;
      try {
        if (!live) {
          const page = new LivePage(ctx.blood.engine, (type, value) => {
            if (live !== page) return;
            if (type === 'closed') live = null;
            send(type, value);
          });
          live = page;
          ready = page.start(data.size);
        }
        current = live;
        await ready;
        await current.navigate(target.href);
        return true;
      } catch {
        current?.close();
        return false;
      }
    }
    if (!live) return;
    try {
      if (command === 'painted') await live.painted();
      else if (command === 'input') await live.input(data);
      else if (command === 'resize') await live.resize(data);
      else if (['back', 'forward', 'reload', 'stop'].includes(command)) await live.action(command);
    } catch {
      // A document can disappear while the pointer is moving over it.
      if (command !== 'input') send('failed');
    }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'view.html')).catch(close);
  return win;
}

function bloodMenu(ctx, w) {
  return ctx.blood?.engine && !w?.incognito
    ? [{ label: t('blood.newWindow'), click: () => openView(ctx) }] : [];
}

// macOS also dispatches commands through the application menu. A command
// for the frontmost Blood window must never act on the Chromium tab behind it.
function handleBloodMenu(ctx, key) {
  const win = [...windows].find(view => view.isFocused());
  if (!win) return false;
  const command = {
    'mac.openLocation': 'location', 'mac.back': 'back', 'mac.forward': 'forward',
    'mac.reload': 'reload', 'mac.hardReload': 'reload',
  }[key];
  if (command) win.webContents.send('blood-update', 'shortcut', command);
  else if (key === 'mac.closeTab' || key === 'mac.closeWindow') win.close();
  else if (key === 'mac.newTab') openView(ctx);
  else return false;
  return true;
}

function closeViews() {
  for (const win of windows) if (!win.isDestroyed()) win.destroy();
}

module.exports = { canView, openView, bloodMenu, handleBloodMenu, closeViews };
