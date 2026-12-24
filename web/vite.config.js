import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves at https://<user>.github.io/daeshin-fest-2026/
// so the build needs base = '/daeshin-fest-2026/' for assets to resolve.
// For local dev (npm run dev) base stays '/' via the conditional.
const isProd = process.env.NODE_ENV === 'production'

export default defineConfig({
  plugins: [react()],
  base: isProd ? '/daeshin-fest-2026/' : '/',
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
