import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: GitHub Pages serves the site from /redesign-lab/ (the repo name). `npm run preview` uses it too,
// so the preview matches the live site; `npm run dev` stays at /.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'build' || isPreview ? '/redesign-lab/' : '/',
  server: {
    host: true, // listen on the local network so a phone on the same Wi-Fi can open it
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
}))
