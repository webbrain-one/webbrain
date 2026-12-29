'use strict';

// Only the offscreen reader has this preload. Its native Storage sees the
// namespaced key even when the new tab's own window.localStorage is a proxy.
const { ipcRenderer } = require('electron');
const key = 'wbnt:notes';
function publish() {
  let text = '';
  try { text = localStorage.getItem(key) || ''; } catch {}
  ipcRenderer.send('easel-notes', text);
}

let timer;
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
  clearTimeout(timer);
  timer = setTimeout(publish, 120);
});
publish();
