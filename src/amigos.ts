import { ehMusica, type MusicaId } from './bateria'
import { leCodigoVisual } from './visual'

/** Cartão de jogador que viaja no link de convite. Não há servidor: ele vale para o dia em que foi enviado. */
export interface Cartao {
  id: string; nome: string; dia: number; xp: number; xpSemana: number; sequencia: number; sabidos: number; /** Astro e roupas, em código; falta nos links antigos */ visual?: string
  /** Recorde em cada música da bateria, em % */ bateria?: Partial<Record<MusicaId, number>>
  /** Notas certas na tablatura na semana do `dia` */ tabs?: number
}

/** Semana de segunda a domingo (o dia 0, 1/1/1970, foi uma quinta). */
export const semanaDe = (dia: number) => Math.floor((dia + 3) / 7)
export const limpaNome = (n: string) => n.replace(/\s+/g, ' ').trim().slice(0, 20)

export function valida(c: unknown): Cartao | null {
  if (!c || typeof c !== 'object') return null
  const x = c as Record<string, unknown>
  const num = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1e7
  if (typeof x.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(x.id) || typeof x.nome !== 'string' || !limpaNome(x.nome)) return null
  if (![x.dia, x.xp, x.xpSemana, x.sequencia, x.sabidos].every(num)) return null
  const bateria = limpaBateria(x.bateria)
  return { id: x.id, nome: limpaNome(x.nome), dia: x.dia as number, xp: x.xp as number, xpSemana: x.xpSemana as number, sequencia: x.sequencia as number, sabidos: x.sabidos as number,
    ...(typeof x.visual === 'string' && leCodigoVisual(x.visual) ? { visual: x.visual } : {}),
    ...(bateria ? { bateria } : {}), ...(num(x.tabs) ? { tabs: x.tabs as number } : {}) }
}

/** Recordes da bateria vindos de fora: só músicas que existem, de 0 a 100. */
export function limpaBateria(v: unknown): Partial<Record<MusicaId, number>> | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const b: Partial<Record<MusicaId, number>> = {}
  for (const [m, x] of Object.entries(v)) if (ehMusica(m) && Number.isInteger(x) && (x as number) > 0) b[m] = Math.min(x as number, 100)
  return Object.keys(b).length ? b : undefined
}

export function codifica(c: Cartao): string {
  const bytes = new TextEncoder().encode(JSON.stringify([c.id, c.nome, c.dia, c.xp, c.xpSemana, c.sequencia, c.sabidos, c.visual, c.bateria, c.tabs]))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodifica(t: string): Cartao | null {
  try {
    const bytes = Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const [id, nome, dia, xp, xpSemana, sequencia, sabidos, visual, bateria, tabs] = JSON.parse(new TextDecoder().decode(bytes))
    return valida({ id, nome, dia, xp, xpSemana, sequencia, sabidos, visual, bateria, tabs })
  } catch { return null }
}

/** Guarda o cartão; um link mais antigo não apaga um placar mais novo. */
export function junta(amigos: Cartao[], novo: Cartao): Cartao[] {
  const atual = amigos.find((a) => a.id === novo.id)
  if (atual && (atual.dia > novo.dia || atual.xp > novo.xp)) return amigos
  return [...amigos.filter((a) => a.id !== novo.id), novo]
}

/** Linha de chegada da corrida da semana: sempre à frente de quem lidera. */
export function chegada(lider: number): number {
  for (let escala = 100; ; escala *= 10) for (const n of [1, 2.5, 5]) if (n * escala > lider) return n * escala
}

export function ranking(eu: Cartao, amigos: Cartao[], hoje: number): Cartao[] {
  const atual = (a: Cartao) => (semanaDe(a.dia) === semanaDe(hoje) ? a : { ...a, xpSemana: 0 })
  return [eu, ...amigos.map(atual)].sort((a, b) => b.xpSemana - a.xpSemana || b.xp - a.xp)
}

/** Ranking de uma música da bateria: quem tem recorde nela, do maior para o menor. */
export const rankingBateria = (lista: Cartao[], m: MusicaId) =>
  lista.filter((c) => c.bateria?.[m]).sort((a, b) => b.bateria![m]! - a.bateria![m]! || a.nome.localeCompare(b.nome))

/** Ranking da tablatura na semana: placar de outra semana vale zero. */
export function rankingTabs(lista: Cartao[], hoje: number): Cartao[] {
  const daSemana = (c: Cartao) => (semanaDe(c.dia) === semanaDe(hoje) ? c.tabs ?? 0 : 0)
  return lista.map((c) => ({ ...c, tabs: daSemana(c) })).sort((a, b) => b.tabs - a.tabs || b.xpSemana - a.xpSemana)
}
