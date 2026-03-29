import { useRef, useEffect } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

interface CheatsheetViewerProps {
  content: string
  activeSheet: string
}

export function CheatsheetViewer({ content, activeSheet }: CheatsheetViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    containerRef.current?.scrollTo(0, 0)
  }, [activeSheet])

  return (
    <div className="app-content cheatsheet-viewer" ref={containerRef}>
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {content}
      </Markdown>
    </div>
  )
}
