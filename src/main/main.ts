import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import * as path from 'path'
import * as fs from 'fs'
import { spawn, IPty } from 'node-pty'

let mainWindow: BrowserWindow
let terminals: Map<string, IPty> = new Map()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../main/preload.js')
    },
    titleBarStyle: 'hiddenInset',
    show: false
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  terminals.forEach(terminal => terminal.kill())
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// File system operations (sandboxed to workspace)
ipcMain.handle('get-workspace-path', () => {
  const userDataPath = app.getPath('userData')
  const workspacePath = path.join(userDataPath, 'workspace')
  
  if (!fs.existsSync(workspacePath)) {
    fs.mkdirSync(workspacePath, { recursive: true })
  }
  
  return workspacePath
})

ipcMain.handle('read-directory', async (event, dirPath: string) => {
  const userDataPath = app.getPath('userData')
  const workspacePath = path.join(userDataPath, 'workspace')
  const fullPath = path.resolve(workspacePath, dirPath)
  
  // Security check: ensure path is within workspace
  if (!fullPath.startsWith(workspacePath)) {
    throw new Error('Access denied: Path outside workspace')
  }
  
  try {
    const items = fs.readdirSync(fullPath, { withFileTypes: true })
    return items.map(item => ({
      name: item.name,
      isDirectory: item.isDirectory(),
      path: path.relative(workspacePath, path.join(fullPath, item.name))
    }))
  } catch (error) {
    throw new Error(`Failed to read directory: ${error.message}`)
  }
})

ipcMain.handle('read-file', async (event, filePath: string) => {
  const userDataPath = app.getPath('userData')
  const workspacePath = path.join(userDataPath, 'workspace')
  const fullPath = path.resolve(workspacePath, filePath)
  
  if (!fullPath.startsWith(workspacePath)) {
    throw new Error('Access denied: Path outside workspace')
  }
  
  try {
    const content = fs.readFileSync(fullPath, 'utf-8')
    return content
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`)
  }
})

ipcMain.handle('write-file', async (event, filePath: string, content: string) => {
  const userDataPath = app.getPath('userData')
  const workspacePath = path.join(userDataPath, 'workspace')
  const fullPath = path.resolve(workspacePath, filePath)
  
  if (!fullPath.startsWith(workspacePath)) {
    throw new Error('Access denied: Path outside workspace')
  }
  
  try {
    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(fullPath, content, 'utf-8')
  } catch (error) {
    throw new Error(`Failed to write file: ${error.message}`)
  }
})

// Terminal operations (sandboxed to workspace)
ipcMain.handle('create-terminal', async (event, id: string) => {
  const userDataPath = app.getPath('userData')
  const workspacePath = path.join(userDataPath, 'workspace')
  
  try {
    const terminal = spawn(process.platform === 'win32' ? 'cmd.exe' : 'bash', [], {
      name: 'xterm-color',
      cwd: workspacePath,
      env: {
        ...process.env,
        TERM: 'xterm-256color',
        TEXTDECK_WORKSPACE: workspacePath
      }
    })
    
    terminals.set(id, terminal)
    
    terminal.onData((data) => {
      mainWindow.webContents.send('terminal-data', id, data)
    })
    
    terminal.onExit(() => {
      terminals.delete(id)
      mainWindow.webContents.send('terminal-exit', id)
    })
    
    return true
  } catch (error) {
    throw new Error(`Failed to create terminal: ${error.message}`)
  }
})

ipcMain.handle('terminal-write', (event, id: string, data: string) => {
  const terminal = terminals.get(id)
  if (terminal) {
    terminal.write(data)
  }
})

ipcMain.handle('kill-terminal', (event, id: string) => {
  const terminal = terminals.get(id)
  if (terminal) {
    terminal.kill()
    terminals.delete(id)
  }
})