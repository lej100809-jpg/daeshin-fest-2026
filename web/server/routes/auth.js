import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { supabase, ensureAuthedSession } from '../lib/supabaseAdmin.js'

const router = Router()

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@daeshin.local'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'daeshin2026'
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

// POST /api/auth/login — admin login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: '이메일과 비밀번호를 입력하세요' })
  }
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다' })
  }
  // Backend JWT (for our own middleware)
  const token = jwt.sign({ email, role: 'admin' }, SECRET, { expiresIn: '7d' })

  // Also sign in to Supabase so subsequent writes pass RLS.
  // If this fails (e.g. Supabase user doesn't exist yet), the admin can still
  // read public data; protected writes will return a clear RLS error.
  try {
    await ensureAuthedSession(email, password)
  } catch (e) {
    console.warn('Supabase auth login failed; writes will be blocked by RLS:', e.message)
  }

  res.json({ token, user: { email, role: 'admin' } })
})

// GET /api/auth/verify — check token validity
router.get('/verify', async (req, res) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.json({ valid: false })
  try {
    const decoded = jwt.verify(token, SECRET)
    res.json({ valid: true, user: decoded })
  } catch {
    res.json({ valid: false })
  }
})

export default router
