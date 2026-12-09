import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { KEEP_GIRLS, WHY } from '../content/copy'
import Typewriter from '../components/Typewriter'
import { typeInto } from '../lib/typeInto'
import './WhyWeExist.css'

const TYPE_SPEED = 42 // chars per second
const HOLD = 3.5 // seconds each language stays fully on screen
const SWAP = 0.5 // seconds for one language to hand over to the next
// English opens and returns between every other language: en, yo, en, ha, en, ig
const EN = KEEP_GIRLS.findIndex((p) => p.lang === 'en')
const ORDER = KEEP_GIRLS.flatMap((_, i) => (i === EN ? [] : [EN, i]))

export default function WhyWeExist() {
  const root = useRef(null)
  const bodyRef = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const phrases = q('.why__phrase')

      gsap.from(q('.why__intro > *'), {
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })

      if (prefersReducedMotion()) return

      // Type the paragraphs back to back once the card is in view.
      // Uses real on-screen visibility rather than ScrollTrigger's measured
      // positions, which can go stale while the page is locked behind the hero.
      const typing = gsap.timeline({ paused: true, delay: 0.4 })
      q('.typewriter').forEach((el, i) => typeInto(typing, el, { speed: TYPE_SPEED, position: i ? '+=0.2' : 0 }))
      // Hold the typing while the paper-tear transition still covers the page.
      const startWhenUncovered = () => {
        const tear = document.querySelector('.tear')
        if (tear && getComputedStyle(tear).visibility !== 'hidden') gsap.delayedCall(0.15, startWhenUncovered)
        else typing.play()
      }
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          seen.disconnect()
          startWhenUncovered()
        },
        { threshold: 0.35 },
      )
      seen.observe(bodyRef.current)

      // Slogan: each language holds for the same time, then hands over to the
      // next with a quick overlap, so there's never a blank frame.
      gsap.set(phrases, { autoAlpha: 0 })
      gsap.set(phrases[ORDER[0]], { autoAlpha: 1 })
      let step = 0
      const advance = () => {
        const cur = phrases[ORDER[step]]
        step = (step + 1) % ORDER.length
        const next = phrases[ORDER[step]]
        gsap.to(cur, { autoAlpha: 0, yPercent: -14, duration: SWAP * 0.6, ease: 'power2.in' })
        gsap.fromTo(
          next,
          { autoAlpha: 0, yPercent: 14 },
          { autoAlpha: 1, yPercent: 0, duration: SWAP, delay: SWAP * 0.4, ease: 'back.out(1.7)' },
        )
        timer = gsap.delayedCall(HOLD + SWAP, advance)
      }
      // The first English also has to cover the section's fade-in.
      let timer = gsap.delayedCall(HOLD + SWAP + 0.8, advance).pause()
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? timer.resume() : timer.pause()),
      })

      return () => seen.disconnect()
    },
    { scope: root },
  )

  return (
    <section id="why" className="section why" ref={root} aria-labelledby="why-title">
      <div className="why__intro">
        <h2 id="why-title" className="why__slogan">
          <span className="sr-only">
            {KEEP_GIRLS.map((p) => (
              <span key={p.lang} lang={p.lang}>
                {p.text}.{' '}
              </span>
            ))}
          </span>
          <span className="why__phrases" aria-hidden="true">
            {KEEP_GIRLS.map((p) => (
              <span key={p.lang} lang={p.lang} className="display-title why__phrase">
                {p.text}!
              </span>
            ))}
          </span>
        </h2>
        <p className="why__lede">{WHY.headline}</p>
      </div>

      <div className="why__card-wrap">
        <div className="why__body" ref={bodyRef}>
          {WHY.body.map((t, i) => (
            <Typewriter key={i} text={t} manual />
          ))}
        </div>
      </div>
    </section>
  )
}
