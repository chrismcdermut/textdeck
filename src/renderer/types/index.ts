export interface FileSystemItem {
  name: string
  isDirectory: boolean
  path: string
}

export interface EditorTab {
  id: string
  title: string
  filePath: string
  content: string
  isDirty: boolean
  fileType: 'markdown' | 'docx' | 'pptx' | 'text'
}

export interface TerminalSession {
  id: string
  title: string
  isActive: boolean
}

export interface AppLayout {
  leftPanelWidth: number
  rightPanelWidth: number
  showLeftPanel: boolean
  showRightPanel: boolean
}