import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { MANIFESTO } from '../content/copy'
import books from '../assets/img/books.webp'
import titleManifesto from '../assets/img/title-manifesto.webp'
import stickerFunds from '../assets/img/stickers/girls-just-want-funds.svg'
import './Manifesto.css'

const TILTS = [-3, 2, -1.5]

// Text with a line break after each item but the last
const Lines = ({ lines }) =>
  lines.map((line, k) => (
    <span key={k}>
      {line}
      {k < lines.length - 1 && <br />}
    </span>
  ))

export default function Manifesto() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.manifesto__title'), {
        scale: 0.7,
        rotation: -4,
        opacity: 0,
        duration: 1,
        ease: 'back.out(1.8)',
        scrollTrigger: { trigger: q('.manifesto__title'), start: 'top 85%' },
      })
      gsap.from(q('.commitment'), {
        y: 140,
        rotation: (i) => TILTS[i] * 4,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: q('.manifesto__cards'), start: 'top 80%' },
      })
      if (prefersReducedMotion()) return
      // The books never sit still
      gsap.to(q('.manifesto__books'), {
        y: 'random(-16, 16)',
        rotation: 'random(-10, 10)',
        duration: 'random(1.8, 2.6)',
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
        ease: 'sine.inOut',
      })
    },
    { scope: root },
  )

  // Cards lean toward the cursor
  const onMove = (e) => {
    if (prefersReducedMotion()) return
    const card = e.currentTarget
    const r = card.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(card, { rotationY: x * 12, rotationX: -y * 12, duration: 0.4, ease: 'power2.out' })
  }
  const onLeave = (e) => gsap.to(e.currentTarget, { rotationY: 0, rotationX: 0, duration: 0.6, ease: 'power3.out' })

  return (
    <section id="manifesto" className="section manifesto" ref={root} aria-labelledby="manifesto-title">
      <h2 id="manifesto-title" className="manifesto__title">
        <img src={titleManifesto} alt="Anything for the girlsss: our manifesto" />
        <img className="manifesto__books manifesto__books--l" src={books} alt="" />
        <img className="manifesto__books manifesto__books--r" src={books} alt="" />
      </h2>
      <p className="manifesto__label">Our manifesto</p>

      <ol className="manifesto__cards">
        {MANIFESTO.commitments.map((c, i) => (
          <li key={i} className="commitment-wrap" style={{ '--tilt': `${TILTS[i]}deg` }}>
            <article className="commitment" onPointerMove={onMove} onPointerLeave={onLeave}>
              <h3 className="commitment__title">
                <Lines lines={c.title} />
              </h3>
              <p className="commitment__body">
                <Lines lines={c.body} />
              </p>
            </article>
          </li>
        ))}
      </ol>

      <img className="manifesto__sticker" src={stickerFunds} alt="Girls just want funds to learn" />
    </section>
  )
}
