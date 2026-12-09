import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import logo from '../assets/img/logo.webp'
import './TearOverlay.css'

// A jagged horizontal tear line, shared by both halves so they fit together.
function tearLine(n = 30) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * 100
    const y = 50 + (i % 2 ? 1 : -1) * gsap.utils.random(0.6, 3.2) + gsap.utils.random(-1.5, 1.5)
    pts.push([x, y])
  }
  return pts
}

const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(', ')})`

/**
 * ENTER transition: the emblem grows to fill the screen, becomes a sheet of
 * party paper, and the paper rips in two to reveal the next section.
 */
const TearOverlay = forwardRef(function TearOverlay(_, ref) {
  const root = useRef(null)
  const circle = useRef(null)
  const emblem = useRef(null)
  const top = useRef(null)
  const bottom = useRef(null)

  const clips = useMemo(() => {
    const line = tearLine()
    const rev = [...line].reverse()
    const fibre = (d) => line.map(([x, y]) => [x, y + d])
    return {
      top: poly([[0, 0], [100, 0], ...rev]),
      topFibre: poly([[0, 0], [100, 0], ...[...fibre(1.4)].reverse()]),
      bottom: poly([...line, [100, 100], [0, 100]]),
      bottomFibre: poly([...fibre(-1.4), [100, 100], [0, 100]]),
    }
  }, [])

  useImperativeHandle(ref, () => ({
    play(fromEl, onCovered) {
      return new Promise((resolve) => {
        const reduced = prefersReducedMotion()
        const r = fromEl?.getBoundingClientRect() ?? {
          left: innerWidth / 2 - 60,
          top: innerHeight / 2 - 60,
          width: 120,
          height: 120,
        }
        const size = Math.max(r.width, r.height)
        const cover = (Math.hypot(innerWidth, innerHeight) / size) * 1.1
        const halves = [top.current, bottom.current]

        gsap.set(root.current, { autoAlpha: 1 })
        gsap.set([circle.current, emblem.current], {
          left: r.left + r.width / 2 - size / 2,
          top: r.top + r.height / 2 - size / 2,
          width: size,
          height: size,
          scale: 1,
          autoAlpha: 1,
        })
        gsap.set(halves, { autoAlpha: 0, yPercent: 0, rotation: 0 })
        if (fromEl) gsap.set(fromEl, { autoAlpha: 0 })

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(root.current, { autoAlpha: 0 })
            if (fromEl) gsap.set(fromEl, { autoAlpha: 1 })
            resolve()
          },
        })

        if (reduced) {
          tl.set(halves, { autoAlpha: 1 })
            .add(onCovered)
            .to(halves, { autoAlpha: 0, duration: 0.4 })
          return
        }

        tl.to(emblem.current, { scale: 1.25, rotation: -15, duration: 0.35, ease: 'back.in(2)' })
          .to(
            emblem.current,
            {
              left: innerWidth / 2 - size / 2,
              top: innerHeight / 2 - size / 2,
              scale: 3,
              rotation: 360,
              duration: 0.7,
              ease: 'power3.inOut',
            },
          )
          .to(
            circle.current,
            {
              left: innerWidth / 2 - size / 2,
              top: innerHeight / 2 - size / 2,
              scale: cover,
              duration: 0.9,
              ease: 'power3.in',
            },
            '<0.2',
          )
          .to(emblem.current, { scale: 6, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '-=0.35')
          .set(halves, { autoAlpha: 1 })
          .set(circle.current, { autoAlpha: 0 })
          .add(onCovered)
          // Tug before the rip
          .to(top.current, { yPercent: -1.5, rotation: -0.6, duration: 0.12, ease: 'power1.inOut', repeat: 3, yoyo: true }, '+=0.15')
          .to(bottom.current, { yPercent: 1.5, rotation: 0.6, duration: 0.12, ease: 'power1.inOut', repeat: 3, yoyo: true }, '<')
          .to(top.current, { yPercent: -105, rotation: -5, duration: 1, ease: 'power3.in' })
          .to(bottom.current, { yPercent: 105, rotation: 4, duration: 1, ease: 'power3.in' }, '<0.05')
      })
    },
  }))

  return (
    <div className="tear" ref={root} aria-hidden="true">
      <div className="tear__circle" ref={circle} />
      <div className="tear__half" ref={top}>
        <div className="tear__fibre" style={{ clipPath: clips.topFibre }} />
        <div className="tear__paper paper-bg" style={{ clipPath: clips.top }} />
      </div>
      <div className="tear__half" ref={bottom}>
        <div className="tear__fibre" style={{ clipPath: clips.bottomFibre }} />
        <div className="tear__paper paper-bg" style={{ clipPath: clips.bottom }} />
      </div>
      <img className="tear__emblem" ref={emblem} src={logo} alt="" />
    </div>
  )
})

export default TearOverlay
