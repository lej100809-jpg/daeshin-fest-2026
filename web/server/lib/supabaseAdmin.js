import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env')
}

// Backend Supabase client. We start unauthenticated; once an admin logs in
// via /api/auth/login, we also sign in to Supabase Auth with the same credentials
// so that RLS sees us as 'authenticated' for writes.
export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false },
})

// Cache a Supabase session so writes pass RLS.
let cachedSession = null
let sessionAt = 0

export async function ensureAuthedSession(email, password) {
  // Refresh if older than 50 minutes (Supabase access tokens last 1h by default)
  if (cachedSession && Date.now() - sessionAt < 50 * 60 * 1000) {
    return cachedSession
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  cachedSession = data.session
  sessionAt = Date.now()
  return cachedSession
}

export function clearAuthedSession() {
  cachedSession = null
  sessionAt = 0
}
