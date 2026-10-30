const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const file = () => path.join(app.getPath('userData'), 'bhadala-data.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 1000, minHeight: 650, title: 'Bhadala Payroll',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
}
ipcMain.handle('load', () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { return null; } });
ipcMain.handle('save', (_e, data) => { fs.writeFileSync(file(), JSON.stringify(data, null, 2)); return true; });
ipcMain.handle('export', async (_e, name, text) => {
  const r = await dialog.showSaveDialog({ defaultPath: name });
  if (r.canceled) return false;
  fs.writeFileSync(r.filePath, text); return true;
});
ipcMain.handle('print', (e) => e.sender.print({ silent: false, printBackground: true }));
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
