import { ensureAuthedSession } from './supabaseAdmin.js'
import { adminRequired } from './auth.js'

// Wraps adminRequired: ensures a Supabase authenticated session exists
// before protected writes. Call ensureAuthedSession lazily — admin already
// logged in via /api/auth/login will have a cached session; if not, we try
// to (re)establish it with the env credentials.
export async function supabaseAuthed(req, res, next) {
  // First run the JWT-based admin check
  adminRequired(req, res, async () => {
    try {
      await ensureAuthedSession(
        process.env.ADMIN_EMAIL || 'admin@daeshin.local',
        process.env.ADMIN_PASSWORD || 'daeshin2026'
      )
      next()
    } catch (e) {
      res.status(401).json({
        error: 'Supabase 세션이 필요합니다. Supabase 대시보드에서 관리자 계정을 만들었는지 확인하세요.',
        detail: e.message,
      })
    }
  })
}
