// Refaz public/icone-192.png e icone-512.png: o punk de moicano, de óculos escuros, cantando.
import { Resvg } from '@resvg/resvg-js'
import { writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const { Astro } = await vite.ssrLoadModule('/src/astros.tsx')
const astro = renderToStaticMarkup(createElement(Astro, { canta: true, visual: { astro: 'moicano', cabeca: '', rosto: 'escuros', mao: 'microfone' } }))
await vite.close()

// Cabeça e microfone ficam no círculo central, que o Android nunca corta
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#5b3fd6"/><circle cx="256" cy="256" r="205" fill="#b9a7ff"/>
${astro.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" x="51" y="58" width="410" height="512"')}</svg>`
for (const n of [192, 512]) await writeFile(`public/icone-${n}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: n } }).render().asPng())
