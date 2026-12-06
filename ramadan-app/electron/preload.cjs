const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('RamadanDesktopNotifications', {
  schedule: jobs => ipcRenderer.invoke('ramadan:schedule', Array.isArray(jobs) ? jobs : []),
  test: () => ipcRenderer.invoke('ramadan:test'),
  isDesktop: true
});
