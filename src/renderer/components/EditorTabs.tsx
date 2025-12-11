import React, { useState } from 'react'
import Editor from '@monaco-editor/react'
import { X, Save, FileText, FileX } from 'lucide-react'
import { EditorTab } from '../types'
import MarkdownViewer from './MarkdownViewer'
import DocxViewer from './DocxViewer'
import PptxViewer from './PptxViewer'

interface EditorTabsProps {
  tabs: EditorTab[]
  activeTabId: string | null
  onTabSelect: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onTabSave: (tabId: string) => void
  onTabContentChange: (tabId: string, content: string) => void
}

const EditorTabs: React.FC<EditorTabsProps> = ({
  tabs,
  activeTabId,
  onTabSelect,
  onTabClose,
  onTabSave,
  onTabContentChange
}) => {
  const [splitView, setSplitView] = useState<{enabled: boolean, ratio: number}>({
    enabled: false,
    ratio: 0.5
  })

  const activeTab = tabs.find(tab => tab.id === activeTabId)

  const handleEditorChange = (value: string | undefined) => {
    if (activeTab && value !== undefined) {
      onTabContentChange(activeTab.id, value)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      if (activeTab) {
        onTabSave(activeTab.id)
      }
    }
  }

  const toggleSplitView = () => {
    setSplitView(prev => ({ ...prev, enabled: !prev.enabled }))
  }

  const renderEditor = (tab: EditorTab, width?: string) => {
    if (tab.fileType === 'markdown') {
      return (
        <div style={{ display: 'flex', height: '100%', width: width || '100%' }}>
          {splitView.enabled ? (
            <>
              <div style={{ width: '50%', borderRight: '1px solid #3e3e3e' }}>
                <Editor
                  height="100%"
                  language="markdown"
                  value={tab.content}
                  onChange={handleEditorChange}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false
                  }}
                />
              </div>
              <div style={{ width: '50%' }}>
                <MarkdownViewer content={tab.content} />
              </div>
            </>
          ) : (
            <Editor
              height="100%"
              language="markdown"
              value={tab.content}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                wordWrap: 'on',
                lineNumbers: 'on',
                scrollBeyondLastLine: false
              }}
            />
          )}
        </div>
      )
    } else if (tab.fileType === 'docx') {
      return <DocxViewer content={tab.content} />
    } else if (tab.fileType === 'pptx') {
      return <PptxViewer filePath={tab.filePath} />
    } else {
      return (
        <Editor
          height="100%"
          language="plaintext"
          value={tab.content}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            wordWrap: 'on',
            lineNumbers: 'on',
            scrollBeyondLastLine: false
          }}
        />
      )
    }
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }} onKeyDown={handleKeyDown}>
      {/* Tab Bar */}
      <div style={{
        display: 'flex',
        backgroundColor: '#2d2d2d',
        borderBottom: '1px solid #3e3e3e',
        minHeight: '35px',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', flex: 1, overflowX: 'auto' }}>
          {tabs.map(tab => (
            <div
              key={tab.id}
              onClick={() => onTabSelect(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 12px',
                backgroundColor: tab.id === activeTabId ? '#1e1e1e' : 'transparent',
                borderRight: '1px solid #3e3e3e',
                cursor: 'pointer',
                fontSize: '13px',
                minWidth: '120px',
                maxWidth: '200px'
              }}
            >
              <FileText size={14} color="#599eff" style={{ marginRight: '6px' }} />
              <span style={{ 
                flex: 1, 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'nowrap',
                color: tab.isDirty ? '#ff9500' : '#cccccc'
              }}>
                {tab.title}{tab.isDirty ? ' •' : ''}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (tab.isDirty) {
                    onTabSave(tab.id)
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: tab.isDirty ? '#ff9500' : 'transparent',
                  cursor: tab.isDirty ? 'pointer' : 'default',
                  padding: '2px',
                  marginRight: '4px'
                }}
              >
                <Save size={12} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onTabClose(tab.id)
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#999',
                  cursor: 'pointer',
                  padding: '2px'
                }}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>

        {/* Editor Controls */}
        {activeTab?.fileType === 'markdown' && (
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px' }}>
            <button
              onClick={toggleSplitView}
              style={{
                background: splitView.enabled ? '#007acc' : 'none',
                border: '1px solid #555',
                color: '#fff',
                padding: '4px 8px',
                borderRadius: '3px',
                cursor: 'pointer',
                fontSize: '11px'
              }}
            >
              Split View
            </button>
          </div>
        )}
      </div>

      {/* Editor Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {activeTab ? (
          renderEditor(activeTab)
        ) : (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            color: '#888',
            fontSize: '14px'
          }}>
            <FileX size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <div>No file open</div>
            <div style={{ fontSize: '12px', marginTop: '8px' }}>
              Select a file from the file tree to start editing
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EditorTabs