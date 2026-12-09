import { SOCIALS } from '../content/copy'
import logo from '../assets/img/logo.webp'
import './Footer.css'

const YEAR = new Date().getFullYear()

// Simple footer; social hrefs come from content/copy.js (pending from the team).
export default function Footer() {
  const links = SOCIALS.filter((s) => s.href)
  return (
    <footer className="footer">
      <img className="footer__logo" src={logo} alt="Girls’ Education Party" />
      <p className="footer__slogan">Keep every girl in school.</p>
      {links.length > 0 && (
        <ul className="footer__socials">
          {links.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="footer__small">© {YEAR} Girls’ Education Party</p>
    </footer>
  )
}
