import { memo } from 'react'
import { INDEX_TAB } from '../context/CheatsheetContext'

interface TabProps {
  name: string
  active: boolean
  onClick: () => void
}

export const Tab = memo(function Tab({ name, active, onClick }: TabProps) {
  const label = name === INDEX_TAB ? 'Index' : name.replace(/\.md$/i, '')

  return (
    <button
      className={`tab${active ? ' tab--active' : ''}`}
      onClick={onClick}
      role="tab"
      aria-selected={active}
      title={label}
    >
      <span className="tab-label">{label}</span>
    </button>
  )
})
