/*
 * Analytics: writes to Supabase over its REST API (see supabase/schema.sql).
 *
 * Needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (the project's
 * publishable key, which can only insert). Without them, or in local dev
 * unless VITE_ANALYTICS_IN_DEV=true, every call is a no-op that logs to the
 * console, so the site works before setup and dev clicks don't pollute data.
 *
 * Privacy: anonymous random ids only (no IP, cookies or fingerprinting), and
 * photos are never sent.
 */

const URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const isBot = typeof navigator !== 'undefined' && (navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent))
const enabled = Boolean(URL && KEY) && !isBot && (!import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_IN_DEV === 'true')

// New-style publishable keys go in the apikey header only; legacy anon JWTs
// also go in Authorization.
const headers = {
  apikey: KEY,
  'Content-Type': 'application/json',
  Prefer: 'return=minimal',
  ...(KEY && !KEY.startsWith('sb_') ? { Authorization: `Bearer ${KEY}` } : {}),
}

function storedId(storage, key) {
  try {
    let id = storage.getItem(key)
    const fresh = !id
    if (fresh) {
      id = crypto.randomUUID()
      storage.setItem(key, id)
    }
    return { id, fresh }
  } catch {
    return { id: null, fresh: true }
  }
}

const session = storedId(sessionStorage, 'gep-session')
const visitor = storedId(localStorage, 'gep-visitor')

async function insert(table, row) {
  if (!enabled) {
    if (import.meta.env.DEV) console.debug('[analytics]', table, row)
    return
  }
  try {
    await fetch(`${URL}/rest/v1/${table}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(row),
      keepalive: true, // lets page_exit finish while the tab closes
    })
  } catch {
    // Analytics must never break the page.
  }
}

/** Any interaction, e.g. track('enter_party', { via: 'enter' }). */
export function track(name, props = {}) {
  return insert('events', { name, props, session_id: session.id, path: location.pathname })
}

/** A membership card, recorded once when it's first saved or shared. */
export function recordCard({ firstAction, gepId, name, state, color, hasPhoto, hasInitials }) {
  return insert('cards', {
    session_id: session.id,
    first_action: firstAction,
    gep_id: gepId,
    name,
    state: state || null,
    card_color: color,
    has_photo: Boolean(hasPhoto),
    has_initials: Boolean(hasInitials),
  })
}

/** A campaign poster, recorded once. Keeps the position, never the name. */
export function recordPoster({ firstAction, position, hasPhoto, backgroundRemoved }) {
  return insert('posters', {
    session_id: session.id,
    first_action: firstAction,
    position: position || null,
    has_photo: Boolean(hasPhoto),
    background_removed: Boolean(backgroundRemoved),
  })
}

/** Link to put in shares, tagged so visits it brings back are attributed. */
export function shareUrl(kind) {
  const url = new window.URL(location.origin)
  url.searchParams.set('utm_source', 'share')
  url.searchParams.set('utm_medium', kind)
  return url.toString()
}

// ---------------------------------------------------------------------------
// Automatic tracking: the visit, sections reached, time and scroll depth.
// ---------------------------------------------------------------------------

function deviceInfo() {
  const ua = navigator.userAgent
  const touch = navigator.maxTouchPoints > 1
  const w = Math.min(screen.width, screen.height)
  const device = /iPad|Tablet/i.test(ua) || (touch && /Macintosh/.test(ua)) || (touch && w >= 600) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop'
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) || (touch && /Macintosh/.test(ua)) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac OS/i.test(ua) ? 'macOS' : /Linux|CrOS/i.test(ua) ? 'Linux' : 'Other'
  const browser = /OPR|Opera|OPiOS/i.test(ua) ? 'Opera' : /Edg/i.test(ua) ? 'Edge' : /SamsungBrowser/i.test(ua) ? 'Samsung' : /FBAN|FBAV|Instagram|Twitter|TikTok/i.test(ua) ? 'In-app' : /CriOS|Chrome/i.test(ua) ? 'Chrome' : /FxiOS|Firefox/i.test(ua) ? 'Firefox' : /Safari/i.test(ua) ? 'Safari' : 'Other'
  return { device, os, browser }
}

function recordVisit() {
  if (!session.fresh) return // a reload in the same tab is the same visit
  const params = new URLSearchParams(location.search)
  let referrerHost = null
  try {
    const ref = document.referrer && new window.URL(document.referrer)
    if (ref && ref.host !== location.host) referrerHost = ref.host.replace(/^www\./, '').slice(0, 120)
  } catch {
    // ignore a malformed referrer
  }
  const cut = (v, n) => (v ? v.slice(0, n) : null)
  insert('visits', {
    session_id: session.id,
    visitor_id: visitor.id,
    is_returning: !visitor.fresh,
    landing_path: cut(location.pathname, 200),
    referrer_host: referrerHost,
    utm_source: cut(params.get('utm_source'), 60),
    utm_medium: cut(params.get('utm_medium'), 60),
    utm_campaign: cut(params.get('utm_campaign'), 80),
    ...deviceInfo(),
    language: cut(navigator.language, 20),
    timezone: cut(Intl.DateTimeFormat().resolvedOptions().timeZone, 60),
    screen_width: Math.round(window.innerWidth),
  })
}

function watchSections() {
  const seen = new Set()
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const id = e.target.id || e.target.dataset.track
        if (!e.isIntersecting || seen.has(id)) continue
        seen.add(id)
        track('section_view', { section: id })
      }
    },
    { threshold: 0.35 },
  )
  // Sections taller than the screen never reach 35%, so also count them once
  // they fill a good part of the viewport.
  const tall = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const id = e.target.id || e.target.dataset.track
        if (!e.isIntersecting || seen.has(id) || e.intersectionRect.height < innerHeight * 0.5) continue
        seen.add(id)
        track('section_view', { section: id })
      }
    },
    { threshold: [0, 0.1, 0.2] },
  )
  document.querySelectorAll('main section[id], footer').forEach((el) => {
    if (el.tagName === 'FOOTER') el.dataset.track = 'footer'
    io.observe(el)
    tall.observe(el)
  })
}

function watchEngagement() {
  let visibleSince = document.visibilityState === 'visible' ? performance.now() : null
  let visibleMs = 0
  let maxScroll = 0
  let sent = false

  addEventListener(
    'scroll',
    () => {
      const h = document.documentElement.scrollHeight - innerHeight
      if (h > 0) maxScroll = Math.max(maxScroll, Math.round((100 * scrollY) / h))
    },
    { passive: true },
  )

  const flush = () => {
    if (visibleSince != null) visibleMs += performance.now() - visibleSince
    visibleSince = null
    // Send on every hide (phones often never fire pagehide), latest wins in reports.
    if (visibleMs < 1000) return
    sent = true
    track('page_exit', { seconds: Math.round(visibleMs / 1000), max_scroll: Math.min(100, maxScroll) })
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
    else visibleSince ??= performance.now()
  })
  addEventListener('pagehide', () => {
    if (!sent || visibleSince != null) flush()
  })
}

/** Call once after the page has rendered. */
export function startAnalytics() {
  if (typeof window === 'undefined' || startAnalytics.done) return
  startAnalytics.done = true
  recordVisit()
  watchEngagement()
  // Sections mount with the app; give React a frame to render them.
  requestAnimationFrame(() => requestAnimationFrame(watchSections))
}
