import type { Timbre } from './catalogo'
import { VISUAL, type Item, type Visual } from './visual'

type Vista = 'teclas' | 'braco' | 'degraus' | 'barras' | 'chaves'
interface Instrumento { vista: Vista; timbre: Timbre; /** Como se chama cada lugar onde a nota fica */ lugar: string; cordas?: number }
const INSTRUMENTOS: Partial<Record<Item, Instrumento>> = {
  microfone: { vista: 'degraus', timbre: 'voz', lugar: 'degrau' },
  eletrica: { vista: 'braco', timbre: 'corda', lugar: 'posição', cordas: 6 },
  violao: { vista: 'braco', timbre: 'corda', lugar: 'posição', cordas: 6 },
  baixo: { vista: 'braco', timbre: 'baixo', lugar: 'posição', cordas: 4 },
  teclado: { vista: 'teclas', timbre: 'piano', lugar: 'tecla' },
  sanfona: { vista: 'teclas', timbre: 'fole', lugar: 'tecla' },
  baquetas: { vista: 'barras', timbre: 'barra', lugar: 'barra' },
  pandeiro: { vista: 'barras', timbre: 'barra', lugar: 'barra' },
  saxofone: { vista: 'chaves', timbre: 'sax', lugar: 'posição' },
}
export const instrumentoDe = (mao: Item | ''): Instrumento => INSTRUMENTOS[mao || 'teclado']!

/** Cifra de cada nota, do dó ao si. */
export const CIFRAS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
/** Cifra de cada corda solta, da mais grave à mais aguda. O baixo tem só as quatro primeiras. */
export const SOLTAS = ['E', 'A', 'D', 'G', 'B', 'E']

/** Onde tocar cada nota, do dó ao si, perto da pestana: [corda a partir da mais grave, casa]. Casa 0 é corda solta. */
const LA = 0, RE = 1, SOL = 2, SI = 3
const BRACO = [[LA, 3], [LA, 4], [RE, 0], [RE, 1], [RE, 2], [RE, 3], [RE, 4], [SOL, 0], [SOL, 1], [SOL, 2], [SOL, 3], [SI, 0]]
export function noBraco(semitom: number, cordas: number): [corda: number, casa: number] {
  // O baixo não tem a corda si: o si fica na casa 4 da corda sol
  const [corda, casa] = cordas === 4 && semitom === 11 ? [SOL, 4] : BRACO[semitom]
  return [corda + 1, casa] // a corda 0 é o mi grave
}

/** Chaves fechadas no sax alto, do dó ao si que se ouve. 1 a 6 são os dedos; o: oitava, l: lateral, s: sol sustenido, m: mi bemol. */
export const CHAVES = ['12', '1l', '1', '2', '', 'o123456', 'o123456m', 'o12345', 'o1234', 'o1235', 'o123', 'o123s']

/** Lugares da banda, na ordem da garagem: três atrás, três na frente. */
export const PAPEIS: { nome: string; itens: Item[]; fantasma: Visual }[] = [
  { nome: 'Baixo', itens: ['baixo'], fantasma: { ...VISUAL, astro: 'paul', mao: 'baixo' } },
  { nome: 'Bateria', itens: ['baquetas', 'pandeiro'], fantasma: { ...VISUAL, astro: 'ringo', mao: 'baquetas' } },
  { nome: 'Teclado', itens: ['teclado', 'sanfona'], fantasma: { ...VISUAL, astro: 'foguete', mao: 'teclado' } },
  { nome: 'Guitarra', itens: ['eletrica', 'violao'], fantasma: { ...VISUAL, astro: 'guitarra', mao: 'eletrica' } },
  { nome: 'Voz', itens: ['microfone'], fantasma: { ...VISUAL, astro: 'ariana', mao: 'microfone' } },
  { nome: 'Sax', itens: ['saxofone'], fantasma: { ...VISUAL, astro: 'tim', mao: 'saxofone' } },
]
export type Papel = (typeof PAPEIS)[number]
export interface Vaga<T> { papel: Papel; membro: T | null }

/** Cada um no lugar do seu instrumento, fantasmas no que falta, e quem repete instrumento vai para a frente. */
export function formaBanda<T extends { visual: Visual }>(membros: T[]): Vaga<T>[] {
  const papelDe = (m: T) => PAPEIS.find((x) => x.itens.includes(m.visual.mao || 'teclado'))!
  const titulares = PAPEIS.map((papel) => ({ papel, membro: membros.find((m) => papelDe(m) === papel) ?? null }))
  return [...titulares, ...membros.filter((m) => !titulares.some((v) => v.membro === m)).map((membro) => ({ papel: papelDe(membro), membro }))]
}
