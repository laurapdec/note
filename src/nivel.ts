import type { Progresso } from './progresso'

type Requisito = { nivel: number } | { sementes: number } | { recorde: number } | { desafios: number } | { aves: number }
interface DadosAve { nome: string; especie: number; req?: Requisito }
/** Pássaros desenhados. Sem `req`, o pássaro é liberado ao aprender o canto da espécie (id no catálogo). */
export const AVES = {
  bento: { nome: 'Bem-te-vi', especie: 16956 },
  canario: { nome: 'Canário-da-terra', especie: 9864 },
  joao: { nome: 'João-de-barro', especie: 11275 },
  sabia: { nome: 'Sabiá-laranjeira', especie: 12738 },
  quero: { nome: 'Quero-quero', especie: 4867 },
  tucano: { nome: 'Tucanuçu', especie: 18793 },
  arara: { nome: 'Arara-canindé', especie: 19018 },
  periquito: { nome: 'Periquito-rico', especie: 19214 },
  gralha: { nome: 'Gralha-azul', especie: 8481 },
  tangara: { nome: 'Tangará', especie: 14306 },
  soldadinho: { nome: 'Soldadinho', especie: 1584202 },
  cabure: { nome: 'Caburé', especie: 19822 },
  papagaio: { nome: 'Papagaio-verdadeiro', especie: 18978, req: { sementes: 100 } },
  surucua: { nome: 'Surucuá-variado', especie: 20763, req: { sementes: 150 } },
  araponga: { nome: 'Araponga', especie: 8854, req: { sementes: 220 } },
  urutau: { nome: 'Urutau', especie: 19667, req: { sementes: 300 } },
  picapau: { nome: 'Pica-pau-de-coleira', especie: 18108, req: { nivel: 7 } },
  udu: { nome: 'Udu-de-coroa-azul', especie: 204447, req: { nivel: 9 } },
  araracanga: { nome: 'Araracanga', especie: 19022, req: { nivel: 11 } },
  coruja: { nome: 'Coruja-de-crista', especie: 20397, req: { nivel: 14 } },
} satisfies Record<string, DadosAve>
export type Ave = keyof typeof AVES
export type Lugar = 'cabeca' | 'rosto' | 'pescoco'

interface DadosItem { nome: string; lugar: Lugar; req: Requisito }
export const ITENS = {
  laco: { nome: 'Gravata-borboleta', lugar: 'pescoco', req: { nivel: 2 } },
  bone: { nome: 'Boné', lugar: 'cabeca', req: { nivel: 3 } },
  oculos: { nome: 'Óculos redondos', lugar: 'rosto', req: { nivel: 4 } },
  cachecol: { nome: 'Cachecol', lugar: 'pescoco', req: { nivel: 5 } },
  palha: { nome: 'Chapéu de palha', lugar: 'cabeca', req: { nivel: 6 } },
  escuros: { nome: 'Óculos escuros', lugar: 'rosto', req: { nivel: 8 } },
  coroa: { nome: 'Coroa', lugar: 'cabeca', req: { nivel: 10 } },
  cartola: { nome: 'Cartola', lugar: 'cabeca', req: { nivel: 12 } },
  flor: { nome: 'Flor', lugar: 'cabeca', req: { sementes: 60 } },
  binoculo: { nome: 'Binóculo', lugar: 'pescoco', req: { sementes: 120 } },
  fones: { nome: 'Fones', lugar: 'cabeca', req: { sementes: 180 } },
  lenco: { nome: 'Lenço de fogo', lugar: 'pescoco', req: { recorde: 7 } },
  medalha: { nome: 'Medalha', lugar: 'pescoco', req: { desafios: 5 } },
  explorador: { nome: 'Chapéu de explorador', lugar: 'cabeca', req: { aves: 25 } },
  festa: { nome: 'Chapéu de festa', lugar: 'cabeca', req: { sementes: 40 } },
  gorro: { nome: 'Gorro de Natal', lugar: 'cabeca', req: { sementes: 90 } },
  pirata: { nome: 'Chapéu de pirata', lugar: 'cabeca', req: { nivel: 13 } },
  cangaceiro: { nome: 'Chapéu de cangaceiro', lugar: 'cabeca', req: { nivel: 16 } },
  aureola: { nome: 'Auréola', lugar: 'cabeca', req: { nivel: 20 } },
  tapaolho: { nome: 'Tapa-olho', lugar: 'rosto', req: { sementes: 70 } },
  coracao: { nome: 'Óculos de coração', lugar: 'rosto', req: { sementes: 140 } },
  monoculo: { nome: 'Monóculo', lugar: 'rosto', req: { nivel: 15 } },
  gravata: { nome: 'Gravata', lugar: 'pescoco', req: { sementes: 50 } },
  apito: { nome: 'Apito', lugar: 'pescoco', req: { sementes: 80 } },
  perolas: { nome: 'Colar de pérolas', lugar: 'pescoco', req: { sementes: 160 } },
} satisfies Record<string, DadosItem>
export type Item = keyof typeof ITENS
export const dadosItem = (i: Item): DadosItem => ITENS[i]

export interface Visual { ave: Ave; cabeca: Item | ''; rosto: Item | ''; pescoco: Item | '' }
export const VISUAL: Visual = { ave: 'bento', cabeca: '', rosto: '', pescoco: '' }

/** Aceita qualquer coisa (dado salvo ou de um amigo) e devolve um visual que dá para desenhar. */
export function limpaVisual(v: unknown): Visual {
  const x = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const item = (lugar: Lugar): Item | '' => {
    const i = x[lugar]
    return typeof i === 'string' && Object.hasOwn(ITENS, i) && ITENS[i as Item].lugar === lugar ? (i as Item) : ''
  }
  return {
    ave: typeof x.ave === 'string' && Object.hasOwn(AVES, x.ave) ? (x.ave as Ave) : 'bento',
    cabeca: item('cabeca'), rosto: item('rosto'), pescoco: item('pescoco'),
  }
}

/** Visual em um nome de arquivo, como "tucano-coroa--laco": vai no link de convite. */
export const codigoVisual = (v: Visual) => [v.ave, v.cabeca, v.rosto, v.pescoco].join('-')
export function leCodigoVisual(c: string | undefined): Visual | null {
  if (!c) return null
  const [ave, cabeca, rosto, pescoco] = c.split('-')
  return limpaVisual({ ave, cabeca, rosto, pescoco })
}

/** XP total para chegar a cada nível: 0, 50, 150, 300, 500... */
export const xpDoNivel = (n: number) => 25 * n * (n - 1)
export function nivelDe(xp: number): number {
  let n = 1
  while (xp >= xpDoNivel(n + 1)) n++
  return n
}
const TITULOS: [number, string][] = [[20, 'Lenda da mata'], [15, 'Mestre do canto'], [10, 'Mateiro'], [6, 'Observador'], [3, 'Curioso'], [1, 'Filhote']]
export const tituloDe = (n: number) => TITULOS.find(([min]) => n >= min)![1]

export const ehAve = (x: Ave | Item): x is Ave => Object.hasOwn(AVES, x)
export const nomeDe = (x: Ave | Item) => (ehAve(x) ? AVES[x].nome : ITENS[x].nome)
/** Pássaros que se ganham aprendendo o canto, em uma lição. */
export const ganhaNaLicao = (a: Ave) => !(AVES[a] as DadosAve).req
const reqDe = (x: Ave | Item): Requisito | undefined => (ehAve(x) ? (AVES[x] as DadosAve).req : dadosItem(x).req)
export function tem(p: Progresso, x: Ave | Item): boolean {
  const r = reqDe(x)
  if (!r) return x === 'bento' || (ehAve(x) && !!p.aves[AVES[x].especie])
  if ('nivel' in r) return nivelDe(p.xp) >= r.nivel
  if ('recorde' in r) return p.recorde >= r.recorde
  if ('desafios' in r) return p.desafios.length >= r.desafios
  if ('aves' in r) return Object.keys(p.aves).length >= r.aves
  return p.comprados.includes(x)
}
export function comoGanhar(x: Ave | Item): string {
  const r = reqDe(x)
  if (!r) return 'Aprenda o canto'
  return 'nivel' in r ? `Nível ${r.nivel}` : 'recorde' in r ? `${r.recorde} dias seguidos` : 'desafios' in r ? `${r.desafios} desafios vencidos`
    : 'aves' in r ? `${r.aves} pássaros conhecidos` : `${r.sementes} sementes`
}
/** Preço em sementes, ou 0 se não está à venda. */
export const precoDe = (x: Ave | Item) => { const r = reqDe(x); return r && 'sementes' in r ? r.sementes : 0 }

const chaves = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[]
export const listaAves = chaves(AVES)
export const listaItens = chaves(ITENS)
export const premiosDoNivel = (n: number) => [...listaAves, ...listaItens].filter((x) => { const r = reqDe(x); return r && 'nivel' in r && r.nivel === n })

export interface Novidades { nivel: number | null; aves: Ave[]; itens: Item[] }
export function novidades(antes: Progresso, depois: Progresso): Novidades {
  const n = nivelDe(depois.xp)
  return {
    nivel: n > nivelDe(antes.xp) ? n : null,
    aves: listaAves.filter((a) => tem(depois, a) && !tem(antes, a)),
    itens: listaItens.filter((i) => tem(depois, i) && !tem(antes, i)),
  }
}

/** Troca de pássaro ou acessório; tocar no que já está em uso tira. Só vale o que já foi ganho. */
export function veste(p: Progresso, escolha: Ave | Item): Progresso {
  if (!tem(p, escolha)) return p
  if (ehAve(escolha)) return { ...p, visual: { ...p.visual, ave: escolha } }
  const { lugar } = dadosItem(escolha)
  return { ...p, visual: { ...p.visual, [lugar]: p.visual[lugar] === escolha ? '' : escolha } }
}
export function compraItem(p: Progresso, x: Ave | Item): Progresso {
  const preco = precoDe(x)
  if (!preco || tem(p, x) || p.sementes < preco) return p
  return veste({ ...p, sementes: p.sementes - preco, comprados: [...p.comprados, x].sort() }, x)
}
