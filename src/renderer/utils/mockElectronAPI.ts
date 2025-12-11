// Mock Electron API for browser development
export const mockElectronAPI = {
  getWorkspacePath: async () => '/mock-workspace',
  
  readDirectory: async (dirPath: string = '') => {
    // Mock file structure for demo
    if (dirPath === '') {
      return [
        { name: 'README.md', isDirectory: false, path: 'README.md' },
        { name: 'notes', isDirectory: true, path: 'notes' },
        { name: 'documents', isDirectory: true, path: 'documents' },
        { name: 'example.txt', isDirectory: false, path: 'example.txt' }
      ]
    } else if (dirPath === 'notes') {
      return [
        { name: 'todo.md', isDirectory: false, path: 'notes/todo.md' },
        { name: 'ideas.md', isDirectory: false, path: 'notes/ideas.md' }
      ]
    } else if (dirPath === 'documents') {
      return [
        { name: 'draft.docx', isDirectory: false, path: 'documents/draft.docx' },
        { name: 'presentation.pptx', isDirectory: false, path: 'documents/presentation.pptx' }
      ]
    }
    return []
  },
  
  readFile: async (filePath: string) => {
    // Mock file contents
    const mockFiles: Record<string, string> = {
      'README.md': `# Welcome to TextDeck

This is a demo file showing TextDeck's markdown editing capabilities.

## Features

- **File Tree** - Browse your workspace files
- **Markdown Editor** - Edit with syntax highlighting
- **Split View** - See preview alongside your text
- **Terminal** - Run commands safely in your workspace

## Getting Started

1. Click on files in the left panel to open them
2. Edit markdown files with live preview
3. Use the terminal for CLI operations
4. All operations are sandboxed to your workspace

Enjoy using TextDeck! 🎉`,
      
      'example.txt': `This is a simple text file.

You can edit plain text files in TextDeck as well.
The Monaco editor provides syntax highlighting for many file types.`,
      
      'notes/todo.md': `# Todo List

- [x] Build TextDeck application
- [x] Implement file tree
- [x] Add markdown editing
- [ ] Set up Claude Code integration
- [ ] Add more file format support
- [ ] Polish UI/UX`,
      
      'notes/ideas.md': `# Project Ideas

## TextDeck Enhancements

- Plugin system for custom file types
- Collaborative editing features
- Cloud workspace sync
- Custom themes
- Advanced terminal features`,
      
      'documents/draft.docx': 'Mock DOCX content - this would be processed by mammoth.js in the real app',
      
      'documents/presentation.pptx': 'Mock PPTX content - presentation viewing coming soon'
    }
    
    return mockFiles[filePath] || `Mock content for ${filePath}`
  },
  
  writeFile: async (filePath: string, content: string) => {
    console.log(`Mock: Writing to ${filePath}:`, content)
    // In browser mode, we can't actually write files
    return Promise.resolve()
  },
  
  createTerminal: async (id: string) => {
    console.log(`Mock: Creating terminal ${id}`)
    return true
  },
  
  terminalWrite: async (id: string, data: string) => {
    console.log(`Mock: Writing to terminal ${id}:`, data)
  },
  
  killTerminal: async (id: string) => {
    console.log(`Mock: Killing terminal ${id}`)
  },
  
  onTerminalData: (callback: any) => {
    console.log('Mock: Setting up terminal data listener')
  },
  
  onTerminalExit: (callback: any) => {
    console.log('Mock: Setting up terminal exit listener')
  },
  
  removeAllListeners: () => {
    console.log('Mock: Removing all listeners')
  }
}