import { useEffect, useRef, useState } from 'react'
import { gsap, getLenis } from '../lib/motion'
import { NAV } from '../content/copy'
import { track } from '../lib/analytics'
import menuImg from '../assets/img/menu.webp'
import './Menu.css'

export default function Menu({ visible, onNavigate }) {
  const [open, setOpen] = useState(false)
  const panel = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    const el = panel.current
    if (!el) return
    const links = el.querySelectorAll('li')
    if (open) {
      getLenis()?.stop()
      gsap
        .timeline()
        .set(el, { visibility: 'visible' })
        .fromTo(el, { clipPath: 'circle(0% at 3rem 3rem)' }, { clipPath: 'circle(150% at 3rem 3rem)', duration: 0.7, ease: 'power3.inOut' })
        .fromTo(links, { y: 50, opacity: 0, rotation: -4 }, { y: 0, opacity: 1, rotation: 0, stagger: 0.06, duration: 0.5, ease: 'back.out(2)' }, '-=0.3')
      el.querySelector('a')?.focus()
      const onKey = (e) => e.key === 'Escape' && setOpen(false)
      addEventListener('keydown', onKey)
      return () => removeEventListener('keydown', onKey)
    }
    if (el.style.visibility === 'visible') {
      if (!document.documentElement.classList.contains('is-locked')) getLenis()?.start()
      gsap.to(el, {
        clipPath: 'circle(0% at 3rem 3rem)',
        duration: 0.5,
        ease: 'power3.in',
        onComplete: () => gsap.set(el, { visibility: 'hidden' }),
      })
      toggle.current?.focus()
    }
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    track('menu_nav', { target: id })
    setOpen(false)
    setTimeout(() => onNavigate(id), 350)
  }

  return (
    <>
      <button
        ref={toggle}
        type="button"
        className={`menu-toggle ${visible ? 'is-visible' : ''} ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <span className="menu-toggle__close">Close</span> : <img src={menuImg} alt="Menu" />}
      </button>
      <nav id="site-menu" className="menu" ref={panel} aria-label="Sections" aria-hidden={!open}>
        <ul>
          {NAV.map((item, i) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={(e) => go(e, item.id)} tabIndex={open ? 0 : -1}>
                <span className="menu__num">0{i + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
