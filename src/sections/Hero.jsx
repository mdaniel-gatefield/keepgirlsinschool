import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion, scrollToId } from '../lib/motion'
import { HERO } from '../content/copy'
import RunawayButton from '../components/RunawayButton'
import titleHero from '../assets/img/hero section text.svg'
import logo from '../assets/img/logo-badge.png'
import stickerKeepGirls from '../assets/img/stickers/keep-girls-in-school.svg'
import stickerAnything from '../assets/img/stickers/anything-for-the-girls.svg'
import books from '../assets/img/books.webp'
import bookPile from '../assets/img/book-pile.webp'
import './Hero.css'

const FLOATERS = [
  { src: stickerKeepGirls, cls: 'f1', depth: 30 },
  { src: books, cls: 'f2', depth: 18 },
  { src: stickerAnything, cls: 'f3', depth: 26 },
  { src: bookPile, cls: 'f4', depth: 14 },
]

export default function Hero({ ready, entered, onEnter }) {
  const root = useRef(null)
  const emblem = useRef(null)

  const intro = useRef(null)

  // Build the intro paused on mount: its `from` states apply immediately, so
  // the hero sits hidden behind the loader instead of flashing in its final state.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      intro.current = gsap
        .timeline({ paused: true, defaults: { ease: 'back.out(1.8)' } })
        .from(q('.hero__title'), { y: 60, scale: 0.85, autoAlpha: 0, duration: 0.9 })
        .from(q('.hero__emblem'), { scale: 0, rotation: -120, duration: 0.9 }, '<0.1')
        .from(q('.hero__tagline'), { y: 30, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .from(q('.hero__slogan'), { y: 20, autoAlpha: 0, duration: 0.5, ease: 'power3.out' }, '-=0.45')
        .fromTo(
          q('.hero__actions > *'),
          { y: 30, autoAlpha: 0 },
          // Explicit end state: a plain .from() can record a stale offset as its
          // target (dev double-mount) and leave ENTER sitting 30px low.
          { y: 0, autoAlpha: 1, stagger: 0.12, duration: 0.6 },
          '-=0.35',
        )
        .from(q('.hero__floater'), { scale: 0, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, '-=0.6')
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      intro.current?.play()
      const q = gsap.utils.selector(root)
      if (prefersReducedMotion()) return
      gsap.to(q('.hero__emblem img'), { rotation: 8, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      gsap.to(q('.hero__floater'), {
        y: 'random(-14, 14)',
        rotation: 'random(-6, 6)',
        duration: 'random(2.2, 3.4)',
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      })
    },
    { scope: root, dependencies: [ready] },
  )

  // Mouse parallax on the floating cut-outs.
  useEffect(() => {
    if (!ready || prefersReducedMotion() || !matchMedia('(pointer: fine)').matches) return
    const els = root.current.querySelectorAll('.hero__floater-wrap')
    const movers = [...els].map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }),
      y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }),
      depth: Number(el.dataset.depth),
    }))
    const onMove = (e) => {
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      movers.forEach((m) => {
        m.x(nx * m.depth * -2)
        m.y(ny * m.depth * -2)
      })
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [ready])

  // Scrolling down from the locked hero enters the party.
  useEffect(() => {
    if (!ready || entered) return
    let touchY = null
    const go = () => onEnter(emblem.current, { via: 'scroll' })
    const onWheel = (e) => e.deltaY > 25 && go()
    const onTouchStart = (e) => (touchY = e.touches[0].clientY)
    const onTouchMove = (e) => touchY !== null && touchY - e.touches[0].clientY > 60 && go()
    const onKey = (e) => ['ArrowDown', 'PageDown', ' '].includes(e.key) && e.target === document.body && go()
    addEventListener('wheel', onWheel, { passive: true })
    addEventListener('touchstart', onTouchStart, { passive: true })
    addEventListener('touchmove', onTouchMove, { passive: true })
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('wheel', onWheel)
      removeEventListener('touchstart', onTouchStart)
      removeEventListener('touchmove', onTouchMove)
      removeEventListener('keydown', onKey)
    }
  }, [ready, entered, onEnter])

  return (
    <section id="hero" className="section hero" ref={root} aria-labelledby="hero-title">

      {FLOATERS.map((f) => (
        <div key={f.cls} className={`hero__floater-wrap hero__floater-wrap--${f.cls}`} data-depth={f.depth}>
          <img className="hero__floater" src={f.src} alt="" />
        </div>
      ))}

      <div className="hero__emblem" ref={emblem}>
        <img src={logo} alt="Girls’ Education Party emblem" />
      </div>

      <div className="hero__content">
        <h1 id="hero-title" className="hero__title">
          <img src={titleHero} alt="Girls’ Education Party" />
        </h1>
        <div className="hero__tagline">
          <span className="hero__brace" aria-hidden="true">
            {'{'}
          </span>
          <p>{HERO.tagline}</p>
          <span className="hero__brace" aria-hidden="true">
            {'}'}
          </span>
        </div>
        <p className="hero__slogan">{HERO.slogan}</p>
        <div className="hero__actions">
          {/* Once inside, Enter just takes you back down and the Leave gag is over */}
          <button
            type="button"
            className="btn btn--pink"
            onClick={() => (entered ? scrollToId('why') : onEnter(emblem.current))}
          >
            {HERO.enter}
          </button>
          {!entered && <RunawayButton boundsRef={root} onGiveUp={() => onEnter(emblem.current, { via: 'leave' })} />}
        </div>
      </div>
    </section>
  )
}
