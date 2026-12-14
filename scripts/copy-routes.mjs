/*
  After `vite build`: give every route its own index.html so GitHub Pages serves
  direct links (e.g. /amazon-empty-cart-redesign) with status 200, not 404. Link previews (LinkedIn)
  need the 200. 404.html is the fallback for any other path.
  Add a line here for each new redesign screen (same paths as src/redesigns.ts).
*/
import { copyFileSync, mkdirSync } from 'node:fs'

const routes = ['amazon-empty-cart-redesign', 'amazon-empty-cart-redesign/components']

for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true })
  copyFileSync('dist/index.html', `dist/${route}/index.html`)
}
copyFileSync('dist/index.html', 'dist/404.html')
console.log(`Copied index.html to: ${routes.join(', ')}, 404.html`)
