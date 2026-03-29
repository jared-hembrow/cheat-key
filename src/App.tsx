import { useState } from 'react'
import { CheatsheetProvider, useCheatsheets } from './context/CheatsheetContext'
import { ErrorMessage } from './components/ErrorMessage'
import { EmptyState } from './components/EmptyState'
import { Loading } from './components/Loading'
import { TabBar } from './components/TabBar'
import { CheatsheetViewer } from './components/CheatsheetViewer'
import { SettingsPanel } from './components/SettingsPanel'
import { useTheme } from './hooks/useTheme'
import './App.css'
import './styles/markdown.css'
import './styles/themes.css'

function SettingsPanelWrapper({ onClose }: { onClose: () => void }) {
  const { refresh } = useCheatsheets()
  return <SettingsPanel onClose={onClose} onDirChange={refresh} />
}

function MainContent() {
  const { sheets, activeSheet, activeContent, loading, error, refresh, setActiveSheet } = useCheatsheets()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={refresh} />
  if (sheets.length === 0) return <EmptyState />

  return (
    <>
      <TabBar sheets={sheets} activeSheet={activeSheet} onSelect={setActiveSheet} />
      {activeContent && activeSheet && (
        <CheatsheetViewer content={activeContent} activeSheet={activeSheet} />
      )}
    </>
  )
}

function App() {
  const [showSettings, setShowSettings] = useState(false)

  return (
    <CheatsheetProvider>
      <ThemeLoader />
      <div className="app-shell">
        <header className="app-header">
          <span>cheat-key</span>
          <button
            className="settings-toggle"
            onClick={() => setShowSettings((v) => !v)}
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
      </div>
    </CheatsheetProvider>
  )
}

function ThemeLoader() {
  useTheme()
  return null
}

export default App
