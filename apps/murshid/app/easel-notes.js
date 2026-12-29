'use strict';

const path = require('node:path');
const { WebContentsView } = require('electron');

function isEasel(sender, frame) {
  return frame && !sender.isDestroyed() && sender.mainFrame === frame &&
    /^murshid:\/\/easel\/(?:easel\.html)?(?:[?#]|$)/.test(frame.url);
}

function ownsEasel(ctx, { sender, senderFrame }) {
  const win = ctx.windowForContents(sender);
  return ctx.webBrainId && ctx.ses.isPersistent() && sender.session === ctx.ses &&
    win && !win.incognito && win.tabs.some(tab => tab.wc === sender) && isEasel(sender, senderFrame);
}

// One extension-origin document per profile while Easel is open. The shared
// text lives in WebBrain's localStorage, separate from every board's autosave.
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
  const pending = new Map();
  let nextId = 0;
  let text = null;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', event => event.preventDefault());

  // A tab can close immediately after typing. Let its final write finish.
  function release() {
    if (clients.size || pending.size) return;
    ctx.easelNotes = null;
    if (!wc.isDestroyed()) wc.close();
  }

  wc.ipc.on('easel-notes', (event, value, id) => {
    if (!event.senderFrame || event.senderFrame !== wc.mainFrame || event.senderFrame.url !== url) return;
    const request = pending.get(id);
    if (typeof value === 'string' && text !== value) {
      text = value;
      for (const [sender, frame] of clients) {
        // Echoing keystrokes back to the author can move the caret mid-edit.
        if (frame !== request?.frame && isEasel(sender, frame)) frame.send('easel-notes', text);
      }
    }
    request?.finish(typeof value === 'string');
  });

  function write(frame, value) {
    if (wc.isDestroyed() || wc.getURL() !== url || text === null) return false;
    return new Promise(resolve => {
      const id = ++nextId;
      const finish = ok => {
        clearTimeout(timer);
        pending.delete(id);
        resolve(ok);
        release();
      };
      const timer = setTimeout(() => finish(false), 5000);
      pending.set(id, { frame, finish });
      wc.send('easel-notes-write', id, value);
    });
  }

  const ready = wc.loadURL(url).catch(() => {});
  return { view, clients, ready, read: () => text, write, release };
}

function watchEaselNotes(ctx, event) {
  if (!ownsEasel(ctx, event)) return null;
  const { sender, senderFrame } = event;
  const reader = ctx.easelNotes ||= createReader(ctx);
  if (!reader.clients.has(sender)) {
    reader.clients.set(sender, senderFrame);
    const detach = () => {
      sender.removeListener('did-navigate', detach);
      sender.removeListener('destroyed', detach);
      sender.removeListener('render-process-gone', detach);
      reader.clients.delete(sender);
      reader.release();
    };
    sender.once('did-navigate', detach);
    sender.once('destroyed', detach);
    sender.once('render-process-gone', detach);
  }
  return reader.ready.then(() => isEasel(sender, senderFrame) ? reader.read() : null);
}

function writeEaselNotes(ctx, event, text) {
  if (typeof text !== 'string' || !ownsEasel(ctx, event) ||
      ctx.easelNotes?.clients.get(event.sender) !== event.senderFrame) return false;
  return ctx.easelNotes.write(event.senderFrame, text);
}

module.exports = { watchEaselNotes, writeEaselNotes };
