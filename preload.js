const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('load'),
  save: (d) => ipcRenderer.invoke('save', d),
  exportFile: (n, t) => ipcRenderer.invoke('export', n, t),
  print: () => ipcRenderer.invoke('print'),
  pdf: (n) => ipcRenderer.invoke('pdf', n),
  importFile: () => ipcRenderer.invoke('import'),
  licStatus: () => ipcRenderer.invoke('lic:status'),
  licActivate: (k) => ipcRenderer.invoke('lic:activate', k),
  licRemove: () => ipcRenderer.invoke('lic:remove'),
  open: (u) => ipcRenderer.invoke('open', u)
});
