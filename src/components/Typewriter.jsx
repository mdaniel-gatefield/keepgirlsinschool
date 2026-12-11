import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { typeInto } from '../lib/typeInto'

/**
 * Text that types itself out. A hidden copy of the full text reserves the
 * space so nothing jumps; screen readers get the full text.
 * With `manual`, a parent drives it via typeInto() from lib/typeInto; otherwise it types when
 * scrolled into view.
 */
export default function Typewriter({ text, as: Tag = 'p', className = '', delay = 0, speed = 38, manual = false }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        root.current.querySelector('.typewriter__live').textContent = text
        return
      }
      if (manual) return
      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } })
      typeInto(tl, root.current, { speed })
    },
    { scope: root },
  )

  return (
    <Tag className={`typewriter ${className}`} ref={root} data-text={text}>
      <span className="typewriter__ghost" aria-hidden="true">
        {text}
      </span>
      <span className="typewriter__live" aria-hidden="true" />
      <span className="sr-only">{text}</span>
    </Tag>
  )
}
