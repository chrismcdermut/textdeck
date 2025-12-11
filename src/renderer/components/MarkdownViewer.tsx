import React, { useEffect, useState } from 'react'
import { remark } from 'remark'
import remarkHtml from 'remark-html'

interface MarkdownViewerProps {
  content: string
}

const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ content }) => {
  const [html, setHtml] = useState<string>('')

  useEffect(() => {
    const processMarkdown = async () => {
      try {
        const result = await remark()
          .use(remarkHtml, { sanitize: false })
          .process(content)
        setHtml(String(result))
      } catch (error) {
        console.error('Failed to process markdown:', error)
        setHtml('<p>Error rendering markdown</p>')
      }
    }

    processMarkdown()
  }, [content])

  return (
    <div style={{
      height: '100%',
      padding: '20px',
      backgroundColor: '#1e1e1e',
      color: '#cccccc',
      overflowY: 'auto',
      fontSize: '14px',
      lineHeight: '1.6'
    }}>
      <div
        dangerouslySetInnerHTML={{ __html: html }}
        style={{
          maxWidth: 'none'
        }}
      />
      
      <style jsx>{`
        div :global(h1) { 
          color: #ffffff; 
          font-size: 2em; 
          margin-bottom: 0.5em; 
          border-bottom: 2px solid #3e3e3e;
          padding-bottom: 0.3em;
        }
        div :global(h2) { 
          color: #ffffff; 
          font-size: 1.5em; 
          margin-bottom: 0.4em; 
          border-bottom: 1px solid #3e3e3e;
          padding-bottom: 0.2em;
        }
        div :global(h3) { 
          color: #ffffff; 
          font-size: 1.25em; 
          margin-bottom: 0.3em; 
        }
        div :global(h4), div :global(h5), div :global(h6) { 
          color: #ffffff; 
          margin-bottom: 0.2em; 
        }
        div :global(p) { 
          margin-bottom: 1em; 
        }
        div :global(code) { 
          background-color: #2d2d2d; 
          color: #f8f8f2; 
          padding: 2px 4px; 
          border-radius: 3px;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        }
        div :global(pre) { 
          background-color: #2d2d2d; 
          color: #f8f8f2; 
          padding: 16px; 
          border-radius: 6px; 
          overflow-x: auto;
          margin: 1em 0;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        }
        div :global(pre code) { 
          background: none; 
          padding: 0; 
        }
        div :global(blockquote) { 
          border-left: 4px solid #555; 
          margin: 1em 0; 
          padding-left: 16px; 
          color: #999;
        }
        div :global(ul), div :global(ol) { 
          margin: 1em 0; 
          padding-left: 2em; 
        }
        div :global(li) { 
          margin-bottom: 0.5em; 
        }
        div :global(a) { 
          color: #4fc3f7; 
          text-decoration: none; 
        }
        div :global(a:hover) { 
          text-decoration: underline; 
        }
        div :global(table) { 
          border-collapse: collapse; 
          width: 100%; 
          margin: 1em 0; 
        }
        div :global(th), div :global(td) { 
          border: 1px solid #3e3e3e; 
          padding: 8px 12px; 
          text-align: left; 
        }
        div :global(th) { 
          background-color: #2d2d2d; 
          color: #ffffff; 
          font-weight: 600; 
        }
        div :global(hr) { 
          border: none; 
          border-top: 1px solid #3e3e3e; 
          margin: 2em 0; 
        }
      `}</style>
    </div>
  )
}

export default MarkdownViewer