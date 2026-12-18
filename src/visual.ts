import { nivelDe } from './nivel'
import type { Progresso } from './progresso'

type Requisito = { nivel: number } | { palhetas: number } | { desafios: number } | { sabidos: number }
const LIVRE: Requisito = { nivel: 1 }
/** Astros desenhados: caricaturas de artistas e tipos da música. */
export const ASTROS = {
  moicano: { nome: 'Punk de moicano', req: LIVRE },
  princesa: { nome: 'Britney Spears', req: LIVRE },
  rei: { nome: 'Michael Jackson', req: LIVRE },
  poeta: { nome: 'Renato Russo', req: LIVRE },
  rebelde: { nome: 'Miley Cyrus', req: LIVRE },
  justin: { nome: 'Justin Bieber', req: LIVRE },
  ariana: { nome: 'Ariana Grande', req: LIVRE },
  kendrick: { nome: 'Kendrick Lamar', req: LIVRE },
  ebony: { nome: 'Ebony', req: LIVRE },
  ajulia: { nome: 'AJULIACOSTA', req: LIVRE },
  duquesa: { nome: 'Duquesa', req: LIVRE },
  bk: { nome: 'BK’', req: LIVRE },
  djonga: { nome: 'Djonga', req: LIVRE },
  nanda: { nome: 'Nanda Tsunami', req: LIVRE },
  tim: { nome: 'Tim Maia', req: LIVRE },
  chico: { nome: 'Chico Buarque', req: LIVRE },
  john: { nome: 'John Lennon', req: LIVRE },
  paul: { nome: 'Paul McCartney', req: LIVRE },
  george: { nome: 'George Harrison', req: LIVRE },
  ringo: { nome: 'Ringo Starr', req: LIVRE },
  harry: { nome: 'Harry Styles', req: LIVRE },
  niall: { nome: 'Niall Horan', req: LIVRE },
  zayn: { nome: 'Zayn Malik', req: LIVRE },
  louis: { nome: 'Louis Tomlinson', req: LIVRE },
  liam: { nome: 'Liam Payne', req: LIVRE },
  ruiva: { nome: 'Rita Lee', req: { nivel: 2 } },
  bigode: { nome: 'Freddie Mercury', req: { nivel: 3 } },
  grunge: { nome: 'Kurt Cobain', req: { palhetas: 40 } },
  coque: { nome: 'Amy Winehouse', req: { palhetas: 60 } },
  raio: { nome: 'David Bowie', req: { nivel: 4 } },
  diva: { nome: 'Beyoncé', req: { palhetas: 90 } },
  maluco: { nome: 'Raul Seixas', req: { nivel: 5 } },
  reggae: { nome: 'Bob Marley', req: { palhetas: 120 } },
  guitarra: { nome: 'Jimi Hendrix', req: { nivel: 6 } },
  laco: { nome: 'Lady Gaga', req: { palhetas: 150 } },
  poderosa: { nome: 'Anitta', req: { nivel: 7 } },
  loira: { nome: 'Madonna', req: { nivel: 9 } },
  tropical: { nome: 'Gilberto Gil', req: { sabidos: 25 } },
  metal: { nome: 'Cabeludo do metal', req: { palhetas: 250 } },
  foguete: { nome: 'Elton John', req: { desafios: 5 } },
} satisfies Record<string, { nome: string; req: Requisito }>
export type Astro = keyof typeof ASTROS
export type Lugar = 'cabeca' | 'rosto' | 'mao'

export const ITENS = {
  bone: { nome: 'Boné', lugar: 'cabeca', req: LIVRE },
  fones: { nome: 'Fones', lugar: 'cabeca', req: { nivel: 2 } },
  bandana: { nome: 'Bandana', lugar: 'cabeca', req: { palhetas: 30 } },
  chifrinhos: { nome: 'Chifrinhos', lugar: 'cabeca', req: { palhetas: 50 } },
  flor: { nome: 'Flor', lugar: 'cabeca', req: { palhetas: 60 } },
  cowboy: { nome: 'Chapéu de cowboy', lugar: 'cabeca', req: { nivel: 5 } },
  fedora: { nome: 'Chapéu preto', lugar: 'cabeca', req: { palhetas: 80 } },
  cartola: { nome: 'Cartola', lugar: 'cabeca', req: { nivel: 8 } },
  coroa: { nome: 'Coroa', lugar: 'cabeca', req: { nivel: 10 } },
  aureola: { nome: 'Auréola', lugar: 'cabeca', req: { nivel: 18 } },
  escuros: { nome: 'Óculos escuros', lugar: 'rosto', req: LIVRE },
  redondos: { nome: 'Óculos redondos', lugar: 'rosto', req: { nivel: 3 } },
  estrelas: { nome: 'Óculos de estrela', lugar: 'rosto', req: { palhetas: 70 } },
  coracao: { nome: 'Óculos de coração', lugar: 'rosto', req: { palhetas: 70 } },
  viseira: { nome: 'Viseira futurista', lugar: 'rosto', req: { nivel: 11 } },
  tapaolho: { nome: 'Tapa-olho', lugar: 'rosto', req: { palhetas: 60 } },
  microfone: { nome: 'Microfone', lugar: 'mao', req: LIVRE },
  eletrica: { nome: 'Guitarra', lugar: 'mao', req: LIVRE },
  baixo: { nome: 'Baixo', lugar: 'mao', req: LIVRE },
  violao: { nome: 'Violão', lugar: 'mao', req: LIVRE },
  baquetas: { nome: 'Baquetas', lugar: 'mao', req: LIVRE },
  pandeiro: { nome: 'Pandeiro', lugar: 'mao', req: LIVRE },
  teclado: { nome: 'Teclado', lugar: 'mao', req: LIVRE },
  sanfona: { nome: 'Sanfona', lugar: 'mao', req: LIVRE },
  saxofone: { nome: 'Saxofone', lugar: 'mao', req: LIVRE },
} satisfies Record<string, { nome: string; lugar: Lugar; req: Requisito }>
export type Item = keyof typeof ITENS
export type Peca = Astro | Item

export interface Visual { astro: Astro; cabeca: Item | ''; rosto: Item | ''; mao: Item | '' }
export const VISUAL: Visual = { astro: 'moicano', cabeca: '', rosto: '', mao: 'teclado' }

/** Aceita qualquer coisa (dado salvo ou do link de um amigo) e devolve um visual que dá para desenhar. */
export function limpaVisual(v: unknown): Visual {
  if (!v || typeof v !== 'object') return VISUAL
  const x = v as Record<string, unknown>
  // Astro que saiu do app: fica o padrão, com as mesmas roupas e instrumento
  const astro = typeof x.astro === 'string' && Object.hasOwn(ASTROS, x.astro) ? (x.astro as Astro) : VISUAL.astro
  const item = (lugar: Lugar): Item | '' => {
    const i = x[lugar]
    return typeof i === 'string' && Object.hasOwn(ITENS, i) && ITENS[i as Item].lugar === lugar ? (i as Item) : ''
  }
  return { astro, cabeca: item('cabeca'), rosto: item('rosto'), mao: item('mao') || VISUAL.mao }
}
/** Visual em texto curto, como "princesa-coroa--microfone", para ir no link dos amigos. */
export const codigoVisual = (v: Visual) => [v.astro, v.cabeca, v.rosto, v.mao].join('-')
export function leCodigoVisual(c: string): Visual | null {
  const [astro, cabeca, rosto, mao] = c.split('-')
  return Object.hasOwn(ASTROS, astro) ? limpaVisual({ astro, cabeca, rosto, mao }) : null
}

export const ehPeca = (x: unknown): x is Peca => typeof x === 'string' && (Object.hasOwn(ASTROS, x) || Object.hasOwn(ITENS, x))
export const ehAstro = (x: Peca): x is Astro => Object.hasOwn(ASTROS, x)
export const nomeDe = (x: Peca) => (ehAstro(x) ? ASTROS[x].nome : ITENS[x].nome)
const reqDe = (x: Peca): Requisito => (ehAstro(x) ? ASTROS[x].req : ITENS[x].req)
export function tem(p: Progresso, x: Peca): boolean {
  const r = reqDe(x)
  if ('nivel' in r) return nivelDe(p.xp) >= r.nivel
  if ('desafios' in r) return p.desafios.length >= r.desafios
  if ('sabidos' in r) return Object.keys(p.sabidos).length >= r.sabidos
  return p.comprados.includes(x)
}
export function comoGanhar(x: Peca): string {
  const r = reqDe(x)
  return 'nivel' in r ? `Nível ${r.nivel}` : 'desafios' in r ? `${r.desafios} desafios vencidos`
    : 'sabidos' in r ? `${r.sabidos} sons e notas` : `${r.palhetas} palhetas`
}
/** Preço em palhetas, ou 0 se não está à venda. */
export const precoDe = (x: Peca) => { const r = reqDe(x); return 'palhetas' in r ? r.palhetas : 0 }

export const listaAstros = Object.keys(ASTROS) as Astro[]
export const listaItens = Object.keys(ITENS) as Item[]
export const premiosDoNivel = (n: number): Peca[] => [...listaAstros, ...listaItens].filter((x) => { const r = reqDe(x); return 'nivel' in r && r.nivel === n })
export const ganhou = (antes: Progresso, depois: Progresso): Peca[] => [...listaAstros, ...listaItens].filter((x) => tem(depois, x) && !tem(antes, x))

export const emUso = (v: Visual, x: Peca) => (ehAstro(x) ? v.astro === x : v[ITENS[x].lugar] === x)
/** Como a peça aparece na vitrine: o astro sozinho, ou o item no astro de quem joga. */
export const vitrine = (v: Visual, x: Peca): Visual => ({ astro: ehAstro(x) ? x : v.astro, cabeca: '', rosto: '', mao: '', ...(ehAstro(x) ? {} : { [ITENS[x].lugar]: x }) })

/** Troca de astro ou item, sem olhar se foi ganho; tocar no item em uso tira, menos o instrumento, que a banda precisa. */
export function troca(v: Visual, x: Peca): Visual {
  if (ehAstro(x)) return { ...v, astro: x }
  const { lugar } = ITENS[x]
  return { ...v, [lugar]: v[lugar] === x && lugar !== 'mao' ? '' : x }
}
/** Muda o visual de quem joga. Só vale o que já foi ganho. */
export const veste = (p: Progresso, x: Peca): Progresso => (tem(p, x) ? { ...p, visual: troca(p.visual, x) } : p)
export function compraPeca(p: Progresso, x: Peca): Progresso {
  const preco = precoDe(x)
  if (!preco || tem(p, x) || p.palhetas < preco) return p
  return veste({ ...p, palhetas: p.palhetas - preco, comprados: [...p.comprados, x].sort() }, x)
}
/** Combinação ao acaso com as peças liberadas, ou com todas. */
export function sorteiaVisual(livre: (x: Peca) => boolean = () => true, sorteio: () => number = Math.random): Visual {
  const um = <T,>(l: T[]) => l[Math.floor(sorteio() * l.length)]
  const de = (lugar: Lugar) => listaItens.filter((i) => ITENS[i].lugar === lugar && livre(i))
  return { astro: um(listaAstros.filter(livre)), cabeca: um<Item | ''>(['', ...de('cabeca')]), rosto: um<Item | ''>(['', ...de('rosto')]), mao: um(de('mao')) }
}
/** Sorteia com o que a pessoa já tem. O instrumento fica: ele muda as lições. */
export const sorteia = (p: Progresso, sorteio?: () => number): Progresso => ({ ...p, visual: { ...sorteiaVisual((x) => tem(p, x), sorteio), mao: p.visual.mao } })
