import { forwardRef } from 'react'
import { CARD } from '../../content/copy'
import logo from '../../assets/img/logo.webp'
import './IdCard.css'

const Stars = ({ n }) => (
  <span className="idcard__stars" aria-hidden="true">
    {'★'.repeat(n)}
  </span>
)

/**
 * The GEP citizen membership card, drawn in HTML/CSS so the colourway can
 * change and it exports crisply. Sized with container query units, so it
 * looks the same at any width.
 */
const IdCard = forwardRef(function IdCard({ theme, name, state, date, gepId, photo, signature }, ref) {
  return (
    <div className="idcard-frame">
      <div className={`idcard idcard--${theme}`} ref={ref}>
        <div className="idcard__head">
          <Stars n={5} />
          <span className="idcard__heading">Membership Card</span>
          <Stars n={5} />
        </div>
        <p className="idcard__party">Girls’ Education Party · Citizen</p>

        <div className="idcard__body">
          <div className="idcard__photo">
            {photo ? <img src={photo} alt="" /> : <span>Your photo</span>}
          </div>

          <div className="idcard__fields">
            <div className="idcard__details">
              <p className="idcard__field">
                <span>Issued to</span>
                <b className="idcard__hand">{name || 'Your name'}</b>
              </p>
              <p className="idcard__field">
                <span>Place of Issue</span>
                <b className="idcard__hand">{state || 'Nigeria'}</b>
              </p>
              <p className="idcard__field">
                <span>Date of Issue</span>
                <b className="idcard__hand">{date}</b>
              </p>
              <p className="idcard__id">
                GEP ID <b>{gepId}</b>
              </p>
            </div>

            <div className="idcard__licence-block">
              <p className="idcard__license-title">License of Membership</p>
              <p className="idcard__license">{CARD.license}</p>
            </div>

            <div className="idcard__sign">
              {signature && <img className="idcard__sig" src={signature} alt="" />}
              <span>Signature of Authorized Member</span>
            </div>
          </div>
        </div>

        <img className="idcard__stamp" src={logo} alt="" />
        <div className="idcard__foot">
          <Stars n={15} />
        </div>
      </div>
    </div>
  )
})

export default IdCard
