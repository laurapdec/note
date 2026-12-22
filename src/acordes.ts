/** Acordes: ler a cifra ("F#m7(b5)/C"), dar nome a notas tocadas juntas e achar um desenho no violão. */

export interface Acorde { nome: string; raiz: number; baixo: number; /** Classes de nota (0 = dó), sem repetir */ classes: number[] }

const CLASSE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const SUSTENIDOS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const BEMOIS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
export const nomeDaClasse = (c: number, bemois = false) => (bemois ? BEMOIS : SUSTENIDOS)[((c % 12) + 12) % 12]
const classeDe = (letra: string, acidente: string) => (CLASSE[letra] + (acidente === '#' || acidente === '♯' ? 1 : acidente === 'b' || acidente === '♭' ? -1 : 0) + 12) % 12

const CIFRA = /^([A-G])([#b♯♭]?)([^/]*)(?:\/([A-G])([#b♯♭]?))?$/
// Pedaços do sufixo, como se escreve no Brasil e fora: 7M, maj7, 7+, 4, sus4, (9), add9, b5, º
const PEDACO = /^(maj7|7M|M7|7\+|sus4|sus2|sus|add9|add11|add13|[b#]?(?:13|11|9|5)|6|7|4|2|dim|º|°|aug|\+|[()\-,])/

/** Lê uma cifra. Devolve null se não for acorde (assim palavras da letra não viram acorde). */
export function leCifra(texto: string): Acorde | null {
  const m = CIFRA.exec(texto.trim())
  if (!m) return null
  const raiz = classeDe(m[1], m[2])
  let resto = m[3]
  let terca = 4, quinta = 7, so5 = false
  const extras = new Set<number>()
  if (/^m(?!aj)/.test(resto)) { terca = 3; resto = resto.replace(/^min|^m/, '') }
  while (resto) {
    const p = PEDACO.exec(resto)
    if (!p) return null
    resto = resto.slice(p[0].length)
    switch (p[1]) {
      case 'maj7': case '7M': case 'M7': case '7+': extras.add(11); break
      case '7': extras.add(10); break
      case '6': case '13': case 'add13': extras.add(9); break
      case '9': case 'add9': case '2': extras.add(2); break
      case 'b9': extras.add(1); break
      case '#9': extras.add(3); break
      case '11': case 'add11': extras.add(5); break
      case '#11': extras.add(6); break
      case 'sus4': case 'sus': case '4': terca = 5; break
      case 'sus2': terca = 2; break
      case '5': so5 = true; break
      case 'b5': quinta = 6; break
      case '#5': case 'aug': case '+': quinta = 8; break
      case 'dim': case 'º': case '°': terca = 3; quinta = 6; if (/^7/.test(resto)) { resto = resto.slice(1); extras.add(9) } break
    }
  }
  const relativos = so5 && !extras.size && terca === 4 ? [0, 7] : [0, terca, quinta, ...extras]
  const baixo = m[4] ? classeDe(m[4], m[5]) : raiz
  const classes = [...new Set([baixo, ...relativos.map((r) => (raiz + r) % 12)])]
  return { nome: texto.trim(), raiz, baixo, classes }
}

/** Linha só com cifras ("Am   G/B  C7M"). Separadores como | e (2x) podem aparecer. */
export function acordesDaLinha(linha: string): { nome: string; col: number }[] | null {
  const achados: { nome: string; col: number }[] = []
  for (const m of linha.matchAll(/\S+/g)) {
    const t = m[0]
    if (/^(\||-+|\(\d+x\)|\d+x|x\d+|\/)$/i.test(t)) continue
    if (!leCifra(t)) return null
    achados.push({ nome: t, col: m.index! })
  }
  return achados.length ? achados : null
}

// Para dar nome ao que a tablatura toca junto. A ordem decide os empates.
const TIPOS: [string, number[]][] = [
  ['', [0, 4, 7]], ['m', [0, 3, 7]], ['5', [0, 7]], ['7', [0, 4, 7, 10]], ['m7', [0, 3, 7, 10]], ['7M', [0, 4, 7, 11]],
  ['7', [0, 4, 10]], ['m7', [0, 3, 10]], ['7M', [0, 4, 11]], ['sus4', [0, 5, 7]], ['sus2', [0, 2, 7]], ['6', [0, 4, 7, 9]],
  ['m6', [0, 3, 7, 9]], ['add9', [0, 2, 4, 7]], ['m(add9)', [0, 2, 3, 7]], ['dim', [0, 3, 6]], ['m7(b5)', [0, 3, 6, 10]],
  ['º', [0, 3, 6, 9]], ['aug', [0, 4, 8]], ['7(9)', [0, 2, 4, 7, 10]], ['7(9)', [0, 2, 4, 10]], ['m7(9)', [0, 2, 3, 7, 10]],
  ['7M(9)', [0, 2, 4, 7, 11]], ['7sus4', [0, 5, 7, 10]],
]

/** Nome do acorde formado por estas notas (em MIDI), ou null se não formam acorde conhecido. */
export function nomeia(midis: number[], bemois = false): string | null {
  const classes = [...new Set(midis.map((m) => m % 12))]
  if (classes.length < 2) return null
  const baixo = Math.min(...midis) % 12
  // Primeiro com o baixo na raiz, depois invertido
  const raizes = [baixo, ...classes.filter((c) => c !== baixo)]
  for (const [sufixo, rel] of TIPOS) {
    if (rel.length !== classes.length) continue
    for (const r of raizes) {
      const certo = classes.every((c) => rel.includes((c - r + 12) % 12))
      if (certo) return nomeDaClasse(r, bemois) + sufixo + (r === baixo ? '' : `/${nomeDaClasse(baixo, bemois)}`)
    }
  }
  return null
}

/** Casa em cada corda, da mais grave à mais aguda; -1 é corda abafada. */
export type Desenho = number[]
const cache = new Map<string, Desenho | null>()

/** Um desenho tocável: todas as notas do acorde, o baixo certo, até 4 dedos (pestana conta como 1) e mão aberta de até 4 casas. */
export function desenho(a: Acorde, abertas: number[]): Desenho | null {
  const chave = `${a.classes.join()}/${a.baixo}/${abertas.join()}`
  if (cache.has(chave)) return cache.get(chave)!
  const n = abertas.length, minimo = a.classes.length <= 2 ? 2 : Math.min(n, 4)
  let melhor: Desenho | null = null, nota = -Infinity
  for (let ini = 0; ini <= 10; ini++) {
    const opcoes = abertas.map((s) => [-1, ...[0, ...Array.from({ length: 4 }, (_, k) => ini + k).filter((c) => c > 0)].filter((c, i, l) => l.indexOf(c) === i && a.classes.includes((s + c) % 12))])
    const atual: number[] = []
    const prova = () => {
      const soam = atual.map((c, i) => [c, i]).filter(([c]) => c >= 0)
      if (soam.length < minimo) return
      // Abafadas só nas pontas
      const primeira = soam[0][1], ultima = soam.at(-1)![1]
      if (soam.length !== ultima - primeira + 1) return
      if ((abertas[primeira] + atual[primeira]) % 12 !== a.baixo) return
      const tem = new Set(soam.map(([c, i]) => (abertas[i] + c) % 12))
      if (a.classes.some((c) => !tem.has(c))) return
      const presas = soam.filter(([c]) => c > 0).map(([c]) => c)
      if (presas.length) {
        const menor = Math.min(...presas), maior = Math.max(...presas)
        if (maior - menor > 3) return
        // Pestana: a menor casa cobre do primeiro ao último dedo nela, se nenhuma solta ficar no meio
        const naMenor = soam.filter(([c]) => c === menor).map(([, i]) => i)
        const soltaNoMeio = soam.some(([c, i]) => c === 0 && i > naMenor[0])
        const dedos = naMenor.length > 1 && !soltaNoMeio ? 1 + presas.filter((c) => c > menor).length : presas.length
        if (dedos > 4) return
      }
      const alta = Math.max(0, ...presas), pontos = soam.length * 2 + soam.filter(([c]) => c === 0).length * (alta <= 3 ? 1 : -1) - alta
      if (pontos > nota) { nota = pontos; melhor = [...atual] }
    }
    const desce = (i: number) => {
      if (i === n) return prova()
      for (const c of opcoes[i]) { atual[i] = c; desce(i + 1) }
    }
    desce(0)
  }
  cache.set(chave, melhor)
  return melhor
}
