'use strict';

// Only the offscreen document has this preload. Its native Storage sees the
// namespaced key even when the new tab's own window.localStorage is a proxy.
const { ipcRenderer } = require('electron');
const key = 'wbnt:notes';
function publish() {
  let text = null;
  try { text = localStorage.getItem(key) || ''; } catch {}
  ipcRenderer.send('easel-notes', text);
}

let timer;
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
  clearTimeout(timer);
  timer = setTimeout(publish, 120);
});

// Storage events reach other documents only. Acknowledge the write here so
// other Easels also update and a failed write leaves the author's draft intact.
ipcRenderer.on('easel-notes-write', (_event, id, text) => {
  try {
    localStorage.setItem(key, text);
    clearTimeout(timer);
    ipcRenderer.send('easel-notes', text, id);
  } catch {
    ipcRenderer.send('easel-notes', null, id);
  }
});
publish();
