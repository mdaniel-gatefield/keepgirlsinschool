import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import './PositionPicker.css'

/*
 * A text field with a styled suggestion list (an ARIA combobox). People can
 * pick a position or type their own; typing filters the list.
 * Keys: ↓/↑ move, Enter picks, Escape closes.
 *
 * On phones and tablets a tap opens the list without the keyboard, which would
 * otherwise cover it. "Type my own" at the end of the list brings it up.
 */
const isTouch = () => window.matchMedia('(pointer: coarse)').matches

export default function PositionPicker({ id, value, onChange, options, placeholder, maxLength }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [touch] = useState(isTouch)
  const [typing, setTyping] = useState(false) // touch only: the keyboard is wanted
  const switching = useRef(false)
  const root = useRef(null)
  const listId = useId()

  const query = value.trim().toLowerCase()
  const exact = options.some((o) => o.toLowerCase() === query)
  // Show everything when empty, when an option is already chosen, or when
  // there's no keyboard to filter with
  const shown = !query || exact || (touch && !typing) ? options : options.filter((o) => o.toLowerCase().includes(query))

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
    setTyping(false)
  }

  // Phones only bring up the keyboard when a field gains focus during a tap,
  // so make the field editable first, then focus it again.
  const typeOwn = () => {
    const input = root.current.querySelector('input')
    switching.current = true
    flushSync(() => {
      setTyping(true)
      setOpen(false)
    })
    input.blur()
    input.focus()
    switching.current = false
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

  // On touch screens the list is shown in full, so bring all of it into view
  useEffect(() => {
    if (!expanded || !touch || typing) return
    root.current.querySelector('.picker__list').scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [expanded, touch, typing])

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
        readOnly={touch && !typing}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (switching.current || root.current?.contains(e.relatedTarget)) return
          // On touch screens, blur also happens when the keyboard is put away or
          // an option is tapped; there, a tap elsewhere closes the list instead.
          if (touch) setTyping(false)
          else setOpen(false)
        }}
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
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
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
        {touch && !typing && (
          <li role="option" aria-selected={false} className="picker__option picker__option--own" onClick={typeOwn}>
            Type my own
          </li>
        )}
      </ul>
    </div>
  )
}
