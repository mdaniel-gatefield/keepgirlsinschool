import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import './TearOverlay.css'

const { random } = gsap.utils

/*
 * A hand-torn line across the sheet. Real tears wander: a slight diagonal
 * drift, a couple of slow waves, a random walk for the uneven pull, and fine
 * jitter on top so the edge never reads as a zigzag. Values are % of height.
 */
function tearLine(n = 160) {
  const drift = random(-7, 7)
  const waves = [
    { amp: random(1.2, 2.4), freq: random(1.2, 2.2), phase: random(0, Math.PI * 2) },
    { amp: random(0.5, 1.1), freq: random(4, 7), phase: random(0, Math.PI * 2) },
  ]
  let walk = 0
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    walk = walk * 0.85 + random(-0.35, 0.35)
    const wave = waves.reduce((s, w) => s + w.amp * Math.sin(t * w.freq * Math.PI * 2 + w.phase), 0)
    pts.push([t * 100, 50 + drift * (t - 0.5) + wave + walk + random(-0.12, 0.12)])
  }
  return pts
}

// The white paper core shows along a torn edge in an uneven, fuzzy strip.
function fibreLine(line, dir) {
  let w = random(0.3, 0.8)
  return line.map(([x, y]) => {
    w = Math.min(1.1, Math.max(0.15, w + random(-0.12, 0.12)))
    return [x, y + dir * (w + random(0, 0.12))]
  })
}

const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')})`

/**
 * ENTER transition: a fresh sheet of the page's paper covers the screen and
 * is torn in two, the rip running from the left edge to the right, and the
 * halves fall away to reveal the next section.
 */
const TearOverlay = forwardRef(function TearOverlay(_, ref) {
  const root = useRef(null)
  const top = useRef(null)
  const bottom = useRef(null)

  const tear = useMemo(() => {
    const line = tearLine()
    const rev = [...line].reverse()
    return {
      // Both halves hinge on where the tear ends, so the rip opens from the
      // left: the top half turns clockwise (left end lifts), the bottom the other way.
      pivot: `100% ${line[line.length - 1][1]}%`,
      top: poly([[0, 0], [100, 0], ...rev]),
      topFibre: poly([[0, 0], [100, 0], ...fibreLine(line, 1).reverse()]),
      bottom: poly([...line, [100, 100], [0, 100]]),
      bottomFibre: poly([...fibreLine(line, -1), [100, 100], [0, 100]]),
    }
  }, [])

  useImperativeHandle(ref, () => ({
    play(_fromEl, onCovered) {
      return new Promise((resolve) => {
        const halves = [top.current, bottom.current]
        gsap.set(halves, { x: 0, yPercent: 0, rotation: 0, transformOrigin: tear.pivot })
        gsap.set(root.current, { autoAlpha: 0 })

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(root.current, { autoAlpha: 0 })
            resolve()
          },
        })

        if (prefersReducedMotion()) {
          tl.to(root.current, { autoAlpha: 1, duration: 0.3 })
            .add(onCovered)
            .to(root.current, { autoAlpha: 0, duration: 0.4 })
          return
        }

        tl.to(root.current, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' })
          .add(onCovered)
          // Tension: the sheet is gripped and pulled before it gives
          .to(top.current, { yPercent: -0.4, duration: 0.18, ease: 'power2.out' }, '+=0.1')
          .to(bottom.current, { yPercent: 0.4, duration: 0.18, ease: 'power2.out' }, '<')
          // The rip runs across in uneven pulls, catching on the fibres
          .to(top.current, {
            keyframes: [
              { rotation: 0.9, duration: 0.22, ease: 'power2.out' },
              { rotation: 1.4, duration: 0.16, ease: 'none' },
              { rotation: 3.4, duration: 0.28, ease: 'power2.in' },
            ],
          })
          .to(
            bottom.current,
            {
              keyframes: [
                { rotation: -0.7, duration: 0.22, ease: 'power2.out' },
                { rotation: -1.1, duration: 0.16, ease: 'none' },
                { rotation: -2.8, duration: 0.28, ease: 'power2.in' },
              ],
            },
            '<',
          )
          // Torn free: the halves drop away
          .to(top.current, { yPercent: -112, x: '-3vw', rotation: 9, duration: 0.85, ease: 'power3.in' })
          .to(bottom.current, { yPercent: 112, x: '2vw', rotation: -7, duration: 0.85, ease: 'power3.in' }, '<0.04')
      })
    },
  }))

  return (
    <div className="tear" ref={root} aria-hidden="true">
      <div className="tear__half" ref={top}>
        <div className="tear__fibre" style={{ clipPath: tear.topFibre }} />
        <div className="tear__paper paper-bg" style={{ clipPath: tear.top }} />
      </div>
      <div className="tear__half" ref={bottom}>
        <div className="tear__fibre" style={{ clipPath: tear.bottomFibre }} />
        <div className="tear__paper paper-bg" style={{ clipPath: tear.bottom }} />
      </div>
    </div>
  )
})

export default TearOverlay
