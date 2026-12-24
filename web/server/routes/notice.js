import { Router } from 'express'
import { supabase } from '../lib/supabaseAdmin.js'
import { authRequired, adminRequired } from '../lib/auth.js'

const router = Router()

// GET /api/notice — list notices (public)
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('festival_notices')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) throw error
    res.json({ notices: data || [] })
  } catch (err) {
    res.status(500).json({ error: '공지 조회 실패', detail: err.message })
  }
})

// POST /api/notice — admin creates notice
router.post('/', authRequired, adminRequired, async (req, res) => {
  try {
    const { title, body, priority, is_pinned } = req.body || {}
    if (!title) return res.status(400).json({ error: 'title이 필요합니다' })
    const { data, error } = await supabase
      .from('festival_notices')
      .insert({
        title: String(title).slice(0, 200),
        body: String(body || '').slice(0, 2000),
        priority: ['normal', 'high'].includes(priority) ? priority : 'normal',
        is_pinned: Boolean(is_pinned),
      })
      .select()
      .single()
    if (error) throw error
    res.json({ notice: data })
  } catch (err) {
    res.status(500).json({ error: '공지 생성 실패', detail: err.message })
  }
})

// PATCH /api/notice/:id — admin updates notice
router.patch('/:id', authRequired, adminRequired, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { title, body, priority, is_pinned } = req.body || {}
    const patch = {}
    if (title !== undefined) patch.title = String(title).slice(0, 200)
    if (body !== undefined) patch.body = String(body).slice(0, 2000)
    if (priority !== undefined) patch.priority = ['normal', 'high'].includes(priority) ? priority : 'normal'
    if (is_pinned !== undefined) patch.is_pinned = Boolean(is_pinned)
    const { data, error } = await supabase.from('festival_notices').update(patch).eq('id', id).select().single()
    if (error) throw error
    res.json({ notice: data })
  } catch (err) {
    res.status(500).json({ error: '공지 수정 실패', detail: err.message })
  }
})

// DELETE /api/notice/:id — admin deletes notice
router.delete('/:id', authRequired, adminRequired, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { error } = await supabase.from('festival_notices').delete().eq('id', id)
    if (error) throw error
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: '공지 삭제 실패', detail: err.message })
  }
})

export default router
