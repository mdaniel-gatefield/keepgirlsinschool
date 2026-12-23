import { createClient } from '@supabase/supabase-js'

/*
 * Records what people typed into the generators, each time "Save image" or
 * "Share my card" succeeds, in the Supabase tables membership_cards and
 * campaign_posters. Photos are never sent.
 *
 * Nothing here throws or needs awaiting, so a Supabase problem can't stop a
 * download or share. Every problem is logged with console.error instead.
 */

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabase = null
try {
  if (url && key) {
    supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      // keepalive lets the request finish if the visitor leaves for another app
      global: { fetch: (input, init) => fetch(input, { ...init, keepalive: true }) },
    })
  }
} catch (err) {
  console.error('[supabase] Could not start the client. Check VITE_SUPABASE_URL:', err)
}

async function insert(table, row) {
  if (!supabase) {
    console.error(`[supabase] ${table}: not recorded. VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or invalid in this build.`)
    return
  }
  try {
    // No .select(): the site's key may add rows but not read them back.
    const { error } = await supabase.from(table).insert(row)
    if (error) console.error(`[supabase] ${table}: insert failed:`, error)
  } catch (err) {
    console.error(`[supabase] ${table}: insert failed:`, err)
  }
}

/** action is 'save' or 'share'. */
export function recordMembershipCard({ action, format, name, place, date, initials, colour }) {
  insert('membership_cards', {
    format: format.toUpperCase(),
    full_name: name,
    place_of_issue: place,
    date_of_issue: date || null, // YYYY-MM-DD
    name_initials: initials,
    card_colour: colour,
    action,
  })
}

/** action is 'save' or 'share'. */
export function recordCampaignPoster({ action, format, name, position }) {
  insert('campaign_posters', { format: format.toUpperCase(), name, position, action })
}
