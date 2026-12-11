import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { FLAG_BEARERS } from '../content/copy'
import flag from '../assets/img/flag.webp'
import './FlagBearers.css'

/*
 * Flag bearers: when FLAG_BEARERS.people is filled in with
 * { name, role, photo, quote }, the cards show photos and reveal the quote
 * on hover/focus. Until then the placeholders say "coming soon".
 */
export default function FlagBearers() {
  const root = useRef(null)
  const people = FLAG_BEARERS.people.length
    ? FLAG_BEARERS.people
    : FLAG_BEARERS.placeholders.map((role) => ({ role, name: 'Coming soon' }))

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.display-title'), {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.8)',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
      gsap.from(q('.bearer'), {
        y: 100,
        scale: 0.8,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: q('.bearers__grid'), start: 'top 80%' },
      })
      gsap.from(q('.bearers__flag--l'), { xPercent: -120, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from(q('.bearers__flag--r'), { xPercent: 120, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      if (prefersReducedMotion()) return
      gsap.to(q('.bearers__flag img'), { skewY: 2, scaleX: 0.97, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '0% 0%' })
    },
    { scope: root },
  )

  return (
    <section id="flag-bearers" className="section bearers" ref={root} aria-labelledby="bearers-title">
      <div className="bearers__flag bearers__flag--l" aria-hidden="true">
        <img src={flag} alt="" />
      </div>
      <div className="bearers__flag bearers__flag--r" aria-hidden="true">
        <img src={flag} alt="" />
      </div>

      <h2 id="bearers-title" className="display-title bearers__title">
        {FLAG_BEARERS.title}
      </h2>

      <ul className="bearers__grid">
        {people.map((p, i) => (
          <li key={i} className="bearer" tabIndex={p.quote ? 0 : undefined}>
            <div className="bearer__photo">
              {p.photo ? (
                <img src={p.photo} alt={p.name} />
              ) : (
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="38" r="18" />
                  <path d="M18 96 Q50 46 82 96 Z" />
                </svg>
              )}
              {p.quote && <blockquote className="bearer__quote">“{p.quote}”</blockquote>}
            </div>
            <div className="bearer__text">
              <p className="bearer__role">{p.role}</p>
              <p className="bearer__name">{p.name}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
