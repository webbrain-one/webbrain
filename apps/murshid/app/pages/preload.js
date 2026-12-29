'use strict';

// Registered for every frame in the browsing session, but only does anything in
// Murshid's own murshid:// pages, which get a small API for settings and info.
// The main process checks the sender's URL again before answering.

const { contextBridge, ipcRenderer } = require('electron');

if (typeof location !== 'undefined' && location.protocol === 'murshid:' && window.top === window) {
  // The page itself arrives translated; these strings are for what pages.js fills in.
  let i18n = { locale: 'en', dir: 'ltr', strings: {} };
  try { i18n = ipcRenderer.sendSync('murshid-i18n') || i18n; } catch {}
  contextBridge.exposeInMainWorld('murshid', {
    i18n,
    updateStatus: () => ipcRenderer.invoke('murshid-page', 'updateStatus'),
    checkUpdates: () => ipcRenderer.invoke('murshid-page', 'checkUpdates'),
    downloadUpdate: () => ipcRenderer.invoke('murshid-page', 'downloadUpdate'),
    installUpdate: () => ipcRenderer.invoke('murshid-page', 'installUpdate'),
    info: () => ipcRenderer.invoke('murshid-page', 'info'),
    settings: () => ipcRenderer.invoke('murshid-page', 'settings'),
    privacy: (action = 'read', value) => ipcRenderer.invoke('murshid-page', 'privacy', action, value),
    fromChrome: () => ipcRenderer.invoke('murshid-page', 'fromChrome'),
    profiles: (action = 'list', payload = {}) => ipcRenderer.invoke('murshid-page', 'profiles', action, payload),
    bloodSite: (origin, enabled) => ipcRenderer.invoke('murshid-page', 'bloodSite', origin, enabled),
    bloodSession: (origin, enabled) => ipcRenderer.invoke('murshid-page', 'bloodSession', origin, enabled),
    bloodPreview: origin => ipcRenderer.invoke('murshid-page', 'bloodPreview', origin),
    setSetting: (key, value) => ipcRenderer.invoke('murshid-page', 'setSetting', key, value),
    adblockAddList: (url) => ipcRenderer.invoke('murshid-page', 'adblockAddList', url),
    adblockRemoveList: (url) => ipcRenderer.invoke('murshid-page', 'adblockRemoveList', url),
    adblockToggleList: (url, enabled) => ipcRenderer.invoke('murshid-page', 'adblockToggleList', url, enabled),
    mcpForgetClient: (name) => ipcRenderer.invoke('murshid-page', 'mcpForgetClient', name),
    mcpClearClients: () => ipcRenderer.invoke('murshid-page', 'mcpClearClients'),
    mcpCopyConfig: (kind) => ipcRenderer.invoke('murshid-page', 'mcpCopyConfig', kind),
    allowHttpSite: (url) => ipcRenderer.invoke('murshid-page', 'allowHttpSite', url),
    boostList: () => ipcRenderer.invoke('murshid-page', 'boostList'),
    boostGet: (host) => ipcRenderer.invoke('murshid-page', 'boostGet', host),
    boostSave: (data) => ipcRenderer.invoke('murshid-page', 'boostSave', data),
    boostRemove: (host) => ipcRenderer.invoke('murshid-page', 'boostRemove', host),
    easelList: () => ipcRenderer.invoke('murshid-page', 'easelList'),
    ...(location.hostname === 'easel' && ['/', '/easel.html'].includes(location.pathname) && {
      easelWatchNotes: (update) => {
        ipcRenderer.on('easel-notes', (_event, text) => update(text));
        return ipcRenderer.invoke('murshid-page', 'easelWatchNotes');
      },
      easelWriteNotes: text => ipcRenderer.invoke('murshid-page', 'easelWriteNotes', text),
    }),
    easelGet: (id) => ipcRenderer.invoke('murshid-page', 'easelGet', id),
    easelCreate: (title) => ipcRenderer.invoke('murshid-page', 'easelCreate', title),
    easelSave: (id, patch) => ipcRenderer.invoke('murshid-page', 'easelSave', id, patch),
    easelRemove: (id) => ipcRenderer.invoke('murshid-page', 'easelRemove', id),
    easelCaptureTab: (id) => ipcRenderer.invoke('murshid-page', 'easelCaptureTab', id),
    recentlyClosed: () => ipcRenderer.invoke('murshid-page', 'recentlyClosed'),
    restoreArchived: (id) => ipcRenderer.invoke('murshid-page', 'restoreArchived', id),
    clearHistory: () => ipcRenderer.invoke('murshid-page', 'clearHistory'),
    navigate: (text) => ipcRenderer.invoke('murshid-page', 'navigate', text),
    openWebBrain: () => ipcRenderer.invoke('murshid-page', 'openWebBrain'),
    companion: () => ipcRenderer.invoke('murshid-page', 'companion'),
  });
}
