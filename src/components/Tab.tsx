interface TabProps {
  name: string
  active: boolean
  onClick: () => void
}

export function Tab({ name, active, onClick }: TabProps) {
  const label = name.replace(/\.md$/i, '')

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
}
