import { useState, useCallback, useEffect, useMemo } from 'react'
import { CheatsheetProvider, useCheatsheets, INDEX_TAB } from './context/CheatsheetContext'
import { ErrorMessage } from './components/ErrorMessage'
import { EmptyState } from './components/EmptyState'
import { Loading } from './components/Loading'
import { TabBar } from './components/TabBar'
import { CheatsheetViewer } from './components/CheatsheetViewer'
import { IndexPage } from './components/IndexPage'
import { SettingsPanel } from './components/SettingsPanel'
import { SearchBar } from './components/SearchBar'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useTheme } from './hooks/useTheme'
import { useKeyboardNav } from './hooks/useKeyboardNav'
import './App.css'
import './styles/markdown.css'
import './styles/themes.css'

function SettingsPanelWrapper({ onClose }: { onClose: () => void }) {
  const { refresh } = useCheatsheets()
  return <SettingsPanel onClose={onClose} onDirChange={refresh} />
}

function MainContent() {
  const { sheets, activeSheet, activeContent, loading, error, refresh, setActiveSheet } = useCheatsheets()
  const allTabs = useMemo(() => [INDEX_TAB, ...sheets], [sheets])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={refresh} />
  if (sheets.length === 0) return <EmptyState />

  return (
    <>
      <TabBar sheets={allTabs} activeSheet={activeSheet} onSelect={setActiveSheet} />
      {activeSheet === INDEX_TAB ? (
        <IndexPage sheets={sheets} onSelect={setActiveSheet} />
      ) : (
        activeContent && activeSheet && (
          <CheatsheetViewer content={activeContent} activeSheet={activeSheet} />
        )
      )}
    </>
  )
}

function AppShell() {
  const [showSettings, setShowSettings] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const { sheets, activeSheet, setActiveSheet } = useCheatsheets()
  const allTabs = useMemo(() => [INDEX_TAB, ...sheets], [sheets])

  const toggleSettings = useCallback(() => setShowSettings((v) => !v), [])

  useKeyboardNav({
    sheets: allTabs,
    activeSheet,
    onSelect: setActiveSheet,
    onToggleSettings: toggleSettings,
    showSettings,
  })

  // Ctrl/Cmd+K or / to open search
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showSearch || showSettings) return
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault()
        setShowSearch(true)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [showSearch, showSettings])

  return (
    <div className="app-shell">
      <header className="app-header">
        <span>cheat-key</span>
        <button
          className="settings-toggle"
          onClick={toggleSettings}
          title="Settings"
          type="button"
          aria-label="Settings"
        >
          &#9881;
        </button>
      </header>
      {showSettings ? (
        <SettingsPanelWrapper onClose={() => setShowSettings(false)} />
      ) : (
        <MainContent />
      )}
      {showSearch && <SearchBar onClose={() => setShowSearch(false)} />}
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <CheatsheetProvider>
        <ThemeLoader />
        <AppShell />
      </CheatsheetProvider>
    </ErrorBoundary>
  )
}

function ThemeLoader() {
  useTheme()
  return null
}

export default App
