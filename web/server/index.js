import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import statsRoutes from './routes/stats.js'
import voteRoutes from './routes/vote.js'
import photoRoutes from './routes/photo.js'
import noticeRoutes from './routes/notice.js'

const app = express()
const PORT = process.env.PORT || 10000

// CORS — allow the GitHub Pages site + local dev
const allowedOrigins = [
  'https://lej100809-jpg.github.io',
  'https://lej100809-jpg.github.io/daeshin-fest-2026',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]
app.use(cors({
  origin(origin, cb) {
    // allow same-origin/no-origin (curl, server-to-server) and whitelisted
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.some((o) => origin.startsWith(o))) return cb(null, true)
    cb(null, false)  // don't error, just don't allow
  },
}))
app.use(express.json({ limit: '1mb' }))
// Raw body capture for photo upload route (image/*)
app.use('/api/photo/upload', (req, res, next) => {
  if (req.headers['content-type']?.startsWith('image/')) {
    req.rawBody = true
  }
  next()
})

// Health check (Render pings this)
app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/vote', voteRoutes)
app.use('/api/photo', photoRoutes)
app.use('/api/notice', noticeRoutes)

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found', path: req.path }))

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: '서버 오류', detail: err.message })
})

app.listen(PORT, () => {
  console.log(`DAESHIN FEST backend on :${PORT}`)
})
