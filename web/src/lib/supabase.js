import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://csuygcmifjyuvsscdctm.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzdXlnY21pZmp5dXZzc2NkY3RtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1NzM3MjcsImV4cCI6MjEwMjE0OTcyN30.V_wyNda30yPfBHfhSeTdw0QRioRuSvYfEs23Txbuzd0'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
})
export { SUPABASE_URL, SUPABASE_ANON_KEY }
