import { useState, useRef, useEffect, useCallback } from 'react'
import { useCheatsheets } from '../context/CheatsheetContext'
import { readCheatsheet } from '../api/cheatsheets'

interface SearchResult {
  sheet: string
  line: string
  lineNumber: number
}

export function SearchBar({ onClose }: { onClose: () => void }) {
  const { sheets, setActiveSheet } = useCheatsheets()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([])
      return
    }
    setSearching(true)
    const found: SearchResult[] = []
    const lower = q.toLowerCase()

    for (const sheet of sheets) {
      try {
        const content = await readCheatsheet(sheet)
        const lines = content.split('\n')
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].toLowerCase().includes(lower)) {
            found.push({ sheet, line: lines[i].trim(), lineNumber: i + 1 })
            if (found.length >= 50) break
          }
        }
      } catch {
        // skip unreadable sheets
      }
      if (found.length >= 50) break
    }

    setResults(found)
    setSelectedIndex(0)
    setSearching(false)
  }, [sheets])

  useEffect(() => {
    const timer = setTimeout(() => search(query), 200)
    return () => clearTimeout(timer)
  }, [query, search])

  useEffect(() => {
    const el = resultsRef.current?.children[selectedIndex] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const selectResult = useCallback((result: SearchResult) => {
    setActiveSheet(result.sheet)
    onClose()
  }, [setActiveSheet, onClose])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
      e.stopPropagation()
    } else if (e.key === 'ArrowDown') {
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
      e.preventDefault()
    } else if (e.key === 'ArrowUp') {
      setSelectedIndex((i) => Math.max(i - 1, 0))
      e.preventDefault()
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      selectResult(results[selectedIndex])
      e.preventDefault()
    }
  }

  return (
    <div className="search-overlay" onKeyDown={handleKeyDown}>
      <div className="search-bar">
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          placeholder="Search across all cheatsheets..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search cheatsheets"
        />
        {searching && <span className="search-spinner" />}
      </div>
      {results.length > 0 && (
        <div className="search-results" ref={resultsRef}>
          {results.map((r, i) => (
            <button
              key={`${r.sheet}-${r.lineNumber}`}
              className={`search-result${i === selectedIndex ? ' search-result--selected' : ''}`}
              onClick={() => selectResult(r)}
              type="button"
            >
              <span className="search-result-sheet">{r.sheet.replace(/\.md$/, '')}</span>
              <span className="search-result-line">{r.line}</span>
            </button>
          ))}
        </div>
      )}
      {query.length >= 2 && !searching && results.length === 0 && (
        <div className="search-empty">No results found</div>
      )}
    </div>
  )
}
