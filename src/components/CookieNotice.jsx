import { COOKIES } from '../content/copy'
import './CookieNotice.css'

export default function CookieNotice({ onChoose }) {
  return (
    <section className="cookie" aria-label={COOKIES.label}>
      <p className="cookie__text">{COOKIES.body}</p>
      <div className="cookie__actions">
        <button type="button" className="cookie__btn" onClick={() => onChoose('declined')}>
          {COOKIES.decline}
        </button>
        <button type="button" className="cookie__btn" onClick={() => onChoose('accepted')}>
          {COOKIES.accept}
        </button>
      </div>
    </section>
  )
}
