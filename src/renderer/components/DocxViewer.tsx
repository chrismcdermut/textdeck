import React, { useEffect, useState } from 'react'
import mammoth from 'mammoth'
import { FileText } from 'lucide-react'

interface DocxViewerProps {
  content: string
}

const DocxViewer: React.FC<DocxViewerProps> = ({ content }) => {
  const [html, setHtml] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const convertDocx = async () => {
      setLoading(true)
      setError(null)

      try {
        // For now, we'll show a placeholder since DOCX editing is complex
        // In a full implementation, you'd use mammoth.js with proper file handling
        setHtml(`
          <div style="padding: 20px; text-align: center; color: #888;">
            <div style="margin-bottom: 16px;">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h12V4H6zm2 2h8v2H8V6zm0 4h8v2H8v-2zm0 4h5v2H8v-2z"/>
              </svg>
            </div>
            <h3>DOCX Document</h3>
            <p>DOCX editing support will be available in a future version.</p>
            <p>For now, you can view and edit the raw content.</p>
            <div style="margin-top: 20px; text-align: left; background: #2d2d2d; padding: 16px; border-radius: 6px; font-family: monospace; font-size: 12px; max-height: 300px; overflow-y: auto;">
              ${content.substring(0, 1000)}${content.length > 1000 ? '...' : ''}
            </div>
          </div>
        `)
      } catch (err) {
        setError('Failed to process DOCX file')
        console.error('DOCX processing error:', err)
      } finally {
        setLoading(false)
      }
    }

    convertDocx()
  }, [content])

  if (loading) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#888'
      }}>
        Loading DOCX...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        color: '#ff6b6b'
      }}>
        <FileText size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <div>{error}</div>
      </div>
    )
  }

  return (
    <div style={{
      height: '100%',
      backgroundColor: '#1e1e1e',
      color: '#cccccc',
      overflowY: 'auto'
    }}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export default DocxViewer