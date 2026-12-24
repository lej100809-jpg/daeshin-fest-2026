import { Router } from 'express'
import { signToken } from '../lib/auth.js'

const router = Router()

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@daeshin.local'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'daeshin2026'

// POST /api/auth/login — admin login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: '이메일과 비밀번호를 입력하세요' })
  }
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다' })
  }
  const token = signToken({ email, role: 'admin' })
  res.json({ token, user: { email, role: 'admin' } })
})

// GET /api/auth/verify — check token validity
router.get('/verify', async (req, res) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.json({ valid: false })
  try {
    const jwt = (await import('jsonwebtoken')).default
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-change-me')
    res.json({ valid: true, user: decoded })
  } catch {
    res.json({ valid: false })
  }
})

export default router
