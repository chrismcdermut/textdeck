const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  getWorkspacePath: () => ipcRenderer.invoke('get-workspace-path'),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  
  // Terminal operations
  createTerminal: (id) => ipcRenderer.invoke('create-terminal', id),
  terminalWrite: (id, data) => ipcRenderer.invoke('terminal-write', id, data),
  killTerminal: (id) => ipcRenderer.invoke('kill-terminal', id),
  
  // Terminal events
  onTerminalData: (callback) => ipcRenderer.on('terminal-data', callback),
  onTerminalExit: (callback) => ipcRenderer.on('terminal-exit', callback),
  removeAllListeners: () => ipcRenderer.removeAllListeners()
})