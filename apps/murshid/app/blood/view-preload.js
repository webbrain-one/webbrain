'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bloodView', {
  i18n: ipcRenderer.sendSync('murshid-i18n'),
  read: mode => ipcRenderer.invoke('blood-view', mode),
});
