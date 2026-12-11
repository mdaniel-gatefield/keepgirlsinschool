import { useEffect, useId, useRef, useState } from 'react'
import './PositionPicker.css'

/*
 * A text field with a styled suggestion list (an ARIA combobox). People can
 * pick a position or type their own; typing filters the list.
 * Keys: ↓/↑ move, Enter picks, Escape closes.
 */
export default function PositionPicker({ id, value, onChange, options, placeholder, maxLength }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const root = useRef(null)
  const listId = useId()

  const query = value.trim().toLowerCase()
  const exact = options.some((o) => o.toLowerCase() === query)
  // Show everything when empty or when an option is already chosen
  const shown = !query || exact ? options : options.filter((o) => o.toLowerCase().includes(query))

  useEffect(() => {
    if (!open) return
    const close = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  // Keep the highlighted option in view
  useEffect(() => {
    if (active < 0) return
    root.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const pick = (option) => {
    onChange(option)
    setOpen(false)
    setActive(-1)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + shown.length) % shown.length)
    } else if (e.key === 'Enter' && open && active >= 0 && shown[active]) {
      e.preventDefault()
      pick(shown[active])
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }

  const expanded = open && shown.length > 0

  return (
    <div className={`picker ${expanded ? 'is-open' : ''}`} ref={root}>
      <input
        id={id}
        className="cc__input picker__input"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
      />
      <button
        type="button"
        className="picker__toggle"
        tabIndex={-1}
        aria-label={open ? 'Hide positions' : 'Show positions'}
        onClick={() => {
          setOpen((o) => !o)
          root.current.querySelector('input').focus()
        }}
      >
        <svg viewBox="0 0 14 9" aria-hidden="true">
          <path d="M1.5 1.5 7 7l5.5-5.5" />
        </svg>
      </button>

      <ul id={listId} className="picker__list" role="listbox" hidden={!expanded} data-lenis-prevent>
        {shown.map((o, i) => {
          const selected = o.toLowerCase() === query
          return (
            <li
              key={o}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={selected}
              className={`picker__option ${i === active ? 'is-active' : ''}`}
              // pointerdown keeps focus in the input, so blur doesn't close first
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              onPointerEnter={() => setActive(i)}
            >
              {o}
              {selected && (
                <svg viewBox="0 0 14 11" aria-hidden="true">
                  <path d="M1.5 5.5 5.2 9 12.5 1.5" />
                </svg>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
