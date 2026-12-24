import { Router } from 'express'
import { supabase } from '../lib/supabaseAdmin.js'

const router = Router()

function ipOf(req) {
  return (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').toString().split(',')[0].trim()
}

// GET /api/vote/teams — list teams + live vote counts
router.get('/teams', async (req, res) => {
  try {
    const [{ data: teams }, { data: votes }] = await Promise.all([
      supabase.from('singing_teams').select('*').order('num'),
      supabase.from('singing_votes').select('team_id, voter_token'),
    ])
    const counts = {}
    ;(votes || []).forEach((v) => { counts[v.team_id] = (counts[v.team_id] || 0) + 1 })
    const out = (teams || []).map((t) => ({ ...t, vote_count: counts[t.id] || 0 }))
    res.json({ teams: out, total: (votes || []).length })
  } catch (err) {
    res.status(500).json({ error: '팀 조회 실패', detail: err.message })
  }
})

// POST /api/vote — cast a vote (1 per IP + per voter_token)
router.post('/', async (req, res) => {
  try {
    const { team_id, voter_token } = req.body || {}
    if (!team_id || !voter_token) {
      return res.status(400).json({ error: 'team_id와 voter_token이 필요합니다' })
    }
    const ip = ipOf(req)

    // Check if this IP already voted (extra dedup layer beyond voter_token)
    const ipKey = `ip:${ip}`
    if (ipVotes.has(ipKey)) {
      return res.status(409).json({ error: '이미 투표하셨습니다 (IP 제한)', voted_team: ipVotes.get(ipKey) })
    }

    // Insert — voter_token unique constraint in DB catches final dup
    const { error } = await supabase
      .from('singing_votes')
      .insert({ team_id, voter_token })
    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: '이미 투표하셨습니다' })
      }
      throw error
    }
    ipVotes.set(ipKey, team_id)
    res.json({ ok: true, team_id })
  } catch (err) {
    res.status(500).json({ error: '투표 실패', detail: err.message })
  }
})

const ipVotes = new Map()

export default router
