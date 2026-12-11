import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/motion'
import { track } from '../lib/analytics'
import { LEAVE_TAUNTS, LEAVE_CAUGHT } from '../content/copy'

const NEAR = 90 // px between cursor and button edge before it bolts

/**
 * The LEAVE button. It runs from the cursor (or a tap) and taunts the
 * visitor. Once it runs out of taunts it lets itself be caught, which
 * enters the party anyway.
 */
export default function RunawayButton({ boundsRef, onGiveUp }) {
  const btn = useRef(null)
  const offset = useRef({ x: 0, y: 0 })
  const swallowClick = useRef(false)
  const [step, setStep] = useState(0)
  const [caught, setCaught] = useState(false)
  const tired = step >= LEAVE_TAUNTS.length - 1

  const dodge = (fromX, fromY) => {
    const el = btn.current
    if (!el || gsap.isTweening(el)) return
    const b = el.getBoundingClientRect()
    const area = boundsRef.current.getBoundingClientRect()
    const cx = b.left + b.width / 2
    const cy = b.top + b.height / 2
    let dx = cx - fromX
    let dy = cy - fromY
    const len = Math.hypot(dx, dy) || 1
    dx /= len
    dy /= len
    const jump = gsap.utils.random(150, 260)
    let nx = cx + dx * jump + gsap.utils.random(-60, 60)
    let ny = cy + dy * jump + gsap.utils.random(-60, 60)

    const pad = 20
    const half = Math.max(b.width, 280) / 2 // leave room for the longest taunt
    const minX = area.left + half + pad
    const maxX = area.right - half - pad
    const minY = Math.max(area.top, 0) + b.height / 2 + pad + 70
    const maxY = Math.min(area.bottom, innerHeight) - b.height / 2 - pad
    // Cornered? Escape to a random spot instead of sticking to the wall.
    if (nx < minX || nx > maxX) nx = gsap.utils.random(minX, maxX)
    if (ny < minY || ny > maxY) ny = gsap.utils.random(minY, maxY)

    offset.current.x += nx - cx
    offset.current.y += ny - cy
    gsap.to(el, {
      x: offset.current.x,
      y: offset.current.y,
      rotation: gsap.utils.random(-10, 10),
      duration: 0.45,
      ease: 'back.out(2)',
    })
    setStep((s) => Math.min(s + 1, LEAVE_TAUNTS.length - 1))
  }

  // Longer taunts make the button wider; nudge it back inside the hero.
  useLayoutEffect(() => {
    const el = btn.current
    if (!el || step === 0) return
    const b = el.getBoundingClientRect()
    const area = boundsRef.current.getBoundingClientRect()
    const pad = 20
    let dx = 0
    if (b.right > area.right - pad) dx = area.right - pad - b.right
    if (b.left + dx < area.left + pad) dx = area.left + pad - b.left
    if (dx) {
      offset.current.x += dx
      gsap.to(el, { x: offset.current.x, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
    }
  }, [step, caught, boundsRef])

  useEffect(() => {
    if (tired || caught || !matchMedia('(pointer: fine)').matches) return
    const onMove = (e) => {
      const b = btn.current?.getBoundingClientRect()
      if (!b) return
      const dx = Math.max(b.left - e.clientX, 0, e.clientX - b.right)
      const dy = Math.max(b.top - e.clientY, 0, e.clientY - b.bottom)
      if (Math.hypot(dx, dy) < NEAR) dodge(e.clientX, e.clientY)
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  })

  const onPointerDown = (e) => {
    // Touch has no hover, so the button jumps away on tap instead.
    if (e.pointerType === 'mouse' || tired || caught) return
    swallowClick.current = true
    dodge(e.clientX, e.clientY)
  }

  const onClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false
      return
    }
    if (caught) return
    setCaught(true)
    track('leave_caught', { dodges: step })
    gsap.fromTo(btn.current, { scale: 1.2 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    setTimeout(onGiveUp, 1300)
  }

  // The slot keeps the original LEAVE footprint in the layout, so the button
  // can run off and change its text without shifting ENTER beside it.
  return (
    <span className="runaway-slot">
      <span className="btn btn--ghost runaway-slot__ghost" aria-hidden="true">
        {LEAVE_TAUNTS[0]}
      </span>
      <button
        ref={btn}
        type="button"
        className="btn btn--ghost runaway"
        onPointerDown={onPointerDown}
        onClick={onClick}
        aria-live="polite"
      >
        {caught ? LEAVE_CAUGHT : LEAVE_TAUNTS[step]}
      </button>
    </span>
  )
}
