import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { JOURNEY } from '../content/copy'
import { SchoolBag, Uniform, Money, GateHalf } from '../components/art/JourneyArt'
import girl1 from '../assets/img/girl1.webp'
import girl2 from '../assets/img/girl2.webp'
import books from '../assets/img/books.webp'
import bus from '../assets/img/bus.webp'
import school from '../assets/img/school.webp'
import toilet from '../assets/img/toilet.webp'
import desk from '../assets/img/desk.webp'
import flag from '../assets/img/flag.webp'
import './Journey.css'

/*
 * Scrollytelling in the style of a sticky graphic: the stage (girls + props)
 * stays pinned with CSS sticky while the scene cards scroll up over it.
 * When a card crosses the middle of the screen the field swaps: the last
 * scene's props clear out and the next scene's props pop in. Everything on
 * the stage keeps drifting gently so the page never feels frozen.
 */

// Each prop: position in the field (% of the field box) and height (svh).
const SETS = [
  [
    { key: 'bag', x: 8, y: 62, h: 20, el: <SchoolBag label="A school bag" /> },
    { key: 'uniform', x: 46, y: 50, h: 28, el: <Uniform label="A school uniform" /> },
    { key: 'books', x: 72, y: 78, h: 12, el: <img src={books} alt="Exercise books" /> },
  ],
  [
    { key: 'money', x: 30, y: 30, h: 15, el: <Money /> },
    { key: 'bus', x: 10, y: 74, h: 26, el: <img src={bus} alt="A yellow danfo bus" />, cls: 'j-bus' },
  ],
  [
    { key: 'school', x: 2, y: 34, h: 26, el: <img src={school} alt="A school building" /> },
    { key: 'desk', x: 6, y: 80, h: 20, el: <img src={desk} alt="A worn school desk" /> },
    { key: 'toilet', x: 50, y: 76, h: 20, el: <img src={toilet} alt="A toilet that needs attention" /> },
  ],
  [
    {
      key: 'gate',
      x: 14,
      y: 50,
      h: 44,
      cls: 'j-gate',
      el: (
        <div className="j-gate__frame" role="img" aria-label="The school gate is closed">
          <div className="j-gate__post" />
          <div className="j-gate__leaves">
            <GateHalf side="left" className="j-gate-l" />
            <GateHalf side="right" className="j-gate-r" />
          </div>
          <div className="j-gate__post" />
          <p className="j-closed">Closed</p>
        </div>
      ),
    },
  ],
  [
    { key: 'school', x: 2, y: 60, h: 30, el: <img src={school} alt="The school, open to them" /> },
    { key: 'flag', x: 30, y: 20, h: 30, el: <img src={flag} alt="" />, cls: 'j-flag' },
    ...['✶', '★', '✷', '★', '✶'].map((s, i) => ({
      key: `star${i}`,
      x: [4, 52, 66, 14, 74][i],
      y: [10, 4, 26, 30, 92][i],
      h: 6,
      cls: 'j-star',
      el: <span aria-hidden="true">{s}</span>,
    })),
  ],
]

export default function Journey() {
  const root = useRef(null)
  const [scene, setScene] = useState(0)
  const shown = useRef(-1)

  // Scroll: each card owns a stretch of the page; whichever card is crossing
  // the middle of the screen sets the scene.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const reduced = prefersReducedMotion()

      q('.j-step').forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setScene(i),
        })
        if (reduced) return
        // The field drifts upward as its card scrolls by, like the scene is
        // passing under you.
        gsap.fromTo(
          q(`.j-set[data-i="${i}"]`),
          { y: '7svh' },
          { y: '-7svh', ease: 'none', scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })

      if (reduced) return

      // Constant ambient motion on everything in the field
      gsap.to(q('.j-float'), {
        y: 'random(-12, 12)',
        rotation: 'random(-5, 5)',
        duration: 'random(1.6, 2.8)',
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
        ease: 'sine.inOut',
      })
      // The danfo's engine is always running
      gsap.to(q('.j-bus .j-float'), { y: '-=4', duration: 0.12, yoyo: true, repeat: -1, ease: 'sine.inOut', overwrite: 'auto' })
      gsap.to(q('.j-star .j-float'), { rotation: 360, duration: 'random(5, 9)', repeat: -1, ease: 'none', overwrite: 'auto' })
      gsap.to(q('.j-flag .j-float'), { skewY: 3, scaleX: 0.96, duration: 1.3, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '0% 100%', overwrite: 'auto' })

      // The girls shift their weight while they wait
      q('.journey__girl').forEach((g, k) => {
        gsap.to(g, { rotation: k ? -2.5 : 2.5, y: -6, duration: 1.4 + k * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: k * 0.4 })
      })
    },
    { scope: root },
  )

  // Field swap: clear the old scene, then bring the new one in.
  useEffect(() => {
    const q = gsap.utils.selector(root)
    const reduced = prefersReducedMotion()
    const prev = shown.current
    shown.current = scene

    const tl = gsap.timeline()
    if (prev >= 0 && prev !== scene) {
      const out = q(`.j-set[data-i="${prev}"] .j-item`)
      const up = scene > prev
      tl.to(out, {
        yPercent: up ? -60 : 60,
        scale: 0.6,
        autoAlpha: 0,
        rotation: () => gsap.utils.random(-25, 25),
        duration: reduced ? 0 : 0.35,
        stagger: 0.04,
        ease: 'power2.in',
      })
    }
    q('.j-set').forEach((set, i) => {
      if (i !== scene && i !== prev) gsap.set(set.querySelectorAll('.j-item'), { autoAlpha: 0 })
    })
    const incoming = q(`.j-set[data-i="${scene}"] .j-item`)
    tl.fromTo(
      incoming,
      { yPercent: 50, scale: 0.4, autoAlpha: 0, rotation: () => gsap.utils.random(-20, 20) },
      { yPercent: 0, scale: 1, autoAlpha: 1, rotation: 0, duration: reduced ? 0 : 0.6, stagger: 0.08, ease: 'back.out(1.8)' },
      prev >= 0 ? '-=0.1' : 0,
    )

    // Scene beats
    if (scene === 1) {
      tl.fromTo(q('.j-bus'), { x: '60vw' }, { x: 0, duration: reduced ? 0 : 1, ease: 'power3.out' }, '<')
    }
    if (scene === 3) {
      tl.fromTo(q('.j-gate-l'), { xPercent: -92 }, { xPercent: 0, duration: reduced ? 0 : 0.6, ease: 'power2.out' }, '<0.2')
        .fromTo(q('.j-gate-r'), { xPercent: 92 }, { xPercent: 0, duration: reduced ? 0 : 0.6, ease: 'power2.out' }, '<')
        .fromTo(q('.j-closed'), { y: -80, rotation: 0, autoAlpha: 0 }, { y: 0, rotation: -8, autoAlpha: 1, duration: reduced ? 0 : 0.5, ease: 'bounce.out' }, '-=0.1')
    }
    if (scene === 0 && prev > 0 && !reduced) {
      tl.fromTo(q('.journey__girls'), { y: 0 }, { y: -24, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, 0)
    }
    return () => tl.kill()
  }, [scene])

  return (
    <section id="journey" className="journey" ref={root} aria-labelledby="journey-title">
      <div className="journey__stage">
        <h2 id="journey-title" className="display-title journey__title">
          {JOURNEY.title}
        </h2>

        <div className="journey__girls" aria-hidden="true">
          <img className="journey__girl journey__girl--1" src={girl1} alt="" />
          <img className="journey__girl journey__girl--2" src={girl2} alt="" />
        </div>

        <div className="journey__field">
          {SETS.map((set, i) => (
            <div key={i} className="j-set" data-i={i} aria-hidden={i !== scene}>
              {set.map((p) => (
                <div
                  key={p.key}
                  className={`j-item ${p.cls ?? ''}`}
                  style={{ '--x': `${p.x}%`, '--y': `${p.y}%`, '--h': `${p.h}svh` }}
                >
                  <div className="j-float">{p.el}</div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <ol className="journey__dots" aria-hidden="true">
          {JOURNEY.scenes.map((s, i) => (
            <li key={i} className={i === scene ? 'is-active' : i < scene ? 'is-done' : ''} />
          ))}
        </ol>
      </div>

      <div className="journey__steps">
        {JOURNEY.scenes.map((s, i) => (
          <div key={i} className="j-step">
            <article className="j-card">
              <p className="j-card__kicker">{s.kicker}</p>
              <h3 className="j-card__heading">{s.heading}</h3>
              {s.body.map((t, k) => (
                <p key={k}>{t}</p>
              ))}
              {s.question && <p className="j-card__q">{s.question}</p>}
            </article>
          </div>
        ))}
      </div>
    </section>
  )
}
