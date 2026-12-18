// Gera dist/c/: uma página e uma imagem para cada pássaro com cada combinação de acessórios.
// A prévia de link (WhatsApp etc.) não roda o app nem vê o que vem depois do #, por isso tudo fica pronto aqui.
// Gera também dist/i/: o ícone da tela inicial de cada visual, com o manifesto que aponta para ele.
// Uso: node scripts/previas.mjs [pasta do build]
import { renderAsync } from '@resvg/resvg-js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'
import { createServer } from 'vite'

const SITE = 'https://laurapdec.com/whistle/'
const TITULO = 'Vem aprender o canto dos pássaros comigo!'
const TEXTO = 'Aceite meu convite no Whistle: lições curtas para reconhecer as aves do Brasil pelo canto.'
const saida = process.argv[2] ?? 'dist'
const pasta = `${saida}/c`, pastaIcones = `${saida}/i`

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const { Passaro, topeteAlto } = await vite.ssrLoadModule('/src/passaros.tsx')
const { codigoVisual, listaAves, listaItens, dadosItem } = await vite.ssrLoadModule('/src/nivel.ts')

const de = (lugar) => ['', ...listaItens.filter((i) => dadosItem(i).lugar === lugar)]
const visuais = listaAves.flatMap((ave) => de('cabeca').flatMap((cabeca) => de('rosto').flatMap((rosto) => de('pescoco').map((pescoco) => ({ ave, cabeca, rosto, pescoco })))))

function imagem(visual) {
  const ave = renderToStaticMarkup(createElement(Passaro, { visual, humor: 'canta' })).replace('<svg ', '<svg x="186" y="14" width="228" height="285" ')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="315" viewBox="0 0 600 315"><rect width="600" height="315" fill="#dcf3e3"/><ellipse cx="300" cy="330" rx="420" ry="62" fill="#23804a"/>${ave}</svg>`
}
// Sangra até a borda: o celular é quem arredonda. O rosto fica no círculo central, que o Android nunca corta.
function icone(visual) {
  // Mais longe com acessório no pescoço, para ele caber inteiro; mais perto sem nada na cabeça
  const quadro = visual.pescoco ? '-11 -24 142 142' : visual.cabeca || topeteAlto(visual.ave) ? '-6 -34 132 132' : '4 -20 112 112'
  const ave = renderToStaticMarkup(createElement(Passaro, { visual, humor: 'canta', corte: 'rosto' })).replace('<svg ', '<svg width="512" height="512" ').replace(/viewBox="[^"]*"/, `viewBox="${quadro}"`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 512 512"><rect width="512" height="512" fill="#f07c1d"/><circle cx="256" cy="262" r="212" fill="#ffe9a8"/>${ave}</svg>`
}
const base = JSON.parse(await readFile('public/manifest.webmanifest', 'utf8'))
const manifesto = (codigo) => JSON.stringify({ ...base, start_url: '../', scope: '../', icons: [{ src: `${codigo}.png`, sizes: '256x256', type: 'image/png', purpose: 'any maskable' }] })
// São milhares de imagens de cores chapadas: com paleta, cada uma pesa uma fração
async function png(svg) {
  const r = await renderAsync(svg, { font: { loadSystemFonts: false } })
  return sharp(r.pixels, { raw: { width: r.width, height: r.height, channels: 4 } }).png({ palette: true, colours: 128, dither: 0, effort: 1 }).toBuffer()
}
const pagina = (codigo) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${TITULO}</title>
<meta name="robots" content="noindex"><meta name="description" content="${TEXTO}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Whistle"><meta property="og:title" content="${TITULO}"><meta property="og:description" content="${TEXTO}">
<meta property="og:url" content="${SITE}c/${codigo}.html"><meta property="og:image" content="${SITE}c/${codigo}.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="600"><meta property="og:image:height" content="315">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('../' + (location.hash.indexOf('#convite=') === 0 ? location.hash.split('~')[0] + '~${codigo}' : ''))</script></head>
<body><p><a href="../">Abrir o Whistle</a></p></body></html>
`
await Promise.all([pasta, pastaIcones].map((p) => mkdir(p, { recursive: true })))
let bytes = 0, i = 0
await Promise.all(Array.from({ length: 8 }, async () => {
  while (i < visuais.length) {
    const v = visuais[i++], codigo = codigoVisual(v)
    const [convite, pngIcone] = await Promise.all([png(imagem(v)), png(icone(v))])
    bytes += convite.length + pngIcone.length
    await Promise.all([writeFile(`${pasta}/${codigo}.png`, convite), writeFile(`${pasta}/${codigo}.html`, pagina(codigo)),
      writeFile(`${pastaIcones}/${codigo}.png`, pngIcone), writeFile(`${pastaIcones}/${codigo}.webmanifest`, manifesto(codigo))])
  }
}))
await vite.close()
console.log(`${visuais.length} prévias de convite e ícones, ${(bytes / 1e6).toFixed(1)} MB`)
