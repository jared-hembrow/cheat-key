import { useRef, useState, useEffect, useCallback } from 'react'
import { Tab } from './Tab'

interface TabBarProps {
  sheets: string[]
  activeSheet: string | null
  onSelect: (name: string) => void
}

export function TabBar({ sheets, activeSheet, onSelect }: TabBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollIndicators = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    updateScrollIndicators()
    el.addEventListener('scroll', updateScrollIndicators, { passive: true })
    const ro = new ResizeObserver(updateScrollIndicators)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', updateScrollIndicators)
      ro.disconnect()
    }
  }, [updateScrollIndicators, sheets])

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const amount = el.clientWidth * 0.6
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <nav className="tab-bar" role="tablist">
      {canScrollLeft && (
        <button className="tab-bar-scroll tab-bar-scroll--left" onClick={() => scroll('left')} aria-label="Scroll tabs left">
          ‹
        </button>
      )}
      <div className="tab-bar-scroll-area" ref={scrollRef}>
        {sheets.map((name) => (
          <Tab
            key={name}
            name={name}
            active={name === activeSheet}
            onClick={() => onSelect(name)}
          />
        ))}
      </div>
      {canScrollRight && (
        <button className="tab-bar-scroll tab-bar-scroll--right" onClick={() => scroll('right')} aria-label="Scroll tabs right">
          ›
        </button>
      )}
    </nav>
  )
}
