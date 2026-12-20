/** Regras do minigame de bateria. Os tempos são em segundos a partir da primeira batida. */
export const TAMBORES = { chimbal: 'Chimbal', caixa: 'Caixa', bumbo: 'Bumbo' } as const
export type Tambor = keyof typeof TAMBORES
export const tambores = Object.keys(TAMBORES) as Tambor[]
/** Em que tempos do compasso de 4 cada tambor toca. */
type Compasso = Partial<Record<Tambor, number[]>>
interface Musica { nome: string; dica: string; bpm: number; compassos: number; /** Repete até o fim */ padrao: Compasso[] }

const COLCHEIAS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
const levada: Compasso = { chimbal: COLCHEIAS, caixa: [1, 3], bumbo: [0, 2] }
const puxada: Compasso = { chimbal: COLCHEIAS, caixa: [1, 3], bumbo: [0, 2, 2.5] }
const virada: Compasso = { chimbal: [0, 0.5, 1, 1.5], caixa: [2, 2.5, 3, 3.5], bumbo: [0, 1] }
export const MUSICAS = {
  primeira: { nome: 'Primeira batida', dica: 'Só bumbo e caixa, bem devagar', bpm: 76, compassos: 6, padrao: [{ bumbo: [0, 2], caixa: [1, 3] }] },
  rock: { nome: 'Rock', dica: 'O chimbal entra, junto com os outros', bpm: 84, compassos: 8, padrao: [levada] },
  disco: { nome: 'Disco', dica: 'Bumbo em todo tempo, chimbal no meio', bpm: 112, compassos: 10, padrao: [{ bumbo: [0, 1, 2, 3], caixa: [1, 3], chimbal: [0.5, 1.5, 2.5, 3.5] }] },
  virada: { nome: 'Rock com viradas', dica: 'De quatro em quatro compassos, uma virada na caixa', bpm: 100, compassos: 12, padrao: [levada, puxada, levada, virada] },
} satisfies Record<string, Musica>
export type MusicaId = keyof typeof MUSICAS
export const musicas = Object.keys(MUSICAS) as MusicaId[]
export const ehMusica = (x: string): x is MusicaId => Object.hasOwn(MUSICAS, x)

export interface Batida { t: number; tambor: Tambor }
export function batidasDe(m: Musica): Batida[] {
  const tempo = 60 / m.bpm
  return Array.from({ length: m.compassos }, (_, c) => tambores.flatMap((tambor) => (m.padrao[c % m.padrao.length][tambor] ?? []).map((x) => ({ t: (c * 4 + x) * tempo, tambor }))))
    .flat().sort((a, b) => a.t - b.t)
}

export const JANELA = 0.13
const PERFEITO = 0.06
/** `dif`: quanto o toque veio depois da batida; negativo é antes. */
export const julga = (dif: number) => (Math.abs(dif) <= PERFEITO ? 'perfeito' : Math.abs(dif) <= JANELA ? (dif < 0 ? 'cedo' : 'tarde') : null)

/** A batida ainda não tocada mais perto deste toque, ou -1 se nenhuma está ao alcance. */
export function acha(batidas: Batida[], tocadas: ReadonlySet<number>, tambor: Tambor, t: number): number {
  let melhor = -1
  batidas.forEach((b, i) => {
    if (b.tambor === tambor && !tocadas.has(i) && julga(t - b.t) && (melhor < 0 || Math.abs(t - b.t) < Math.abs(t - batidas[melhor].t))) melhor = i
  })
  return melhor
}

export interface Placar { perfeitas: number; boas: number; /** Toques sem batida por perto: apertar tudo não compensa */ sobras: number; melhor: number; total: number }
export const porcento = (p: Placar) => Math.max(0, Math.round((100 * (p.perfeitas + p.boas * 0.6 - p.sobras * 0.25)) / p.total))
export const METAS = [50, 75, 90]
export const estrelasDe = (pct: number) => METAS.filter((m) => pct >= m).length
export const PREMIO_ESTRELA = 10
