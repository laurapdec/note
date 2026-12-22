/** Música feita no editor: cada evento é uma nota, um acorde ou uma pausa, com duração. Daqui saem a tab, a partitura, o PDF e o som. */
import { afina, usaBemois, type Tablatura } from './tablatura'

export type Figura = 4 | 2 | 1 | 0.5 | 0.25
export const FIGURAS: Record<Figura, string> = { 4: 'Semibreve', 2: 'Mínima', 1: 'Semínima', 0.5: 'Colcheia', 0.25: 'Semicolcheia' }
export const figuras = [4, 2, 1, 0.5, 0.25] as Figura[]
const ehFigura = (x: unknown): x is Figura => figuras.includes(x as Figura)

export interface NaCorda { corda: number; casa: number }
/** Sem notas é pausa. `acorde` troca o nome automático; `parte` começa uma parte nova ("Refrão"). */
export interface Evento { notas: NaCorda[]; dura: Figura; acorde?: string; parte?: string }
export interface Peca { titulo: string; afinacao: string[]; bpm: number; eventos: Evento[]; /** Escrever com bemóis (ou sustenidos); sem valor, o app decide */ bemois?: boolean }

export const AFINACOES = {
  violao: { nome: 'Violão ou guitarra', cordas: ['E', 'A', 'D', 'G', 'B', 'E'] },
  dropD: { nome: 'Violão em drop D', cordas: ['D', 'A', 'D', 'G', 'B', 'E'] },
  baixo: { nome: 'Baixo de 4 cordas', cordas: ['E', 'A', 'D', 'G'] },
  baixo5: { nome: 'Baixo de 5 cordas', cordas: ['B', 'E', 'A', 'D', 'G'] },
} as const
export const TEMPOS_POR_COMPASSO = 4
/** Na tab, cada tempo vira 4 colunas: a semicolcheia é a menor. */
export const COLUNAS_POR_TEMPO = 4
export const MAX_CASA = 24

export const novaPeca = (): Peca => ({ titulo: 'Minha música', afinacao: [...AFINACOES.violao.cordas], bpm: 90, eventos: [{ notas: [], dura: 1 }] })

/** Toca e mostra a peça pelo mesmo leitor das tablaturas. */
export function pecaParaTab(pc: Peca): Tablatura {
  const abertas = afina(pc.afinacao), notas = [], secoes = [], nomes: Record<number, string> = {}
  let t = 0
  for (const ev of pc.eventos) {
    if (ev.parte) secoes.push({ nome: ev.parte, de: t })
    if (ev.acorde && ev.notas.length) nomes[t] = ev.acorde
    for (const n of [...ev.notas].sort((a, b) => a.corda - b.corda)) notas.push({ t, corda: n.corda, casa: n.casa, midi: abertas[n.corda] + n.casa, liga: false })
    t += ev.dura * COLUNAS_POR_TEMPO
  }
  const compasso = TEMPOS_POR_COMPASSO * COLUNAS_POR_TEMPO
  return {
    titulo: pc.titulo, cordas: pc.afinacao.length, bemois: pc.bemois ?? usaBemois(notas), afinacao: pc.afinacao, notas,
    secoes: secoes.length ? (secoes[0].de > 0 ? [{ nome: 'Começo', de: 0 }, ...secoes] : secoes) : [{ nome: 'Começo', de: 0 }],
    fim: t, compassos: Array.from({ length: Math.ceil(t / compasso) }, (_, i) => i * compasso), cifra: [],
    colunasPorSeg: (pc.bpm / 60) * COLUNAS_POR_TEMPO, nomes,
  }
}

/** A figura mais perto de `tempos` (contando em proporção, como o ouvido). */
export const figuraPerto = (tempos: number): Figura =>
  figuras.reduce((a, b) => (Math.abs(Math.log2(b / tempos)) < Math.abs(Math.log2(a / tempos)) ? b : a))

/** Uma tab de texto vira peça para editar. O espaço entre os números vira duração, do jeito que der. */
export function tabParaPeca(tab: Tablatura): Peca {
  const ts = [...new Set(tab.notas.map((n) => n.t))].sort((a, b) => a - b)
  const eventos: Evento[] = ts.map((t, i) => {
    const parte = tab.secoes.find((s) => s.de <= t && (i === 0 || s.de > ts[i - 1]) && s.nome !== 'Começo')?.nome
    const nome = tab.nomes?.[t]
    return {
      notas: tab.notas.filter((n) => n.t === t).map((n) => ({ corda: n.corda, casa: n.casa })),
      dura: figuraPerto(Math.max(1, (ts[i + 1] ?? tab.fim) - t) / 4),
      ...(parte ? { parte } : {}), ...(nome ? { acorde: nome } : {}),
    }
  })
  return { titulo: tab.titulo, afinacao: [...tab.afinacao], bpm: tab.colunasPorSeg ? Math.round((tab.colunasPorSeg * 60) / COLUNAS_POR_TEMPO) : 120, eventos: eventos.length ? eventos : [{ notas: [], dura: 1 }] }
}

/** Onde tocar uma nota (em MIDI): a corda livre com a casa mais baixa. */
export function posicaoDe(midi: number, abertas: number[], ocupadas: number[] = []): NaCorda | null {
  let melhor: NaCorda | null = null
  abertas.forEach((s, corda) => {
    const casa = midi - s
    if (casa < 0 || casa > MAX_CASA || ocupadas.includes(corda)) return
    if (!melhor || casa < melhor.casa) melhor = { corda, casa }
  })
  return melhor
}

/** Compassos de quatro tempos: índices dos eventos que começam cada um. */
export function compassosDe(eventos: Evento[]): number[][] {
  const lista: number[][] = []
  let soma = 0
  eventos.forEach((ev, i) => {
    if (!lista.length || soma >= TEMPOS_POR_COMPASSO - 1e-9) { lista.push([]); soma = 0 }
    lista.at(-1)!.push(i)
    soma += ev.dura
  })
  return lista
}

/** A peça como tablatura em texto, no formato dos sites de cifra: dá para abrir em qualquer lugar. */
export function paraTexto(pc: Peca): string {
  const n = pc.afinacao.length, linhas: string[] = [], porLinha = 4
  const comp = compassosDe(pc.eventos)
  const largura = (ev: Evento) => Math.max(Math.round(ev.dura * COLUNAS_POR_TEMPO), Math.max(1, ...ev.notas.map((x) => String(x.casa).length)) + 1)
  for (let c = 0; c < comp.length; c += porLinha) {
    const grupo = comp.slice(c, c + porLinha), partes = grupo.flat().map((i) => pc.eventos[i].parte).filter(Boolean)
    if (partes.length) linhas.push(`[${partes.join('] [')}]`)
    const cordas = Array.from({ length: n }, () => '')
    for (const compasso of grupo) {
      for (const i of compasso) {
        const ev = pc.eventos[i], w = largura(ev)
        for (let k = 0; k < n; k++) {
          const nota = ev.notas.find((x) => x.corda === k)
          const s = nota ? String(nota.casa) : ''
          cordas[k] += (s + '-'.repeat(w)).slice(0, w)
        }
      }
      for (let k = 0; k < n; k++) cordas[k] += '|'
    }
    for (let k = n - 1; k >= 0; k--) linhas.push(`${k === n - 1 && pc.afinacao[k] === 'E' ? 'e' : pc.afinacao[k]}|-${cordas[k]}`)
    linhas.push('')
  }
  return `${pc.titulo}\n\n${linhas.join('\n')}`
}

/** Peça vinda do armazenamento: só o que faz sentido. */
export function limpaPeca(v: unknown): Peca | null {
  if (!v || typeof v !== 'object') return null
  const x = v as Record<string, unknown>
  if (!Array.isArray(x.afinacao) || x.afinacao.length < 4 || x.afinacao.length > 7 || !x.afinacao.every((l) => typeof l === 'string' && /^[A-G][#b]?$/.test(l))) return null
  if (!Array.isArray(x.eventos)) return null
  const cordas = x.afinacao.length
  const texto = (s: unknown, max: number) => (typeof s === 'string' && s.trim() ? s.trim().slice(0, max) : undefined)
  const eventos: Evento[] = x.eventos.slice(0, 5000).flatMap((e) => {
    if (!e || typeof e !== 'object') return []
    const ev = e as Record<string, unknown>
    if (!ehFigura(ev.dura) || !Array.isArray(ev.notas)) return []
    const notas = ev.notas.filter((n): n is NaCorda => !!n && typeof n === 'object' && Number.isInteger(n.corda) && n.corda >= 0 && n.corda < cordas
      && Number.isInteger(n.casa) && n.casa >= 0 && n.casa <= MAX_CASA)
      .filter((n, i, l) => l.findIndex((m) => m.corda === n.corda) === i).map((n) => ({ corda: n.corda, casa: n.casa }))
    const acorde = texto(ev.acorde, 16), parte = texto(ev.parte, 40)
    return [{ notas, dura: ev.dura, ...(acorde ? { acorde } : {}), ...(parte ? { parte } : {}) }]
  })
  const bpm = Number.isInteger(x.bpm) && (x.bpm as number) >= 30 && (x.bpm as number) <= 260 ? (x.bpm as number) : 90
  return { titulo: texto(x.titulo, 80) ?? 'Minha música', afinacao: [...x.afinacao] as string[], bpm, eventos: eventos.length ? eventos : [{ notas: [], dura: 1 }], ...(typeof x.bemois === 'boolean' ? { bemois: x.bemois } : {}) }
}
