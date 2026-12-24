import { Router } from 'express'
import sharp from 'sharp'
import { supabase } from '../lib/supabaseAdmin.js'
import { authRequired, adminRequired } from '../lib/auth.js'

const router = Router()

// GET /api/photo — list photos
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('gallery_photos')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    const url = process.env.SUPABASE_URL
    const out = (data || []).map((p) => ({
      ...p,
      url: `${url}/storage/v1/object/public/gallery/${p.storage_path}`,
    }))
    res.json({ photos: out })
  } catch (err) {
    res.status(500).json({ error: '사진 조회 실패', detail: err.message })
  }
})

// POST /api/photo/upload — admin uploads photo (multipart: file + caption)
// Receives raw image buffer in body (Content-Type: image/*), resizes, uploads to storage
router.post('/upload', authRequired, adminRequired, async (req, res) => {
  try {
    const caption = req.query.caption || req.headers['x-caption'] || '축제 사진'
    const contentType = req.headers['content-type'] || ''
    if (!contentType.startsWith('image/')) {
      return res.status(400).json({ error: 'image/* Content-Type 필요' })
    }

    // Read raw body
    const chunks = []
    for await (const c of req) chunks.push(c)
    const buf = Buffer.concat(chunks)
    if (!buf.length) return res.status(400).json({ error: '빈 본문' })

    // Resize: max 1600px wide, JPEG quality 82
    const resized = await sharp(buf)
      .resize({ width: 1600, withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer()

    const path = `photo_${Date.now()}.jpg`
    const { error: upErr } = await supabase
      .storage
      .from('gallery')
      .upload(path, resized, { contentType: 'image/jpeg', upsert: false })
    if (upErr) throw upErr

    const { data, error: dbErr } = await supabase
      .from('gallery_photos')
      .insert({
        storage_path: path,
        caption: String(caption).slice(0, 100),
        uploaded_by: req.user?.email || '익명',
      })
      .select()
      .single()
    if (dbErr) throw dbErr

    const url = `${process.env.SUPABASE_URL}/storage/v1/object/public/gallery/${path}`
    res.json({ ok: true, photo: { ...data, url } })
  } catch (err) {
    res.status(500).json({ error: '사진 업로드 실패', detail: err.message })
  }
})

// DELETE /api/photo/:id — admin deletes photo
router.delete('/:id', authRequired, adminRequired, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { data, error: findErr } = await supabase
      .from('gallery_photos')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle()
    if (findErr) throw findErr
    if (!data) return res.status(404).json({ error: '사진 없음' })

    await supabase.storage.from('gallery').remove([data.storage_path])
    const { error: delErr } = await supabase.from('gallery_photos').delete().eq('id', id)
    if (delErr) throw delErr
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: '사진 삭제 실패', detail: err.message })
  }
})

export default router
