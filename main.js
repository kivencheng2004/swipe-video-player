const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 800,
    minWidth: 300,
    minHeight: 500,
    frame: false,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile(path.join(__dirname, 'src/index.html'))

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools()
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  return result.filePaths[0] || null
})

ipcMain.handle('read-folder', async (event, folder) => {
  const fs = require('fs')
  const files = fs.readdirSync(folder)
  const videoExtensions = ['.mp4', '.webm', '.mkv', '.avi', '.mov']
  return files
    .filter(file => videoExtensions.includes(path.extname(file).toLowerCase()))
    .map(file => path.join(folder, file))
})

ipcMain.handle('select-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: '视频文件', extensions: ['mp4', 'webm', 'mkv', 'avi', 'mov'] }]
  })
  return result.filePaths
})

ipcMain.on('basename', (event, filePath) => {
  event.returnValue = path.basename(filePath)
})

ipcMain.on('minimize', () => {
  mainWindow.minimize()
})

ipcMain.on('maximize', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow.maximize()
  }
})

ipcMain.on('close', () => {
  mainWindow.close()
})
