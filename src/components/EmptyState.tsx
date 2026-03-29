import { useCheatsheets } from '../context/CheatsheetContext'

export function EmptyState() {
  const { cheatsheetDir } = useCheatsheets()

  return (
    <div className="empty-state">
      <h2>No cheatsheets found</h2>
      <p>
        Add <code>.md</code> files to your cheatsheet directory to get started:
      </p>
      {cheatsheetDir && <code className="empty-state-path">{cheatsheetDir}</code>}
    </div>
  )
}
