import { SOCIALS, DISCLAIMER, COOKIES } from '../content/copy'
import { track } from '../lib/analytics'
import title from '../assets/img/title-hero-curved.webp'
import badgePink from '../assets/img/badge-pink.webp'
import desk from '../assets/img/desk.webp'
import school from '../assets/img/school.webp'
import './Footer.css'

// Social hrefs come from content/copy.js; until the team supplies them the
// pills show without linking anywhere.
export default function Footer({ onCookieSettings }) {
  return (
    <footer className="footer">
      <div className="footer__stamps footer__stamps--l" aria-hidden="true">
        <img src={badgePink} alt="" />
        <img src={badgePink} alt="" />
      </div>
      <div className="footer__stamps footer__stamps--r" aria-hidden="true">
        <img src={badgePink} alt="" />
        <img src={badgePink} alt="" />
      </div>

      <div className="footer__row">
        <img className="footer__sticker footer__sticker--desk" src={desk} alt="" />
        <div className="footer__main">
          <img className="footer__title" src={title} alt="Girls’ Education Party" />
          <ul className="footer__socials">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a
                    className="footer__pill"
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => track('social_click', { network: s.label.toLowerCase() })}
                  >
                    {s.label}
                  </a>
                ) : (
                  <span className="footer__pill">{s.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <img className="footer__sticker footer__sticker--school" src={school} alt="" />
      </div>

      <p className="footer__disclaimer">{DISCLAIMER}</p>
      {onCookieSettings && (
        <button type="button" className="footer__cookies" onClick={onCookieSettings}>
          {COOKIES.settings}
        </button>
      )}
    </footer>
  )
}
