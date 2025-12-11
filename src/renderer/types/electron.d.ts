export interface ElectronAPI {
  getWorkspacePath: () => Promise<string>
  readDirectory: (dirPath: string) => Promise<Array<{
    name: string
    isDirectory: boolean
    path: string
  }>>
  readFile: (filePath: string) => Promise<string>
  writeFile: (filePath: string, content: string) => Promise<void>
  
  createTerminal: (id: string) => Promise<boolean>
  terminalWrite: (id: string, data: string) => Promise<void>
  killTerminal: (id: string) => Promise<void>
  
  onTerminalData: (callback: (event: any, id: string, data: string) => void) => void
  onTerminalExit: (callback: (event: any, id: string) => void) => void
  removeAllListeners: () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}