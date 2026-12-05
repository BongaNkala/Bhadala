const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const lic = require('./license');
const path = require('path');
const fs = require('fs');
const file = () => path.join(app.getPath('userData'), 'bhadala-data.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 1000, minHeight: 650, title: 'Bhadala Payroll', icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
}
ipcMain.handle('load', () => { for (const f of [file(), file() + '.bak']) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} } return null; });
ipcMain.handle('save', (_e, data) => { const f = file(); try { if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); } catch {} fs.writeFileSync(f + '.tmp', JSON.stringify(data, null, 2)); fs.renameSync(f + '.tmp', f); return true; });
ipcMain.handle('export', async (_e, name, text) => {
  const r = await dialog.showSaveDialog({ defaultPath: name });
  refocus(_e);
  if (r.canceled) return false;
  fs.writeFileSync(r.filePath, text); return true;
});
const refocus = (e) => { const w = BrowserWindow.fromWebContents(e.sender); if (w) { w.blur(); w.focus(); e.sender.focus(); } };
ipcMain.handle('print', (e) => new Promise((res) => e.sender.print({ silent: false, printBackground: true, pageSize: 'A4' }, () => { refocus(e); res(true); })));
ipcMain.handle('pdf', async (e, name) => { const buf = await e.sender.printToPDF({ pageSize: 'A4', printBackground: true }); const r = await dialog.showSaveDialog({ defaultPath: name }); refocus(e); if (r.canceled) return false; fs.writeFileSync(r.filePath, buf); return true; });
ipcMain.handle('import', async (e) => { const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Backup', extensions: ['json'] }] }); refocus(e); return r.canceled ? null : fs.readFileSync(r.filePaths[0], 'utf8'); });
ipcMain.handle('lic:status', () => lic.status());
ipcMain.handle('lic:activate', (_e, k) => lic.activate(k));
ipcMain.handle('lic:remove', () => lic.remove());
ipcMain.handle('open', (_e, url) => { if (/^(mailto:|https:\/\/)/.test(url)) shell.openExternal(url); });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
