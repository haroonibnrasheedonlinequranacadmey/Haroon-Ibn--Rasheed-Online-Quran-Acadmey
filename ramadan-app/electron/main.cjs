const { app, BrowserWindow, shell, ipcMain, Notification, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
let mainWindow = null, tray = null, quitting = false;
const timers = new Map();

function showWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180, height: 820, minWidth: 360, minHeight: 620,
    title: 'Ramadan Companion', autoHideMenuBar: true, backgroundColor: '#102b46',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.on('close', event => {
    if (!quitting) { event.preventDefault(); mainWindow.hide(); }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}
function createTray() {
  const iconPath = path.join(__dirname, '..', 'ramadan-icon.svg');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon);
  tray.setToolTip('Ramadan Companion — reminders active');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Ramadan Companion', click: showWindow },
    { type: 'separator' },
    { label: 'Quit Ramadan Companion', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.on('double-click', showWindow);
}
ipcMain.handle('ramadan:schedule', async (_event, jobs) => {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  if (!Notification.isSupported()) return { scheduled: 0, supported: false };
  let scheduled = 0;
  for (const [i, job] of (jobs || []).slice(0, 20).entries()) {
    const at = Date.parse(job.scheduled_at), delay = at - Date.now();
    if (!Number.isFinite(at) || delay <= 0 || delay > 26 * 60 * 60 * 1000) continue;
    const key = String(job.notification_key || i);
    const timer = setTimeout(() => {
      const n = new Notification({ title: String(job.title || 'Ramadan Companion'), body: String(job.body || '') });
      n.on('click', showWindow); n.show(); timers.delete(key);
    }, delay);
    timers.set(key, timer); scheduled++;
  }
  return { scheduled, supported: true };
});
ipcMain.handle('ramadan:test', async () => {
  if (!Notification.isSupported()) return { supported: false };
  const n = new Notification({ title: 'Ramadan Companion test', body: 'Windows notifications are working. The app can stay active in the system tray.' });
  n.on('click', showWindow); n.show(); return { supported: true };
});
app.whenReady().then(() => { createWindow(); createTray(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); else showWindow(); });
app.on('window-all-closed', () => { /* Keep the app and reminder timers alive in the Windows system tray. */ });
app.on('before-quit', () => { quitting = true; for (const timer of timers.values()) clearTimeout(timer); timers.clear(); });
