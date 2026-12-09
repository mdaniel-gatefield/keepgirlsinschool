import { useEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { toPng } from 'html-to-image'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { recordCard, track } from '../lib/analytics'
import { CARD, STATES } from '../content/copy'
import IdCard from '../components/card/IdCard'
import SignaturePad from '../components/card/SignaturePad'
import { CARD_THEMES } from '../content/cardThemes'
import { tintSignature } from '../lib/tintSignature'
import './CitizenCard.css'

const newId = () =>
  `GEP-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
const today = () => new Date().toLocaleDateString('en-GB')

const EMPTY = { name: '', state: '', photo: null, signature: null, theme: 'purple', slogan: CARD.slogans[0] }

export default function CitizenCard() {
  const root = useRef(null)
  const cardRef = useRef(null)
  const formRef = useRef(null)
  const [step, setStep] = useState(0) // 0 intro, 1 who, 2 style, 3 ready
  const [data, setData] = useState(EMPTY)
  const [gepId, setGepId] = useState(newId)
  const [tinted, setTinted] = useState(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const date = useMemo(() => today(), [])

  const theme = CARD_THEMES.find((t) => t.id === data.theme)
  const set = (patch) => setData((d) => ({ ...d, ...patch }))

  useEffect(() => {
    let alive = true
    tintSignature(data.signature, theme.ink).then((url) => alive && setTinted(url))
    return () => {
      alive = false
    }
  }, [data.signature, theme.ink])

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.cc__card'), {
        xPercent: -60,
        rotation: -18,
        opacity: 0,
        duration: 1.2,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from(q('.cc__title, .cc__intro'), {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
    },
    { scope: root },
  )

  // Animate each step's panel in, and move focus to it for keyboard users.
  useEffect(() => {
    if (!formRef.current || step === 0) return
    gsap.fromTo(formRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' })
    formRef.current.querySelector('h3')?.focus()
  }, [step])

  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set({ photo: reader.result })
    reader.readAsDataURL(file)
  }

  const generate = (e) => {
    e.preventDefault()
    recordCard({
      gepId,
      name: data.name.trim(),
      state: data.state,
      color: data.theme,
      slogan: data.slogan,
      hasPhoto: Boolean(data.photo),
      hasSignature: Boolean(data.signature),
    })
    setStep(3)
    if (!prefersReducedMotion()) {
      gsap
        .timeline()
        .to(cardRef.current, { rotationY: 360, scale: 1.06, duration: 0.9, ease: 'power3.inOut' })
        .to(cardRef.current, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
        .fromTo(root.current.querySelector('.idcard__stamp'), { scale: 3, opacity: 0 }, { scale: 1, opacity: 0.5, duration: 0.4, ease: 'power4.in' }, '-=0.3')
    }
  }

  const render = () =>
    toPng(cardRef.current, { pixelRatio: 3, cacheBust: true, style: { transform: 'none', boxShadow: 'none' } })

  const fileName = () => `gep-citizen-card-${gepId}.png`

  const download = async () => {
    setBusy(true)
    try {
      const url = await render()
      const a = document.createElement('a')
      a.href = url
      a.download = fileName()
      a.click()
      track('card_download', { gepId })
    } catch {
      setNote('Sorry, we couldn’t make the image. Try again?')
    }
    setBusy(false)
  }

  const share = async () => {
    setBusy(true)
    setNote('')
    try {
      const url = await render()
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], fileName(), { type: 'image/png' })
      const payload = {
        title: 'My Girls’ Education Party card',
        text: 'I just joined the Girls’ Education Party. Keep every girl in school! Get yours:',
        url: location.origin,
      }
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ ...payload, files: [file] })
      } else if (navigator.share) {
        await navigator.share(payload)
      } else {
        await navigator.clipboard.writeText(`${payload.text} ${payload.url}`)
        setNote('Link copied. Download your card and post it with the link!')
      }
      track('card_share', { gepId })
    } catch (err) {
      if (err?.name !== 'AbortError') setNote('Sharing isn’t available here. Download your card instead.')
    }
    setBusy(false)
  }

  const again = () => {
    setData(EMPTY)
    setGepId(newId())
    setNote('')
    setStep(1)
  }

  return (
    <section id="citizen-card" className="section cc" ref={root} aria-labelledby="cc-title">
      <header className="cc__header">
        <h2 id="cc-title" className="display-title cc__title">
          Get your citizen card
        </h2>
        <p className="cc__intro">{CARD.intro}</p>
      </header>

      <div className="cc__layout">
        <div className="cc__card">
          <IdCard
            ref={cardRef}
            theme={data.theme}
            name={data.name.trim()}
            state={data.state}
            date={date}
            gepId={gepId}
            slogan={data.slogan}
            photo={data.photo}
            signature={tinted}
          />
        </div>

        <div className="cc__panel">
          {step === 0 && (
            <div className="cc__start">
              <button type="button" className="btn btn--pink" onClick={() => setStep(1)}>
                {CARD.cta}
              </button>
            </div>
          )}

          {step === 1 && (
            <form
              ref={formRef}
              className="cc__form"
              onSubmit={(e) => {
                e.preventDefault()
                setStep(2)
              }}
            >
              <p className="cc__step">Step 01 · Tell us who you are</p>
              <h3 tabIndex={-1}>{CARD.step1}</h3>

              <label className="cc__label" htmlFor="cc-name">
                Full name
              </label>
              <input
                id="cc-name"
                className="cc__input"
                value={data.name}
                onChange={(e) => set({ name: e.target.value })}
                maxLength={32}
                required
                autoComplete="name"
                placeholder="e.g. Amina Bello"
              />

              <label className="cc__label" htmlFor="cc-state">
                State <span>(optional)</span>
              </label>
              <select id="cc-state" className="cc__input" value={data.state} onChange={(e) => set({ state: e.target.value })}>
                <option value="">Choose your state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              <span className="cc__label" id="cc-photo-label">
                Portrait <span>(optional)</span>
              </span>
              <div className="cc__photo-row">
                <label className="btn btn--ghost cc__upload">
                  {data.photo ? 'Change photo' : 'Upload photo'}
                  <input type="file" accept="image/*" onChange={onPhoto} className="sr-only" aria-labelledby="cc-photo-label" />
                </label>
                {data.photo && (
                  <button type="button" className="cc__link" onClick={() => set({ photo: null })}>
                    Remove
                  </button>
                )}
              </div>

              <label className="cc__label" htmlFor="cc-sign">
                Handwritten signature <span>(optional)</span>
              </label>
              <SignaturePad id="cc-sign" onChange={(signature) => set({ signature })} />

              <p className="cc__privacy">{CARD.privacy}</p>
              <button type="submit" className="btn btn--pink" disabled={!data.name.trim()}>
                Continue
              </button>
            </form>
          )}

          {step === 2 && (
            <form ref={formRef} className="cc__form" onSubmit={generate}>
              <p className="cc__step">Step 02 · Make it yours</p>
              <h3 tabIndex={-1}>{CARD.step2}</h3>

              <fieldset className="cc__fieldset">
                <legend className="cc__label">Card colour</legend>
                <div className="cc__swatches">
                  {CARD_THEMES.map((t) => (
                    <label key={t.id} className="cc__swatch">
                      <input
                        type="radio"
                        name="theme"
                        value={t.id}
                        checked={data.theme === t.id}
                        onChange={() => set({ theme: t.id })}
                      />
                      <span className="cc__swatch-dot" style={{ background: t.swatch }} />
                      {t.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="cc__fieldset">
                <legend className="cc__label">Slogan</legend>
                <div className="cc__slogans">
                  {CARD.slogans.map((s) => (
                    <label key={s} className="cc__slogan">
                      <input type="radio" name="slogan" value={s} checked={data.slogan === s} onChange={() => set({ slogan: s })} />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="cc__row">
                <button type="button" className="cc__link" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button type="submit" className="btn btn--pink">
                  Generate my card
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div ref={formRef} className="cc__form cc__done">
              <p className="cc__step">Step 03 · Your card is ready!</p>
              <h3 tabIndex={-1}>{CARD.step3}</h3>
              <p>
                Welcome, <strong>{data.name.trim()}</strong>. Your GEP ID is <strong>{gepId}</strong>.
              </p>
              <div className="cc__actions">
                <button type="button" className="btn btn--pink" onClick={download} disabled={busy}>
                  Download my card
                </button>
                <button type="button" className="btn" onClick={share} disabled={busy}>
                  Share my card
                </button>
                <button type="button" className="cc__link" onClick={again}>
                  Make another card
                </button>
              </div>
              <p className="cc__note" role="status">
                {note}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
