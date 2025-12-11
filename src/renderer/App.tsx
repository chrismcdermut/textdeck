import React, { useState, useEffect } from 'react'
import SplitPane from 'react-split-pane'
import FileTree from './components/FileTree'
import EditorTabs from './components/EditorTabs'
import Terminal from './components/Terminal'
import { EditorTab, AppLayout } from './types'
import { mockElectronAPI } from './utils/mockElectronAPI'

// Detect if running in Electron or browser
const isElectron = typeof window !== 'undefined' && window.electronAPI
const api = isElectron ? window.electronAPI : mockElectronAPI

const App: React.FC = () => {
  const [layout, setLayout] = useState<AppLayout>({
    leftPanelWidth: 250,
    rightPanelWidth: 400,
    showLeftPanel: true,
    showRightPanel: true
  })

  const [tabs, setTabs] = useState<EditorTab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)

  const openFile = async (filePath: string) => {
    try {
      const content = await api.readFile(filePath)
      const fileName = filePath.split('/').pop() || 'Untitled'
      const fileExtension = fileName.split('.').pop()?.toLowerCase()
      
      let fileType: EditorTab['fileType'] = 'text'
      if (fileExtension === 'md') fileType = 'markdown'
      else if (fileExtension === 'docx') fileType = 'docx'
      else if (fileExtension === 'pptx') fileType = 'pptx'

      const existingTab = tabs.find(tab => tab.filePath === filePath)
      if (existingTab) {
        setActiveTabId(existingTab.id)
        return
      }

      const newTab: EditorTab = {
        id: Date.now().toString(),
        title: fileName,
        filePath,
        content,
        isDirty: false,
        fileType
      }

      setTabs(prev => [...prev, newTab])
      setActiveTabId(newTab.id)
    } catch (error) {
      console.error('Failed to open file:', error)
    }
  }

  const closeTab = (tabId: string) => {
    setTabs(prev => prev.filter(tab => tab.id !== tabId))
    if (activeTabId === tabId) {
      const remainingTabs = tabs.filter(tab => tab.id !== tabId)
      setActiveTabId(remainingTabs.length > 0 ? remainingTabs[0].id : null)
    }
  }

  const saveTab = async (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId)
    if (!tab) return

    try {
      await api.writeFile(tab.filePath, tab.content)
      setTabs(prev => prev.map(t => 
        t.id === tabId ? { ...t, isDirty: false } : t
      ))
    } catch (error) {
      console.error('Failed to save file:', error)
    }
  }

  const updateTabContent = (tabId: string, content: string) => {
    setTabs(prev => prev.map(tab => 
      tab.id === tabId ? { ...tab, content, isDirty: true } : tab
    ))
  }

  const toggleLeftPanel = () => {
    setLayout(prev => ({ ...prev, showLeftPanel: !prev.showLeftPanel }))
  }

  const toggleRightPanel = () => {
    setLayout(prev => ({ ...prev, showRightPanel: !prev.showRightPanel }))
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        height: '40px', 
        backgroundColor: '#2d2d2d', 
        display: 'flex', 
        alignItems: 'center',
        padding: '0 16px',
        borderBottom: '1px solid #3e3e3e'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 600 }}>TextDeck</div>
        {!isElectron && (
          <div style={{ 
            marginLeft: '12px', 
            backgroundColor: '#ff9500', 
            color: '#000',
            padding: '2px 6px',
            borderRadius: '3px',
            fontSize: '10px',
            fontWeight: 600
          }}>
            DEMO MODE
          </div>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button 
            onClick={toggleLeftPanel}
            style={{
              background: 'none',
              border: '1px solid #555',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Files
          </button>
          <button 
            onClick={toggleRightPanel}
            style={{
              background: 'none',
              border: '1px solid #555',
              color: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Terminal
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex' }}>
        <SplitPane 
          split="vertical" 
          minSize={layout.showLeftPanel ? 200 : 0}
          maxSize={layout.showLeftPanel ? 400 : 0}
          defaultSize={layout.showLeftPanel ? layout.leftPanelWidth : 0}
          onChange={(size) => setLayout(prev => ({ ...prev, leftPanelWidth: size }))}
        >
          <div style={{ 
            display: layout.showLeftPanel ? 'block' : 'none',
            height: '100%',
            backgroundColor: '#252526'
          }}>
            <FileTree onFileSelect={openFile} />
          </div>

          <SplitPane 
            split="vertical" 
            primary="second"
            minSize={layout.showRightPanel ? 300 : 0}
            maxSize={layout.showRightPanel ? 600 : 0}
            defaultSize={layout.showRightPanel ? layout.rightPanelWidth : 0}
            onChange={(size) => setLayout(prev => ({ ...prev, rightPanelWidth: size }))}
          >
            <div style={{ height: '100%', backgroundColor: '#1e1e1e' }}>
              <EditorTabs
                tabs={tabs}
                activeTabId={activeTabId}
                onTabSelect={setActiveTabId}
                onTabClose={closeTab}
                onTabSave={saveTab}
                onTabContentChange={updateTabContent}
              />
            </div>

            <div style={{ 
              display: layout.showRightPanel ? 'block' : 'none',
              height: '100%',
              backgroundColor: '#0c0c0c'
            }}>
              <Terminal />
            </div>
          </SplitPane>
        </SplitPane>
      </div>
    </div>
  )
}

export default App