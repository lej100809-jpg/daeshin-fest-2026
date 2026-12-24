import { supabase } from '../lib/supabase.js'

// Fetch all events (ordered by num)
export async function fetchEvents() {
  const { data, error } = await supabase
    .from('festival_events')
    .select('*')
    .order('num', { ascending: true })
  if (error) throw error
  return data.map(mapRow)
}

// Fetch one event by slug
export async function fetchEvent(slug) {
  const { data, error } = await supabase
    .from('festival_events')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data ? mapRow(data) : null
}

// Map a DB row to the shape the UI expects (camelCase, grad fields etc.)
function mapRow(r) {
  return {
    slug: r.slug,
    tag: r.tag,
    num: r.num,
    title: r.title,
    titleGrad: r.title_grad,
    heroClass: r.hero_class,
    cardClass: r.card_class,
    reveal: r.reveal_class,
    delay: r.delay,
    desc: r.desc,
    sub: r.sub,
    body: r.body || [],
    list: r.list || [],
    when: r.when,
    where: r.where,
    lead: r.lead,
    leadEm: r.lead_em,
    schedule: r.schedule,
    lineup: r.lineup,
    booths: r.booths,
    zones: r.zones,
    prizes: r.prizes,
    bracket: r.bracket,
    rules: r.rules || [],
    info: r.info || [],
  }
}

// Fallback hardcoded data, used only if DB fetch fails (e.g. offline dev)
export const FALLBACK_EVENTS = []
