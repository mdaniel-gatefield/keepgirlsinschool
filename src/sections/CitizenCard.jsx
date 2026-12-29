import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { toPng } from 'html-to-image'
import { gsap, scrollToId } from '../lib/motion'
import { recordCard, recordPoster, shareUrl, track } from '../lib/analytics'
import { gaEvent } from '../lib/googleAnalytics'
import { recordMembershipCard, recordCampaignPoster } from '../lib/submissions'
import { cutOut } from '../lib/cutout'
import { CARD, STATES } from '../content/copy'
import { CARD_THEMES, FORMATS } from '../content/cardThemes'
import { MemberPoster, CampaignPoster } from '../components/card/Posters'
import PositionPicker from '../components/card/PositionPicker'
import flag from '../assets/img/flag.webp'
import badgeDark from '../assets/img/badge-dark.webp'
import './CitizenCard.css'

const newId = () =>
  `GEP-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
const isoToday = () => {
  const d = new Date() // local date, not UTC, so it's never a day off
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const formatDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '')
const EXPORT_WIDTH = 1080 // px, the shared image's width
const IS_WEBKIT =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent)))

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

/**
 * Save and share for a poster node. Every attempt is tracked (with how it
 * ended), and onFirst(action) runs the first time one succeeds, so each card
 * or poster is recorded once however many times it's shared. onDone(action)
 * runs after every save or share that succeeds: never for one that failed,
 * was cancelled, or only copied the link.
 */
function usePosterExport(ref, { kind, fileName, onFirst, onDone }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const recorded = useRef(false)
  // If the phone refused to open the share sheet because making the image
  // took too long after the tap, the finished image waits here briefly so the
  // next tap can share it straight away.
  const ready = useRef(null)

  const render = async () => {
    const node = ref.current
    // Every picture in the design (background artwork, ID card, photo) must
    // be loaded first, or it's missing from the image.
    await Promise.all([...node.querySelectorAll('img')].map((img) => img.decode().catch(() => {})))
    const options = {
      pixelRatio: EXPORT_WIDTH / node.offsetWidth,
      cacheBust: true,
      style: { borderRadius: '0' }, // square corners, like the artwork (the preview is rounded)
    }
    // Safari (and every browser on iPhone) can leave pictures out of the
    // first render, so render once to warm up, then use the second.
    if (IS_WEBKIT) await toPng(node, options)
    return toPng(node, options)
  }
  const succeeded = (action) => {
    if (recorded.current) return
    recorded.current = true
    onFirst(action)
  }

  const save = async () => {
    setBusy(true)
    setNote('')
    try {
      const a = document.createElement('a')
      a.href = await render()
      a.download = fileName()
      a.click()
      track(`${kind}_save`, { result: 'saved' })
      succeeded('save')
      onDone('save')
    } catch {
      track(`${kind}_save`, { result: 'failed' })
      setNote('Sorry, we couldn’t make the image. Try again?')
    } finally {
      setBusy(false)
    }
  }

  const share = async (text) => {
    setBusy(true)
    setNote('')
    let method = 'none'
    const waiting = ready.current && Date.now() - ready.current.at < 30000 ? ready.current.file : null
    try {
      let file = waiting
      if (!file) {
        const blob = await (await fetch(await render())).blob()
        file = new File([blob], fileName(), { type: 'image/png' })
      }
      ready.current = null
      const payload = { title: 'Girls’ Education Party', text, url: shareUrl(kind) }
      let result = 'shared'
      if (navigator.canShare?.({ files: [file] })) {
        method = 'image'
        // The image on its own: with text and a link alongside, apps like
        // WhatsApp and Instagram keep the link and drop the picture.
        await navigator.share({ files: [file] }).catch((e) => {
          if (e?.name === 'NotAllowedError') e.file = file
          throw e
        })
      } else if (navigator.share) {
        method = 'link'
        await navigator.share(payload)
      } else {
        method = 'clipboard'
        await navigator.clipboard.writeText(`${text} ${payload.url}`)
        result = 'link_copied'
        setNote('Link copied! Save your image and post it with the link.')
      }
      track(`${kind}_share`, { method, result })
      succeeded('share')
      if (result === 'shared') onDone('share')
    } catch (err) {
      const cancelled = err?.name === 'AbortError'
      if (err?.name === 'NotAllowedError' && err.file) {
        ready.current = { file: err.file, at: Date.now() }
        track(`${kind}_share`, { method, result: 'retry' })
        setNote('Your image is ready. Tap “Share my card” again.')
        return
      }
      track(`${kind}_share`, { method, result: cancelled ? 'cancelled' : 'failed' })
      if (!cancelled) setNote('Sharing isn’t available here. Save the image instead.')
    } finally {
      setBusy(false)
    }
  }

  return { busy, note, save, share }
}

// The buttons always look ready, as in the design. Without a name yet, a
// click points the visitor to the name field instead of exporting.
function Preview({ frame, children, busy, note, onShare, onSave, nameId }) {
  const [hint, setHint] = useState('')
  const guard = (run) => () => {
    const field = document.getElementById(nameId)
    if (!field.value.trim()) {
      setHint('Add your name first, then save or share.')
      field.focus()
      return
    }
    setHint('')
    run()
  }
  const message = hint || note
  return (
    <div className="cc__preview-col">
      <div className="cc__preview" style={{ '--frame': frame }}>
        {children}
        <div className="cc__preview-actions">
          <button type="button" className="cc__pill" onClick={guard(onShare)} disabled={busy}>
            Share my card
          </button>
          <button type="button" className="cc__pill" onClick={guard(onSave)} disabled={busy}>
            Save image
          </button>
        </div>
      </div>
      <p className="cc__note" role="status">
        {message}
      </p>
    </div>
  )
}

function UploadBox({ id, photo, status, onFile, onRemove }) {
  return (
    <div className="cc__upload-row">
      <label className={`cc__upload ${photo ? 'has-photo' : ''}`} htmlFor={id}>
        {photo ? <img src={photo} alt="" /> : null}
        <span>{status ?? (photo ? 'Change image' : 'Upload image')}</span>
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) onFile(file)
          }}
        />
      </label>
      {photo && (
        <button type="button" className="cc__link" onClick={onRemove}>
          Remove
        </button>
      )}
    </div>
  )
}

function FormHead({ copy, onBack }) {
  return (
    <>
      <button type="button" className="cc__back" onClick={onBack}>
        ← Back
      </button>
      <h3 className="cc__form-title" tabIndex={-1}>
        {copy.title}
      </h3>
      <p className="cc__form-body">{copy.body}</p>
    </>
  )
}

/** Post (feed) or Story: each has its own artwork. The form keeps its values. */
function FormatPicker({ name, value, onChange }) {
  return (
    <fieldset className="cc__fieldset cc__formats">
      <legend className="cc__label">Format</legend>
      <div className="cc__format-options">
        {FORMATS.map((f) => (
          <label key={f.id} className="cc__format">
            <input type="radio" name={name} value={f.id} checked={value === f.id} onChange={() => onChange(f.id)} />
            <span>{f.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function MemberBuilder({ onBack }) {
  const [format, setFormat] = useState('post')
  const poster = useRef(null)
  const [gepId] = useState(newId)
  const [d, setD] = useState({ photo: null, name: '', state: '', date: isoToday(), initials: '', theme: 'purple' })
  const set = (patch) => setD((v) => ({ ...v, ...patch }))
  const theme = CARD_THEMES.find((t) => t.id === d.theme)
  const ex = usePosterExport(poster, {
    kind: 'card',
    fileName: () => `gep-membership-card-${gepId}-${format}.png`,
    onDone: (action) => {
      gaEvent(`card_${action}`, { format })
      recordMembershipCard({
        action,
        format,
        name: d.name.trim(),
        place: d.state || 'Nigeria', // as shown on the card
        date: d.date,
        initials: d.initials.trim(),
        colour: theme.label,
      })
    },
    onFirst: (action) =>
      recordCard({
        firstAction: action,
        gepId,
        name: d.name.trim(),
        state: d.state,
        color: d.theme,
        hasPhoto: Boolean(d.photo),
        hasInitials: Boolean(d.initials.trim()),
      }),
  })

  return (
    <div className="cc__builder">
      <form className="cc__form" onSubmit={(e) => e.preventDefault()}>
        <FormHead copy={CARD.member} onBack={onBack} />
        <FormatPicker name="member-format" value={format} onChange={setFormat} />

        <UploadBox id="cc-member-photo" photo={d.photo} onFile={async (f) => {
            track('card_photo_upload')
            set({ photo: await readFile(f) })
          }} onRemove={() => set({ photo: null })} />

        <label className="cc__label" htmlFor="cc-name">
          Full name
        </label>
        <input
          id="cc-name"
          className="cc__input"
          value={d.name}
          onChange={(e) => set({ name: e.target.value })}
          maxLength={32}
          autoComplete="name"
          placeholder="e.g. Amina Bello"
        />

        <div className="cc__row">
          <div className="cc__field">
            <label className="cc__label" htmlFor="cc-state">
              Place of issue
            </label>
            <select id="cc-state" className="cc__input" value={d.state} onChange={(e) => set({ state: e.target.value })}>
              <option value="">Nigeria</option>
              {STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="cc__field">
            <label className="cc__label" htmlFor="cc-date">
              Date of issue
            </label>
            <input id="cc-date" type="date" className="cc__input" value={d.date} onChange={(e) => set({ date: e.target.value })} />
          </div>
        </div>

        <div className="cc__row">
          <div className="cc__field">
            <label className="cc__label" htmlFor="cc-initials">
              Name initials
            </label>
            <input
              id="cc-initials"
              className="cc__input"
              value={d.initials}
              onChange={(e) => set({ initials: e.target.value.toUpperCase() })}
              maxLength={4}
              placeholder="e.g. AB"
            />
          </div>
          <fieldset className="cc__field cc__fieldset">
            <legend className="cc__label">
              Card colour <span className="cc__swatch-name">· {theme.label}</span>
            </legend>
            <div className="cc__swatches">
              {CARD_THEMES.map((t) => (
                <label key={t.id} className="cc__swatch" title={t.label}>
                  <input type="radio" name="theme" value={t.id} checked={d.theme === t.id} onChange={() => set({ theme: t.id })} />
                  <span className="cc__swatch-dot" style={{ background: t.swatch }} />
                  <span className="sr-only">{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <p className="cc__privacy">{CARD.privacy}</p>
      </form>

      <Preview
        frame="var(--pink)"
        busy={ex.busy}
        note={ex.note}
        nameId="cc-name"
        onSave={ex.save}
        onShare={() => ex.share('I just joined the Girls’ Education Party. Keep every girl in school! Get your card:')}
      >
        <MemberPoster
          ref={poster}
          theme={d.theme}
          format={format}
          card={{
            name: d.name.trim(),
            state: d.state || 'Nigeria',
            date: formatDate(d.date),
            gepId,
            photo: d.photo,
            initials: d.initials.trim(),
          }}
        />
      </Preview>
    </div>
  )
}

function PosterBuilder({ onBack }) {
  const [format, setFormat] = useState('post')
  const poster = useRef(null)
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [original, setOriginal] = useState(null)
  const [cutout, setCutout] = useState(null)
  const [status, setStatus] = useState('idle') // idle | working | done | failed
  const [useOriginal, setUseOriginal] = useState(false)
  const job = useRef(0)
  const photoInUse = useOriginal || status === 'failed' ? original : cutout
  const ex = usePosterExport(poster, {
    kind: 'poster',
    fileName: () => `gep-campaign-poster-${(name.trim() || 'me').toLowerCase().replace(/\W+/g, '-')}-${format}.png`,
    onDone: (action) => {
      gaEvent(`poster_${action}`, { format })
      recordCampaignPoster({ action, format, name: name.trim(), position: position.trim() })
    },
    onFirst: (action) =>
      recordPoster({
        firstAction: action,
        position: position.trim(),
        hasPhoto: Boolean(photoInUse),
        backgroundRemoved: Boolean(photoInUse) && photoInUse === cutout,
      }),
  })

  const onFile = async (file) => {
    const id = ++job.current
    const src = await readFile(file)
    setOriginal(src)
    setCutout(null)
    setUseOriginal(false)
    setStatus('working')
    track('poster_photo_upload')
    const t0 = performance.now()
    try {
      const out = await cutOut(src)
      if (id !== job.current) return
      track('poster_background_removal', { ok: true, ms: Math.round(performance.now() - t0) })
      setCutout(out)
      setStatus('done')
    } catch (err) {
      if (id !== job.current) return
      track('poster_background_removal', { ok: false, ms: Math.round(performance.now() - t0), reason: String(err?.message || err).slice(0, 80) })
      setStatus('failed')
    }
  }

  const remove = () => {
    job.current++
    setOriginal(null)
    setCutout(null)
    setStatus('idle')
  }

  const photo = photoInUse
  const uploadStatus = status === 'working' ? 'Removing background…' : null

  return (
    <div className="cc__builder">
      <form className="cc__form" onSubmit={(e) => e.preventDefault()}>
        <FormHead copy={CARD.poster} onBack={onBack} />
        <FormatPicker name="poster-format" value={format} onChange={setFormat} />

        <UploadBox id="cc-poster-photo" photo={original} status={uploadStatus} onFile={onFile} onRemove={remove} />
        {status === 'failed' && (
          <p className="cc__hint">We couldn’t find a person in that photo, so it’s shown as it is.</p>
        )}
        {status === 'done' && (
          <label className="cc__check">
            <input type="checkbox" checked={useOriginal} onChange={(e) => {
                setUseOriginal(e.target.checked)
                track('poster_keep_original_background', { on: e.target.checked })
              }} />
            Keep the original background
          </label>
        )}

        <label className="cc__label" htmlFor="cc-poster-name">
          Name
        </label>
        <input
          id="cc-poster-name"
          className="cc__input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="e.g. Miriam"
        />

        <label className="cc__label" htmlFor="cc-position">
          Position
        </label>
        <PositionPicker
          id="cc-position"
          value={position}
          onChange={setPosition}
          options={CARD.positions}
          maxLength={24}
          placeholder="e.g. President"
        />

        <p className="cc__privacy">{CARD.posterPrivacy}</p>
      </form>

      <Preview
        frame="var(--orange)"
        busy={ex.busy || status === 'working'}
        note={ex.note}
        nameId="cc-poster-name"
        onSave={ex.save}
        onShare={() => ex.share('I’m running with the Girls’ Education Party. Keep every girl in school! Make yours:')}
      >
        <CampaignPoster ref={poster} format={format} name={name.trim()} position={position.trim()} photo={photo} />
      </Preview>
    </div>
  )
}

function Side({ side }) {
  return (
    <div className={`cc__side cc__side--${side}`} aria-hidden="true">
      <img className="cc__badge" src={badgeDark} alt="" />
      <img className="cc__flag" src={flag} alt="" />
    </div>
  )
}

export default function CitizenCard() {
  const root = useRef(null)
  const [mode, setMode] = useState('choose') // choose | member | poster
  const first = useRef(true)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.from(q('.cc__title, .cc__intro, .cc__choice'), {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from(q('.cc__side--l'), { xPercent: -120, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from(q('.cc__side--r'), { xPercent: 120, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
    },
    { scope: root },
  )

  // Bring each screen in, and move focus to it for keyboard users
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const stage = root.current.querySelector('.cc__stage')
    gsap.fromTo(stage, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' })
    stage.querySelector('h3, .cc__choice')?.focus()
    // Screens differ in height: bring the top back into view if it scrolled off
    if (root.current.getBoundingClientRect().top < -40) scrollToId('citizen-card', { duration: 0.8 })
  }, [mode])

  const open = (m) => {
    track(m === 'member' ? 'card_builder_open' : 'poster_builder_open')
    setMode(m)
  }

  return (
    <section id="citizen-card" className={`section cc ${mode === 'choose' ? '' : 'cc--building'}`} ref={root} aria-labelledby="cc-title">
      <Side side="l" />
      <Side side="r" />

      <div className="cc__stage">
        {mode === 'choose' ? (
          <>
            <header className="cc__header">
              <h2 id="cc-title" className="display-title cc__title">
                {CARD.title}
              </h2>
              <p className="cc__intro">
                {CARD.intro[0]}
                <br />
                {CARD.intro[1]}
              </p>
            </header>
            <div className="cc__choices">
              <button type="button" className="cc__choice cc__choice--member" onClick={() => open('member')}>
                <span className="cc__choice-title">{CARD.member.title}</span>
                <span className="cc__choice-body">{CARD.member.body}</span>
              </button>
              <button type="button" className="cc__choice cc__choice--poster" onClick={() => open('poster')}>
                <span className="cc__choice-title">{CARD.poster.title}</span>
                <span className="cc__choice-body">{CARD.poster.body}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="cc-title" className="sr-only">
              {CARD.title}
            </h2>
            {mode === 'member' ? <MemberBuilder onBack={() => setMode('choose')} /> : <PosterBuilder onBack={() => setMode('choose')} />}
          </>
        )}
      </div>
    </section>
  )
}
