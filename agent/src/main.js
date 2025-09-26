const { app, Tray, Menu, BrowserWindow } = require('electron');
const path = require('path');
const heartbeat = require('./worker/heartbeat');
const { machineIdSync } = require('node-machine-id');
const cfg = require('../config/agent.config.json');

let tray, win;

function getDeviceHash() {
  const crypto = require('crypto');
  const id = machineIdSync();
  return crypto.createHash('sha256').update(id + cfg.anonymousSalt).digest('hex');
}

function createWindow() {
  win = new BrowserWindow({
    width: 400,
    height: 300,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  tray = new Tray(path.join(__dirname, '../assets/icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open', click: () => win.show() },
    { label: 'Exit', click: () => app.quit() }
  ]);
  tray.setToolTip('Wellness Agent');
  tray.setContextMenu(contextMenu);

  // Start heartbeat
  heartbeat.start({
    serverUrl: cfg.serverUrl,
    deviceId: getDeviceHash(),
    intervalMinutes: cfg.heartbeatIntervalMinutes
  });

  // Schedule weekly survey
  const schedule = require('node-schedule');
  schedule.scheduleJob(cfg.surveyCron, () => {
    const surveyWin = new BrowserWindow({ width: 360, height: 280 });
    surveyWin.loadFile(path.join(__dirname, 'renderer', 'survey.html'));
  });
});
