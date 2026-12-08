import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: GitHub Pages serves the site from /ux-improvements/ in production.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/ux-improvements/' : '/',
  server: {
    host: true, // listen on the local network so a phone on the same Wi-Fi can open it
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
}))
