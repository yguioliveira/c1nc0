import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: fileURLToPath(new URL('../frontend', import.meta.url)),
  envDir: fileURLToPath(new URL('..', import.meta.url)),
  build: {
    outDir: fileURLToPath(new URL('../dist', import.meta.url)),
    emptyOutDir: true,
  },
  plugins: [react()],
  server: {
    proxy: { '/api': process.env.C1NC0_API_TARGET || 'http://127.0.0.1:8000' },
  },
})
