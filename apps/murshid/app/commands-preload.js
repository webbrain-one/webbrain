'use strict';

// Lightweight page preload for:
// 1. Shift-clicking links to open Peek preview
// 2. Page-first shortcut priority (Mod+F, Mod+K, Mod+S in Arc mode)
// 3. Reporting dirty form input so background tabs with typed text stay awake

const { ipcRenderer } = require('electron');

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const isMac = process.platform === 'darwin';
  let dirtySentForUrl = '';

  // Shift+Click on an http(s) link opens Peek.
  window.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || !event.shiftKey) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!target || target.isContentEditable) return;
    let href = '';
    try { href = new URL(target.href, location.href).href; } catch { return; }
    if (!/^https?:/i.test(href)) return;
    event.preventDefault();
    event.stopPropagation();
    ipcRenderer.send('murshid-page-action', { type: 'peek', url: href });
  }, true);

  // Page-first shortcuts: after the page finishes handling keydown, forward
  // unhandled browser shortcuts (Mod+F, Mod+K, Mod+S) back to Murshid.
  if (window.top === window) {
    window.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.isComposing) return;
      const mod = isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!mod || event.altKey) return;
      const key = String(event.key || '').toLowerCase();
      if (!['f', 'k', 's'].includes(key) || event.shiftKey) return;
      ipcRenderer.send('murshid-page-action', {
        type: 'unhandled-shortcut',
        key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
      });
    }, false);

    const markDirty = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.matches('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable]')) return;
      if (dirtySentForUrl === location.href) return;
      dirtySentForUrl = location.href;
      ipcRenderer.send('murshid-page-action', { type: 'dirty-input', url: location.href });
    };
    window.addEventListener('input', markDirty, true);
  }
}
