import { useRef, useEffect, useMemo, memo } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

interface CheatsheetViewerProps {
  content: string
  activeSheet: string
}

const plugins = {
  remark: [remarkGfm],
  rehype: [rehypeHighlight],
}

export const CheatsheetViewer = memo(function CheatsheetViewer({ content, activeSheet }: CheatsheetViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    containerRef.current?.scrollTo(0, 0)
  }, [activeSheet])

  const rendered = useMemo(
    () => (
      <Markdown remarkPlugins={plugins.remark} rehypePlugins={plugins.rehype}>
        {content}
      </Markdown>
    ),
    [content],
  )

  return (
    <div className="app-content cheatsheet-viewer" ref={containerRef}>
      {rendered}
    </div>
  )
})
