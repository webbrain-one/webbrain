'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bloodView', {
  i18n: ipcRenderer.sendSync('murshid-i18n'),
  request: (command, data) => ipcRenderer.invoke('blood-view', command, data),
  onUpdate: callback => { ipcRenderer.on('blood-update', (_event, type, data) => callback(type, data)); },
});
