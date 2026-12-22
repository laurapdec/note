/** Folha impressa: partitura com a tab embaixo, ou a cifra com a letra. Sai em SVG, uma página por vez (A4, em pontos). */
import { nomeia } from './acordes'
import { GLIFOS } from './glifos'
import { CLAVES } from './musica'
import { compassosDe, type Evento, type Peca } from './peca'
import { afina, notaEscrita, usaBemois, type Tablatura } from './tablatura'

export const LARGURA = 595, ALTURA = 842
/** Medidas da folha: a do PDF é A4; na tela, mais estreita para as notas ficarem grandes. */
interface Medida { largura: number; margem: number; util: number }
const A4: Medida = { largura: LARGURA, margem: 42, util: LARGURA - 84 }
const TELA: Medida = { largura: 340, margem: 10, util: 320 }
const S = 6 // espaço da pauta
const CORDA = 7 // espaço entre as linhas da tab
const FONTE = "Helvetica, Arial, sans-serif"

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n2 = (x: number) => Math.round(x * 10) / 10
const pagina = (miolo: string, num: number, total: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}" font-family="${FONTE}">` +
  `<rect width="100%" height="100%" fill="#fff"/>${miolo}` +
  `<text x="${LARGURA / 2}" y="${ALTURA - 22}" font-size="8" fill="#888" text-anchor="middle">${total > 1 ? `${num} de ${total} · ` : ''}Feito no Note</text></svg>`

const cabecalho = (titulo: string, sub: string) =>
  `<text x="${LARGURA / 2}" y="64" font-size="20" font-weight="700" text-anchor="middle">${esc(titulo)}</text>` +
  `<text x="${LARGURA / 2}" y="82" font-size="9.5" fill="#555" text-anchor="middle">${esc(sub)}</text>`

/** Largura de um evento na linha, antes de esticar. */
const larguraDe = (ev: Evento) => 13 + 11 * Math.sqrt(ev.dura) + (ev.notas.length > 1 ? 3 : 0)

function pausa(dura: number, x: number, meio: number): string {
  if (dura >= 4) return `<rect x="${n2(x - 4)}" y="${n2(meio - S)}" width="8" height="${S / 2}"/>`
  if (dura >= 2) return `<rect x="${n2(x - 4)}" y="${n2(meio - S / 2)}" width="8" height="${S / 2}"/>`
  if (dura >= 1) return `<path d="M${n2(x - 2)} ${n2(meio - 9)}l4 5-3 3 4 5c-3-1.500-5 0-3 3-4-2.500-2-6 1-5l-4-5 3-3z"/>`
  const ganchos = dura >= 0.5 ? 1 : 2
  let d = `<path d="M${n2(x + 2.5)} ${n2(meio - 5)}L${n2(x - 1)} ${n2(meio + 7)}" stroke="#000" stroke-width="1.100" fill="none"/>`
  for (let g = 0; g < ganchos; g++) d += `<circle cx="${n2(x - 2 + g * -1)}" cy="${n2(meio - 4 + g * 4)}" r="1.800"/><path d="M${n2(x - 2 - g)} ${n2(meio - 3 + g * 4)}q3 1 ${n2(4.500 + g)}-2" stroke="#000" stroke-width="1" fill="none"/>`
  return d
}

/** Uma linha de partitura com a tab embaixo, começando em y. Devolve o SVG e a altura usada. */
function sistema(pc: Peca, abertas: number[], bemois: boolean, medidas: number[][], y: number, esticar: boolean, primeira: boolean, marca: (i: number) => string, md: Medida): { svg: string; altura: number } {
  const MARGEM = md.margem, UTIL = md.util
  const n = abertas.length, clave = n <= 5 ? 'fa' : 'sol', fundo = CLAVES[clave]
  const escritas = (ev: Evento) => ev.notas.map((x) => ({ ...x, ...notaEscrita(abertas[x.corda] + x.casa + 12, bemois) }))
  // Espaço para as notas fora da pauta, em cima e embaixo
  const passos = medidas.flat().flatMap((i) => escritas(pc.eventos[i]).map((e) => e.passo))
  const acima = Math.max(0, Math.max(fundo + 8, ...passos) - (fundo + 8)) * (S / 2), abaixo = Math.max(0, fundo - Math.min(fundo, ...passos)) * (S / 2)
  const topo = y + 26 + acima + 12, base = topo + 4 * S
  const yP = (p: number) => base - (p - fundo) * (S / 2)
  const tabTopo = base + abaixo + 26, tabBase = tabTopo + (n - 1) * CORDA
  const yC = (corda: number) => tabTopo + (n - 1 - corda) * CORDA
  const inicio = MARGEM + 34
  const bruto = medidas.reduce((s, m) => s + 10 + m.reduce((a, i) => a + larguraDe(pc.eventos[i]), 0), 0)
  const escala = esticar ? (UTIL - 34) / bruto : Math.min(1.25, (UTIL - 34) / bruto)
  // A última linha termina onde a música termina, com a barra final
  const fimX = esticar ? MARGEM + UTIL : Math.min(MARGEM + UTIL, inicio + bruto * escala)
  let svg = ''
  // Pautas, clave e TAB
  for (let k = 0; k < 5; k++) svg += `<path d="M${MARGEM} ${n2(base - k * S)}H${n2(fimX)}" stroke="#000" stroke-width=".600"/>`
  for (let k = 0; k < n; k++) svg += `<path d="M${MARGEM} ${n2(yC(k))}H${n2(fimX)}" stroke="#000" stroke-width=".600"/>`
  svg += `<path d="${GLIFOS[clave]}" transform="translate(${MARGEM + 3} ${n2(clave === 'sol' ? yP(fundo) : yP(fundo) - 0.42 * S)}) scale(${S / 10})"/>`
  if (clave === 'sol') svg += `<text x="${MARGEM + 12}" y="${n2(base + 15)}" font-size="7" font-weight="700" text-anchor="middle">8</text>`
  ;['T', 'A', 'B'].forEach((l, k) => { svg += `<text x="${MARGEM + 9}" y="${n2(tabTopo + (tabBase - tabTopo) * (k + 0.75) / 3)}" font-size="9" font-weight="700" text-anchor="middle">${l}</text>` })
  if (primeira) svg += `<text x="${MARGEM + 26}" y="${n2(base - S)}" font-size="13" font-weight="700" text-anchor="middle">4</text><text x="${MARGEM + 26}" y="${n2(base + 1)}" font-size="13" font-weight="700" text-anchor="middle">4</text>`
  const barra = (x: number, grossa = false) =>
    `<path d="M${n2(x)} ${n2(base - 4 * S)}V${n2(base)}M${n2(x)} ${n2(tabTopo)}V${n2(tabBase)}" stroke="#000" stroke-width="${grossa ? 2 : 0.800}"/>`
  svg += barra(MARGEM)
  let x = inicio
  for (const m of medidas) {
    x += 5 * escala
    for (const i of m) {
      const ev = pc.eventos[i], w = larguraDe(ev) * escala, cx = x + 6
      const notas = escritas(ev), meio = base - 2 * S
      svg += `<g data-i="${i}" class="${marca(i)}">`
      svg += `<rect x="${n2(x)}" y="${n2(y + 4)}" width="${n2(w)}" height="${n2(tabBase - y + 4)}" fill="transparent" class="alvo-ev"/>`
      if (ev.parte) svg += `<text x="${n2(cx - 4)}" y="${n2(y + 12)}" font-size="9" font-weight="700">${esc(ev.parte)}</text>`
      const nome = ev.acorde ?? (ev.notas.length > 1 ? nomeia(ev.notas.map((x) => abertas[x.corda] + x.casa), bemois) : null)
      if (nome) svg += `<text x="${n2(cx - 3)}" y="${n2(topo - acima - 6)}" font-size="9.5" font-weight="700" fill="#3b2a9e">${esc(nome)}</text>`
      if (!notas.length) svg += pausa(ev.dura, cx, meio)
      else {
        const cheia = ev.dura <= 1
        for (const e of notas) {
          const yn = yP(e.passo)
          for (let p = fundo - 2; p >= e.passo; p -= 2) svg += `<path d="M${n2(cx - 6)} ${n2(yP(p))}h12" stroke="#000" stroke-width=".800"/>`
          for (let p = fundo + 10; p <= e.passo; p += 2) svg += `<path d="M${n2(cx - 6)} ${n2(yP(p))}h12" stroke="#000" stroke-width=".800"/>`
          if (e.alter) svg += `<path d="${e.alter > 0 ? GLIFOS.sustenido : GLIFOS.bemol}" transform="translate(${n2(cx - 12)} ${n2(e.alter > 0 ? yn + 0.52 * S : yn + 0.4 * S)}) scale(${S / 10})"/>`
          svg += `<ellipse cx="${n2(cx)}" cy="${n2(yn)}" rx="3.700" ry="2.600" transform="rotate(-20 ${n2(cx)} ${n2(yn)})" ${cheia ? '' : 'fill="#fff" stroke="#000" stroke-width="1.100"'}/>`
        }
        if (ev.dura < 4) {
          const ps = notas.map((e) => e.passo), alto = Math.max(...ps), baixo = Math.min(...ps)
          const sobe = (alto + baixo) / 2 < fundo + 4
          const sx = sobe ? cx + 3.400 : cx - 3.400, de = yP(sobe ? baixo : alto), ate = sobe ? yP(alto) - 3.5 * S : yP(baixo) + 3.5 * S
          svg += `<path d="M${n2(sx)} ${n2(de)}V${n2(ate)}" stroke="#000" stroke-width=".900"/>`
          const ganchos = ev.dura <= 0.25 ? 2 : ev.dura <= 0.5 ? 1 : 0
          for (let g = 0; g < ganchos; g++) {
            const gy = ate + (sobe ? g * 4 : -g * 4)
            svg += `<path d="M${n2(sx)} ${n2(gy)}c1 ${sobe ? 3 : -3} 6 ${sobe ? 4 : -4} 4 ${sobe ? 10 : -10}" stroke="#000" stroke-width="1.100" fill="none"/>`
          }
        }
        for (const e of ev.notas) svg += `<rect x="${n2(cx - 5)}" y="${n2(yC(e.corda) - 4.5)}" width="10" height="9" fill="#fff"/><text x="${n2(cx)}" y="${n2(yC(e.corda) + 3.200)}" font-size="9" font-weight="700" text-anchor="middle">${e.casa}</text>`
      }
      svg += '</g>'
      x += w
    }
    x += 5 * escala
    if (!esticar && m === medidas.at(-1)) svg += barra(x - 3) + barra(x, true)
    else svg += barra(x)
  }
  return { svg, altura: tabBase - y + 28 }
}

/** Partitura com tab, em páginas. `marca` dá uma classe a cada evento (o editor marca o escolhido). */
export function folhasDaPeca(pc: Peca, marca: (i: number) => string = () => '', tela = false): string[] {
  const md = tela ? TELA : A4, UTIL = md.util
  const abertas = afina(pc.afinacao)
  const bemois = pc.bemois ?? usaBemois(pc.eventos.flatMap((e) => e.notas.map((x) => ({ midi: abertas[x.corda] + x.casa }))))
  const compassos = compassosDe(pc.eventos)
  // Quebra em linhas pela largura
  const linhas: number[][][] = [[]]
  let soma = 0
  for (const m of compassos) {
    const w = 10 + m.reduce((a, i) => a + larguraDe(pc.eventos[i]), 0)
    if (linhas.at(-1)!.length && soma + w > UTIL - 34) { linhas.push([]); soma = 0 }
    linhas.at(-1)!.push(m); soma += w
  }
  if (tela) {
    // Uma folha comprida, só com o que tem, sem título
    let miolo = '', y = 4
    linhas.forEach((l, k) => { const s = sistema(pc, abertas, bemois, l, y, k < linhas.length - 1, k === 0, marca, md); miolo += s.svg; y += s.altura })
    return [`<svg xmlns="http://www.w3.org/2000/svg" width="${md.largura}" height="${y}" viewBox="0 0 ${md.largura} ${y}" font-family="${FONTE}"><rect width="100%" height="100%" fill="#fff"/>${miolo}</svg>`]
  }
  const paginas: string[] = []
  let miolo = cabecalho(pc.titulo, `Afinação ${pc.afinacao.join(' ')} · ♩ = ${pc.bpm}`), y = 100
  linhas.forEach((l, k) => {
    const s = sistema(pc, abertas, bemois, l, y, k < linhas.length - 1, k === 0, marca, md)
    if (y + s.altura > ALTURA - 40 && miolo) {
      paginas.push(miolo); miolo = ''; y = 40
      const outra = sistema(pc, abertas, bemois, l, y, k < linhas.length - 1, false, marca, md)
      miolo += outra.svg; y += outra.altura
    } else { miolo += s.svg; y += s.altura }
  })
  paginas.push(miolo)
  return paginas.map((m, i) => pagina(m, i + 1, paginas.length))
}

/** Cifra com letra, em fonte de largura fixa para os acordes caírem na sílaba certa. */
export function folhasDaCifra(tab: Tablatura): string[] {
  const MARGEM = A4.margem
  const paginas: string[] = []
  let miolo = cabecalho(tab.titulo, 'Cifra'), y = 110
  const quebra = (h: number) => { if (y + h > ALTURA - 44) { paginas.push(miolo); miolo = ''; y = 50 } }
  const MONO = 'Courier New, Courier, monospace', CH = 6.6
  for (const l of tab.cifra) {
    if (l.secao) { quebra(36); y += 10; miolo += `<text x="${MARGEM}" y="${y}" font-size="11" font-weight="700">${esc(l.secao)}</text>`; y += 16 }
    quebra(30)
    for (const a of l.acordes) miolo += `<text x="${n2(MARGEM + a.col * CH)}" y="${y}" font-family="${MONO}" font-size="11" font-weight="700" fill="#3b2a9e">${esc(a.nome)}</text>`
    y += 13
    if (l.letra) { miolo += `<text x="${MARGEM}" y="${y}" font-family="${MONO}" font-size="11" xml:space="preserve">${esc(l.letra)}</text>`; y += 17 } else y += 4
  }
  paginas.push(miolo)
  return paginas.map((m, i) => pagina(m, i + 1, paginas.length))
}
