import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, scrollToId } from '../lib/motion'
import { SPREAD } from '../content/copy'
import { track } from '../lib/analytics'
import bus from '../assets/img/bus.webp'
import head1 from '../assets/img/girl1-head.webp'
import head2 from '../assets/img/girl2-head.webp'
import './SpreadTheWord.css'

export default function SpreadTheWord() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.spread__title, .spread p, .spread .btn'), {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
      // The danfo drives across as you scroll past
      gsap.fromTo(
        q('.spread__bus'),
        { x: '-30vw' },
        { x: '110vw', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1 } },
      )
    },
    { scope: root },
  )

  return (
    <section id="spread" className="section spread" ref={root} aria-labelledby="spread-title">
      <h2 id="spread-title" className="display-title spread__title">
        {SPREAD.title}
      </h2>
      {SPREAD.body.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <p className="spread__slogan">{SPREAD.slogan}</p>
      <button type="button" className="btn" onClick={() => {
          track('back_to_top')
          scrollToId('hero', { duration: 2.2 })
        }}>
        ↑ {SPREAD.top}
      </button>

      <div className="spread__bus" aria-hidden="true">
        <img className="spread__head spread__head--1" src={head1} alt="" />
        <img className="spread__head spread__head--2" src={head2} alt="" />
        <img src={bus} alt="" />
      </div>
    </section>
  )
}
