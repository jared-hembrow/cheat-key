import { CheatsheetProvider, useCheatsheets } from './context/CheatsheetContext'
import { ErrorMessage } from './components/ErrorMessage'
import { EmptyState } from './components/EmptyState'
import { Loading } from './components/Loading'
import { TabBar } from './components/TabBar'
import { CheatsheetViewer } from './components/CheatsheetViewer'
import './App.css'
import './styles/markdown.css'

function AppContent() {
  const { sheets, activeSheet, activeContent, loading, error, refresh, setActiveSheet } = useCheatsheets()

  if (loading) {
    return <Loading />
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={refresh} />
  }

  if (sheets.length === 0) {
    return <EmptyState />
  }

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
  return (
    <CheatsheetProvider>
      <div className="app-shell">
        <header className="app-header">
          <span>cheat-key</span>
        </header>
        <AppContent />
      </div>
    </CheatsheetProvider>
  )
}

export default App
