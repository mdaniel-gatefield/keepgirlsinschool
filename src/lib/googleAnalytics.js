/*
 * Google Analytics, loaded only after a visitor accepts cookies, and only on
 * the live site, so local testing and Vercel previews don't add to the
 * numbers. To try it locally, set VITE_GA_IN_DEV=true in .env.local.
 *
 * Never pass names, initials or anything else a visitor typed to gaEvent():
 * Google doesn't allow personal details in Analytics.
 */

const GA_ID = 'G-MB27RRZX9G' // public, not a secret
const LIVE_HOSTS = ['keepgirlsinschool.ng', 'www.keepgirlsinschool.ng']
const STORAGE_KEY = 'gep-cookie-choice'
const DISABLE_KEY = `ga-disable-${GA_ID}` // Google's own off switch

export const gaAvailable =
  typeof window !== 'undefined' &&
  (LIVE_HOSTS.includes(window.location.hostname) || import.meta.env.VITE_GA_IN_DEV === 'true')

let loaded = false
let accepted = false

/** 'accepted', 'declined', or null if the visitor hasn't chosen yet. */
export function getCookieChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function gtag() {
  // Google's script expects the arguments object itself, not an array.
  window.dataLayer.push(arguments)
}

function load() {
  accepted = true
  window[DISABLE_KEY] = false
  if (loaded) return
  loaded = true
  window.dataLayer = window.dataLayer || []
  gtag('js', new Date())
  gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.append(script)
}

function clearCookies() {
  const parts = window.location.hostname.split('.')
  const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)]
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0]
    if (!/^_ga(_|$)/.test(name)) continue
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`
  }
}

/** Saves the visitor's choice and turns Google Analytics on or off to match. */
export function setCookieChoice(choice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Storage is blocked: the choice still applies until the page closes.
  }
  if (choice === 'accepted') return load()
  accepted = false
  window[DISABLE_KEY] = true
  clearCookies()
}

/** Call once at startup: loads Google Analytics if it was accepted before. */
export function startGoogleAnalytics() {
  if (gaAvailable && getCookieChoice() === 'accepted') load()
}

/** Sends an event, e.g. gaEvent('card_save', { format: 'post' }). */
export function gaEvent(name, params = {}) {
  if (accepted) gtag('event', name, params)
}
