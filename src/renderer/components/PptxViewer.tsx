import React from 'react'
import { Presentation } from 'lucide-react'

interface PptxViewerProps {
  filePath: string
}

const PptxViewer: React.FC<PptxViewerProps> = ({ filePath }) => {
  return (
    <div style={{
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      backgroundColor: '#1e1e1e',
      color: '#888',
      padding: '40px'
    }}>
      <Presentation size={64} style={{ marginBottom: '24px', opacity: 0.5 }} />
      <h3 style={{ margin: '0 0 16px 0', color: '#cccccc' }}>PowerPoint Presentation</h3>
      <p style={{ textAlign: 'center', marginBottom: '20px', lineHeight: '1.5' }}>
        PPTX viewing support will be available in a future version.
      </p>
      <div style={{
        background: '#2d2d2d',
        padding: '12px 20px',
        borderRadius: '6px',
        fontSize: '12px',
        fontFamily: 'monospace',
        color: '#999'
      }}>
        File: {filePath}
      </div>
      <p style={{ fontSize: '12px', marginTop: '16px', opacity: 0.7 }}>
        For now, you can open this file with your system's default PowerPoint application.
      </p>
    </div>
  )
}

export default PptxViewer