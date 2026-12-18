import { forwardRef } from 'react'
import memberPost from '../../assets/img/generator/member-post.jpg'
import memberStory from '../../assets/img/generator/member-story.jpg'
import posterPost from '../../assets/img/generator/poster-post.jpg'
import posterStory from '../../assets/img/generator/poster-story.jpg'
import cardPurple from '../../assets/img/generator/idcard-purple.svg'
import cardBlush from '../../assets/img/generator/idcard-blush.svg'
import cardPink from '../../assets/img/generator/idcard-pink.svg'
import cardOrange from '../../assets/img/generator/idcard-orange.svg'
import { CARD_THEMES } from '../../content/cardThemes'
import './Posters.css'

/*
 * The designer's original artwork is the background of every poster; only the
 * visitor's details are layered on top. Each format has its own artwork and
 * its own aspect ratio (width / height of the artwork image).
 */
const ART = {
  member: { post: [memberPost, 1080 / 1440], story: [memberStory, 1076 / 1928] },
  campaign: { post: [posterPost, 1080 / 1440], story: [posterStory, 1067 / 1911] },
}
const ID_CARDS = { purple: cardPurple, blush: cardBlush, pink: cardPink, orange: cardOrange }

function Shell({ kind, format, label, children }, ref) {
  const [src, ratio] = ART[kind][format]
  return (
    <div className="poster-frame">
      <div className={`poster poster--${kind} poster--${format}`} ref={ref} role="img" aria-label={label} style={{ aspectRatio: ratio }}>
        <img className="poster__art" src={src} alt="" />
        {children}
      </div>
    </div>
  )
}
const PosterShell = forwardRef(Shell)

/** Membership poster: the chosen colour of the original ID card, filled in, on the star. */
export const MemberPoster = forwardRef(function MemberPoster({ card, theme, format = 'post' }, ref) {
  const ink = CARD_THEMES.find((t) => t.id === theme)?.ink
  return (
    <PosterShell ref={ref} kind="member" format={format} label="Your Girls’ Education Party membership card">
      <div className="poster__card" style={{ '--ink': ink }}>
        <img className="poster__card-art" src={ID_CARDS[theme]} alt="" />
        {card.photo && <img className="poster__card-photo" src={card.photo} alt="" />}
        <span className="poster__card-value poster__card-value--name">{card.name}</span>
        <span className="poster__card-value poster__card-value--place">{card.state}</span>
        <span className="poster__card-value poster__card-value--date">{card.date}</span>
        <span className="poster__card-value poster__card-value--initials">{card.initials}</span>
      </div>
    </PosterShell>
  )
})

/** Campaign poster: the candidate's cut-out on the star, with their name and seat. */
export const CampaignPoster = forwardRef(function CampaignPoster({ name, position, photo, format = 'post' }, ref) {
  return (
    <PosterShell ref={ref} kind="campaign" format={format} label={`Campaign poster: ${name || 'Name'} for ${position || 'position'}`}>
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
