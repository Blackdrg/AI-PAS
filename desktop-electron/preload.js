const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getSession: () => ipcRenderer.invoke('get-session'),
  setSession: (sessionData) => ipcRenderer.invoke('set-session', sessionData),
  clearSession: () => ipcRenderer.invoke('clear-session')
});
