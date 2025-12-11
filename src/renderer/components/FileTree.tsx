import React, { useState, useEffect } from 'react'
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react'
import { FileSystemItem } from '../types'
import { mockElectronAPI } from '../utils/mockElectronAPI'

// Detect if running in Electron or browser
const isElectron = typeof window !== 'undefined' && window.electronAPI
const api = isElectron ? window.electronAPI : mockElectronAPI

interface FileTreeProps {
  onFileSelect: (filePath: string) => void
}

interface TreeNode extends FileSystemItem {
  children?: TreeNode[]
  isExpanded?: boolean
  depth: number
}

const FileTree: React.FC<FileTreeProps> = ({ onFileSelect }) => {
  const [rootItems, setRootItems] = useState<TreeNode[]>([])
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadDirectory('')
  }, [])

  const loadDirectory = async (dirPath: string = '') => {
    try {
      const items = await api.readDirectory(dirPath)
      const treeNodes: TreeNode[] = items.map(item => ({
        ...item,
        depth: dirPath.split('/').filter(p => p).length,
        isExpanded: expandedDirs.has(item.path)
      }))

      if (dirPath === '') {
        setRootItems(treeNodes)
      } else {
        // Update the tree with loaded children
        setRootItems(prev => updateTreeWithChildren(prev, dirPath, treeNodes))
      }
    } catch (error) {
      console.error('Failed to load directory:', error)
    }
  }

  const updateTreeWithChildren = (nodes: TreeNode[], targetPath: string, children: TreeNode[]): TreeNode[] => {
    return nodes.map(node => {
      if (node.path === targetPath) {
        return { ...node, children, isExpanded: true }
      } else if (node.children) {
        return { ...node, children: updateTreeWithChildren(node.children, targetPath, children) }
      }
      return node
    })
  }

  const toggleDirectory = async (dirPath: string) => {
    const isExpanded = expandedDirs.has(dirPath)
    
    if (isExpanded) {
      setExpandedDirs(prev => {
        const next = new Set(prev)
        next.delete(dirPath)
        return next
      })
      // Remove children from tree
      setRootItems(prev => removeChildren(prev, dirPath))
    } else {
      setExpandedDirs(prev => new Set(prev).add(dirPath))
      await loadDirectory(dirPath)
    }
  }

  const removeChildren = (nodes: TreeNode[], targetPath: string): TreeNode[] => {
    return nodes.map(node => {
      if (node.path === targetPath) {
        return { ...node, children: undefined, isExpanded: false }
      } else if (node.children) {
        return { ...node, children: removeChildren(node.children, targetPath) }
      }
      return node
    })
  }

  const renderTreeNode = (node: TreeNode): React.ReactNode => {
    const isExpanded = expandedDirs.has(node.path)
    const hasChildren = node.isDirectory

    return (
      <div key={node.path}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '4px 8px',
            paddingLeft: `${8 + node.depth * 16}px`,
            cursor: 'pointer',
            fontSize: '13px',
            userSelect: 'none',
            ':hover': { backgroundColor: '#2a2a2a' }
          }}
          onClick={() => {
            if (node.isDirectory) {
              toggleDirectory(node.path)
            } else {
              onFileSelect(node.path)
            }
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2a2a'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
        >
          {hasChildren && (
            <div style={{ marginRight: '4px', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isExpanded ? (
                <ChevronDown size={12} color="#999" />
              ) : (
                <ChevronRight size={12} color="#999" />
              )}
            </div>
          )}
          
          <div style={{ marginRight: '6px', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {node.isDirectory ? (
              isExpanded ? (
                <FolderOpen size={14} color="#dcb67a" />
              ) : (
                <Folder size={14} color="#dcb67a" />
              )
            ) : (
              <File size={14} color="#599eff" />
            )}
          </div>
          
          <span style={{ color: '#cccccc' }}>{node.name}</span>
        </div>
        
        {node.children && node.children.map(child => renderTreeNode(child))}
      </div>
    )
  }

  return (
    <div style={{ 
      height: '100%', 
      overflowY: 'auto',
      backgroundColor: '#252526',
      borderRight: '1px solid #3e3e3e'
    }}>
      <div style={{
        padding: '12px 16px',
        fontSize: '11px',
        fontWeight: 600,
        color: '#999',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        borderBottom: '1px solid #3e3e3e'
      }}>
        Files
      </div>
      
      <div style={{ padding: '8px 0' }}>
        {rootItems.length === 0 ? (
          <div style={{ 
            padding: '16px', 
            fontSize: '12px', 
            color: '#888',
            textAlign: 'center'
          }}>
            No files in workspace
          </div>
        ) : (
          rootItems.map(renderTreeNode)
        )}
      </div>
    </div>
  )
}

export default FileTree