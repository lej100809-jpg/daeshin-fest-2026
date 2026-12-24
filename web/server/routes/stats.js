import { Router } from 'express'
import { supabase } from '../lib/supabaseAdmin.js'

const router = Router()

// In-memory cache (1 minute) — saves DB round-trips on stats page
let cache = { at: 0, data: null }
const CACHE_MS = 60_000

// GET /api/stats — aggregated click counts for all cards
router.get('/', async (req, res) => {
  try {
    if (cache.data && Date.now() - cache.at < CACHE_MS) {
      return res.json({ source: 'cache', ...cache.data })
    }
    const { data, error } = await supabase
      .from('festival_card_click_counts')
      .select('card_slug, card_title, click_count, last_clicked_at')
      .order('click_count', { ascending: false })
    if (error) throw error

    const rows = data || []
    const total = rows.reduce((s, r) => s + Number(r.click_count), 0)
    const top = rows[0] || null
    const lastTs = rows.map((r) => r.last_clicked_at).filter(Boolean).sort().pop()

    const payload = {
      rows,
      total,
      top,
      lastClickAt: lastTs,
      count: rows.length,
    }
    cache = { at: Date.now(), data: payload }
    res.json({ source: 'db', ...payload })
  } catch (err) {
    res.status(500).json({ error: '통계 조회 실패', detail: err.message })
  }
})

// POST /api/stats/click — record a click (server-side, dedupes by IP+slug in 10s)
router.post('/click', async (req, res) => {
  try {
    const { slug, title } = req.body || {}
    if (!slug) return res.status(400).json({ error: 'slug가 필요합니다' })

    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').toString().split(',')[0].trim()
    const dedupKey = `${ip}:${slug}`
    const now = Date.now()
    const seen = recentClicks.get(dedupKey)
    if (seen && now - seen < 10_000) {
      return res.json({ ok: true, deduplicated: true })
    }
    recentClicks.set(dedupKey, now)

    const { error } = await supabase
      .from('festival_card_clicks')
      .insert({ card_slug: slug, card_title: title || slug })
    if (error) throw error
    cache.data = null  // invalidate cache
    res.json({ ok: true, deduplicated: false })
  } catch (err) {
    res.status(500).json({ error: '클릭 기록 실패', detail: err.message })
  }
})

// Simple in-memory dedup (per process)
const recentClicks = new Map()
// Clean every minute
setInterval(() => {
  const cutoff = Date.now() - 60_000
  for (const [k, t] of recentClicks) if (t < cutoff) recentClicks.delete(k)
}, 60_000).unref?.()

export default router
