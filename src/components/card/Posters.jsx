import { forwardRef } from 'react'
import IdCard from './IdCard'
import title from '../../assets/img/title-hero-curved.webp'
import badgeDark from '../../assets/img/badge-dark.webp'
import badgePink from '../../assets/img/badge-pink.webp'
import flag from '../../assets/img/flag.webp'
import './Posters.css'

const TAGLINE = 'I stand for girls’ education in Nigeria'
const SITE = 'www.keepgirlsinschool.ng'

// A plump five-point star, like the cut-paper star in the designs
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 23 : 50
  const a = (Math.PI / 5) * i - Math.PI / 2
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(53 + r * Math.sin(a)).toFixed(2)}`
}).join(' ')

function Star({ color, className }) {
  return (
    <svg className={`poster__star ${className ?? ''}`} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={STAR} fill={color} stroke={color} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
}

function Shell({ children, className, label }, ref) {
  return (
    <div className="poster-frame">
      <div className={`poster ${className}`} ref={ref} role="img" aria-label={label}>
        <img className="poster__title" src={title} alt="" />
        {children}
        <p className="poster__tagline">{TAGLINE}</p>
        <p className="poster__url">{SITE}</p>
      </div>
    </div>
  )
}
const PosterShell = forwardRef(Shell)

/** Membership card poster: the citizen card pinned over a star. */
export const MemberPoster = forwardRef(function MemberPoster({ card, theme }, ref) {
  // The star contrasts with the card: pink behind an orange card, orange otherwise
  const star = theme === 'orange' ? 'var(--pink-light)' : 'var(--orange)'
  return (
    <PosterShell ref={ref} className="poster--member" label="Your Girls’ Education Party membership card">
      <Star color={star} />
      <div className="poster__card">
        <IdCard theme={theme} {...card} />
      </div>
      <img className="poster__badge poster__badge--member" src={badgePink} alt="" />
    </PosterShell>
  )
})

/** Campaign poster: the candidate cut out over a star, with their name and seat. */
export const CampaignPoster = forwardRef(function CampaignPoster({ name, position, photo }, ref) {
  return (
    <PosterShell ref={ref} className="poster--campaign" label={`Campaign poster: ${name || 'Name'} for ${position || 'position'}`}>
      <img className="poster__badge poster__badge--campaign" src={badgeDark} alt="" />
      <Star color="var(--pink-light)" />
      <img className="poster__flag" src={flag} alt="" />
      {photo && <img className="poster__person" src={photo} alt="" />}
      <div className="poster__name">
        <span className="poster__name-main">{name || 'Name'}</span>
        <span className="poster__name-for">
          for <b>{position || 'Position'}</b>
        </span>
      </div>
    </PosterShell>
  )
})
