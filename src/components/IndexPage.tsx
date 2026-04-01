interface IndexPageProps {
  sheets: string[]
  onSelect: (name: string) => void
}

export function IndexPage({ sheets, onSelect }: IndexPageProps) {
  return (
    <div className="index-page">
      <h2 className="index-heading">Cheatsheets</h2>
      <ul className="index-list">
        {sheets.map((sheet) => (
          <li key={sheet}>
            <button
              className="index-item"
              onClick={() => onSelect(sheet)}
            >
              {sheet.replace(/\.md$/i, '')}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
