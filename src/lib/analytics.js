/*
 * Analytics: writes to Supabase over its REST API when configured.
 * Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see supabase/schema.sql).
 * Without them every call is a no-op, so the site works before setup.
 */

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const enabled = Boolean(URL && KEY)

const SESSION_KEY = 'gep-session'
function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY)
    if (!id) {
      id = crypto.randomUUID()
      sessionStorage.setItem(SESSION_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

async function insert(table, row) {
  if (!enabled) {
    if (import.meta.env.DEV) console.debug('[analytics]', table, row)
    return
  }
  try {
    await fetch(`${URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      keepalive: true,
    })
  } catch {
    // Analytics must never break the page.
  }
}

/** Generic interaction event, e.g. track('enter_party'). */
export function track(name, props = {}) {
  return insert('events', { name, props, session_id: sessionId(), path: location.pathname })
}

/** One row per generated citizen card. Photo and signature are never sent. */
export function recordCard({ gepId, name, state, color, slogan, hasPhoto, hasSignature }) {
  return insert('citizen_cards', {
    gep_id: gepId,
    name,
    state: state || null,
    card_color: color,
    slogan,
    has_photo: hasPhoto,
    has_signature: hasSignature,
    session_id: sessionId(),
  })
}
