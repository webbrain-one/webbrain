'use strict';

const path = require('node:path');
const { WebContentsView } = require('electron');

function isEasel(sender, frame) {
  return frame && !sender.isDestroyed() && sender.mainFrame === frame &&
    /^murshid:\/\/easel\/(?:easel\.html)?(?:[?#]|$)/.test(frame.url);
}

// One extension-origin document per profile while Easel is open. Storage
// events cover every new tab, including imports and resets. The text has no
// second on-disk home and is never part of a board's autosave.
function createReader(ctx) {
  const url = `chrome-extension://${ctx.webBrainId}/src/ui/murshid-notes.html`;
  const view = new WebContentsView({
    webPreferences: {
      session: ctx.ses, sandbox: true, contextIsolation: true, nodeIntegration: false,
      preload: path.join(__dirname, 'pages', 'notes-preload.js'),
    },
  });
  const wc = view.webContents;
  const clients = new Map();
  let text = '';
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', event => event.preventDefault());
  wc.ipc.on('easel-notes', (event, value) => {
    if (!event.senderFrame || event.senderFrame !== wc.mainFrame ||
        event.senderFrame.url !== url || typeof value !== 'string') return;
    text = value;
    for (const [sender, frame] of clients) {
      if (isEasel(sender, frame)) frame.send('easel-notes', text);
    }
  });
  const ready = wc.loadURL(url).catch(() => {});
  return { view, clients, ready, read: () => text };
}

function watchEaselNotes(ctx, event) {
  const { sender, senderFrame } = event;
  const win = ctx.windowForContents(sender);
  if (!ctx.webBrainId || !ctx.ses.isPersistent() || sender.session !== ctx.ses ||
      !win || win.incognito || !win.tabs.some(tab => tab.wc === sender) ||
      !isEasel(sender, senderFrame)) return '';

  const reader = ctx.easelNotes ||= createReader(ctx);
  if (!reader.clients.has(sender)) {
    reader.clients.set(sender, senderFrame);
    const detach = () => {
      sender.removeListener('did-navigate', detach);
      sender.removeListener('destroyed', detach);
      sender.removeListener('render-process-gone', detach);
      reader.clients.delete(sender);
      if (!reader.clients.size) {
        ctx.easelNotes = null;
        if (!reader.view.webContents.isDestroyed()) reader.view.webContents.close();
      }
    };
    sender.once('did-navigate', detach);
    sender.once('destroyed', detach);
    sender.once('render-process-gone', detach);
  }
  return reader.ready.then(() => isEasel(sender, senderFrame) ? reader.read() : '');
}

module.exports = { watchEaselNotes };
