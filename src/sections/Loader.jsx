import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import titleHero from '../assets/img/hero section text.svg'
import bus from '../assets/img/bus.webp'
import school from '../assets/img/school.webp'
import head1 from '../assets/img/girl1-head.webp'
import head2 from '../assets/img/girl2-head.webp'
import PerspectiveRoad from '../components/art/PerspectiveRoad'
import './Loader.css'

// Everything the first screens need, so the bus waits at the school until loaded.
const CRITICAL = Object.values(
  import.meta.glob(
    [
      '../assets/img/{logo,bg-paper-tile,bg-paper-tile-sm,girl1,girl2,books,book-pile,menu}.webp',
      '../assets/img/logo-badge.png',
    ],
    { eager: true, import: 'default' },
  ),
)

function preload(srcs) {
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise((res) => {
          const img = new Image()
          img.onload = img.onerror = res
          img.src = src
        }),
    ),
  )
}

export default function Loader({ onReveal, onDone }) {
  const root = useRef(null)

  useGSAP(
    () => {
      const ready = Promise.all([document.fonts.ready, preload(CRITICAL)])
      const reduced = prefersReducedMotion()
      const q = gsap.utils.selector(root)

      const tl = gsap.timeline()
      tl.from(q('.loader__title'), { scale: 0.6, y: 40, opacity: 0, duration: 0.8, ease: 'back.out(2.2)' })
        .from(q('.loader__school'), { y: 60, opacity: 0, duration: 0.6, ease: 'back.out(1.8)' }, '-=0.4')

      if (!reduced) {
        // Bus drives in from the left edge of the screen to the school gate.
        tl.fromTo(
          q('.loader__bus'),
          { x: (_, el) => -((el.offsetParent?.getBoundingClientRect().left ?? 0) + el.offsetLeft + el.offsetWidth) },
          { x: 0, duration: 2.4, ease: 'power2.inOut' },
          '-=0.2',
        )
        gsap.to(q('.loader__bus-body'), { y: -6, duration: 0.18, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        gsap.to(q('.loader__head'), {
          y: -4,
          rotation: 'random(-8, 8)',
          duration: 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: 0.08,
        })
      }

      tl.add(() => {
        tl.pause()
        // Dev only: /?holdloader freezes the loader here for design review.
        if (import.meta.env.DEV && new URLSearchParams(location.search).has('holdloader')) return
        ready.then(() => tl.resume())
      })
      tl.to(q('.loader__bus'), { x: 40, scale: 0.6, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .to(q('.loader__school'), { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: 'power1.inOut' }, '<0.2')
        .to(root.current, {
          clipPath: 'inset(0 0 100% 0)',
          duration: reduced ? 0.3 : 0.9,
          ease: 'power3.inOut',
          // Start the hero intro as the wipe begins so the two overlap
          onStart: onReveal,
          onComplete: onDone,
        })
    },
    { scope: root },
  )

  return (
    <div className="loader paper-bg" ref={root} role="status" aria-label="Loading the Girls’ Education Party">
      <div className="loader__title">
        <p className="loader__kicker" aria-hidden="true">
          WE ARE THE
        </p>
        <img className="loader__title-img" src={titleHero} alt="" />
      </div>
      <div className="loader__scene">
        <img className="loader__school" src={school} alt="" />
        <div className="loader__bus">
          <div className="loader__bus-body">
            <img className="loader__head loader__head--1" src={head1} alt="" />
            <img className="loader__head loader__head--2" src={head2} alt="" />
            <img className="loader__bus-img" src={bus} alt="" />
          </div>
        </div>
        <PerspectiveRoad className="loader__road" />
      </div>
    </div>
  )
}
