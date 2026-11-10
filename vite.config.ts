import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset URLs, so the built folder works from any path, e.g. a share on an intranet server.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5391,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5391,
    strictPort: true,
  },
})
