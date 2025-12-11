import React, { useEffect, useRef, useState } from 'react'
import { Plus, X, Terminal as TerminalIcon, Settings } from 'lucide-react'
import { mockElectronAPI } from '../utils/mockElectronAPI'

// Detect if running in Electron or browser
const isElectron = typeof window !== 'undefined' && window.electronAPI
const api = isElectron ? window.electronAPI : mockElectronAPI

interface TerminalSession {
  id: string
  title: string
  isActive: boolean
}

const Terminal: React.FC = () => {
  const [sessions, setSessions] = useState<TerminalSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const terminalRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const ptyProcesses = useRef<Map<string, any>>(new Map())

  useEffect(() => {
    // Create initial terminal session
    createNewSession()

    return () => {
      // Cleanup all terminals on unmount
      sessions.forEach(session => {
        api.killTerminal(session.id)
      })
    }
  }, [])

  const createNewSession = async () => {
    const sessionId = Date.now().toString()
    const newSession: TerminalSession = {
      id: sessionId,
      title: `Terminal ${sessions.length + 1}`,
      isActive: true
    }

    setSessions(prev => {
      const updated = prev.map(s => ({ ...s, isActive: false }))
      return [...updated, newSession]
    })
    setActiveSessionId(sessionId)

    // Create terminal process
    try {
      await api.createTerminal(sessionId)
    } catch (error) {
      console.error('Failed to create terminal:', error)
    }
  }

  const closeSession = (sessionId: string) => {
    api.killTerminal(sessionId)
    
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== sessionId)
      if (sessionId === activeSessionId && filtered.length > 0) {
        setActiveSessionId(filtered[0].id)
        // Update active status
        return filtered.map((s, i) => ({ ...s, isActive: i === 0 }))
      }
      return filtered
    })

    if (sessionId === activeSessionId) {
      setActiveSessionId(null)
    }
  }

  const switchSession = (sessionId: string) => {
    setSessions(prev => prev.map(s => ({ ...s, isActive: s.id === sessionId })))
    setActiveSessionId(sessionId)
  }

  const TerminalPanel = ({ session }: { session: TerminalSession }) => {
    const terminalRef = useRef<HTMLDivElement>(null)
    const [terminalInstance, setTerminalInstance] = useState<any>(null)

    useEffect(() => {
      let term: any = null

      const initTerminal = async () => {
        // In a real implementation, you would use xterm.js here
        // For now, we'll create a simple terminal simulation
        if (!terminalRef.current) return

        const terminalDiv = terminalRef.current
        terminalDiv.style.fontFamily = 'Monaco, Menlo, "Courier New", monospace'
        terminalDiv.style.fontSize = '13px'
        terminalDiv.style.lineHeight = '1.2'
        terminalDiv.style.color = '#ffffff'
        terminalDiv.style.padding = '16px'
        terminalDiv.style.height = '100%'
        terminalDiv.style.overflow = 'auto'
        
        // Add welcome message
        const welcomeMsg = document.createElement('div')
        welcomeMsg.innerHTML = `
          <div style="color: #4fc3f7; margin-bottom: 8px;">
            🚀 TextDeck Terminal - Sandboxed Environment
          </div>
          <div style="color: #888; font-size: 11px; margin-bottom: 16px;">
            This terminal is restricted to the TextDeck workspace directory.
          </div>
          <div style="color: #888; font-size: 11px; margin-bottom: 16px;">
            Ready for Claude Code and other CLI tools!
          </div>
        `
        terminalDiv.appendChild(welcomeMsg)

        // Add command prompt
        const createPrompt = () => {
          const promptLine = document.createElement('div')
          promptLine.style.display = 'flex'
          promptLine.style.alignItems = 'center'
          promptLine.style.marginTop = '8px'
          
          const promptSymbol = document.createElement('span')
          promptSymbol.textContent = '$ '
          promptSymbol.style.color = '#4fc3f7'
          promptSymbol.style.marginRight = '8px'
          
          const input = document.createElement('input')
          input.type = 'text'
          input.style.background = 'transparent'
          input.style.border = 'none'
          input.style.outline = 'none'
          input.style.color = '#ffffff'
          input.style.fontFamily = 'inherit'
          input.style.fontSize = 'inherit'
          input.style.flex = '1'
          
          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              const command = input.value.trim()
              if (command) {
                handleCommand(command, promptLine)
              }
              input.value = ''
            }
          })
          
          promptLine.appendChild(promptSymbol)
          promptLine.appendChild(input)
          terminalDiv.appendChild(promptLine)
          input.focus()
          
          return input
        }

        const handleCommand = (command: string, promptElement: HTMLElement) => {
          // Disable the current input
          const input = promptElement.querySelector('input') as HTMLInputElement
          if (input) {
            input.disabled = true
            input.style.color = '#888'
          }

          // Add command output
          const output = document.createElement('div')
          output.style.marginTop = '4px'
          output.style.marginBottom = '8px'
          output.style.marginLeft = '16px'
          
          // Simulate command responses
          if (command === 'help') {
            output.innerHTML = `
              <div style="color: #4fc3f7;">Available commands:</div>
              <div style="margin-left: 16px; margin-top: 4px;">
                <div>help - Show this help message</div>
                <div>ls - List files in current directory</div>
                <div>pwd - Show current directory</div>
                <div>clear - Clear terminal</div>
                <div>claude - Start Claude Code (when installed)</div>
              </div>
            `
          } else if (command === 'ls') {
            output.innerHTML = `
              <div style="color: #dcb67a;">example.md</div>
              <div style="color: #dcb67a;">notes.txt</div>
              <div style="color: #4fc3f7;">documents/</div>
            `
          } else if (command === 'pwd') {
            output.innerHTML = `<div style="color: #888;">/workspace</div>`
          } else if (command === 'clear') {
            terminalDiv.innerHTML = ''
            createPrompt()
            return
          } else if (command === 'claude') {
            output.innerHTML = `<div style="color: #ff9500;">Claude Code not yet installed. Please install it first.</div>`
          } else {
            output.innerHTML = `<div style="color: #ff6b6b;">Command not found: ${command}</div>`
          }
          
          terminalDiv.insertBefore(output, promptElement.nextSibling)
          
          // Create new prompt
          createPrompt()
          
          // Scroll to bottom
          terminalDiv.scrollTop = terminalDiv.scrollHeight
        }

        createPrompt()
      }

      initTerminal()

      return () => {
        if (term) {
          term.dispose()
        }
      }
    }, [session.id])

    return (
      <div
        ref={terminalRef}
        style={{
          height: '100%',
          backgroundColor: '#0c0c0c',
          display: session.isActive ? 'block' : 'none'
        }}
      />
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Terminal Tab Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        borderBottom: '1px solid #3e3e3e',
        minHeight: '35px',
        padding: '0 8px'
      }}>
        <div style={{ display: 'flex', flex: 1, overflowX: 'auto' }}>
          {sessions.map(session => (
            <div
              key={session.id}
              onClick={() => switchSession(session.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '6px 12px',
                backgroundColor: session.isActive ? '#0c0c0c' : 'transparent',
                borderRight: '1px solid #3e3e3e',
                cursor: 'pointer',
                fontSize: '12px',
                minWidth: '80px'
              }}
            >
              <TerminalIcon size={12} color="#4fc3f7" style={{ marginRight: '6px' }} />
              <span style={{ color: '#cccccc', marginRight: '6px' }}>
                {session.title}
              </span>
              {sessions.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    closeSession(session.id)
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#999',
                    cursor: 'pointer',
                    padding: '2px'
                  }}
                >
                  <X size={10} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            onClick={createNewSession}
            style={{
              background: 'none',
              border: '1px solid #555',
              color: '#fff',
              padding: '4px 6px',
              borderRadius: '3px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Plus size={12} />
          </button>
          
          <button
            style={{
              background: 'none',
              border: '1px solid #555',
              color: '#fff',
              padding: '4px 6px',
              borderRadius: '3px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Settings size={12} />
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      <div style={{ flex: 1, position: 'relative' }}>
        {sessions.length === 0 ? (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            color: '#888',
            backgroundColor: '#0c0c0c'
          }}>
            <TerminalIcon size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <div>No terminal sessions</div>
            <button
              onClick={createNewSession}
              style={{
                marginTop: '16px',
                background: '#007acc',
                border: 'none',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Create Terminal
            </button>
          </div>
        ) : (
          sessions.map(session => (
            <TerminalPanel key={session.id} session={session} />
          ))
        )}
      </div>
    </div>
  )
}

export default Terminal