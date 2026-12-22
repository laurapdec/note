/** Músicas guardadas neste aparelho: tabs e cifras de texto, peças do editor e o vídeo de cada uma. */
import { limpaPeca, type Peca } from './peca'
import { lerLink } from './youtube'

export interface Video { link: string; /** Segundo do vídeo em que a música começa */ inicio: number }
export interface Guardada { id: string; titulo: string; texto?: string; peca?: Peca; video?: Video; em: number }

const CHAVE = 'note-musicas', ANTIGA = 'note-tablatura', MAX = 60
export const novoIdMusica = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => (b % 36).toString(36)).join('')

export function limpaGuardada(v: unknown): Guardada | null {
  if (!v || typeof v !== 'object') return null
  const x = v as Record<string, unknown>
  if (typeof x.id !== 'string' || !/^[a-z0-9]{4,24}$/.test(x.id)) return null
  const peca = x.peca === undefined ? undefined : limpaPeca(x.peca)
  const texto = typeof x.texto === 'string' && x.texto.length <= 300_000 ? x.texto : undefined
  if (!peca && !texto) return null
  const vd = x.video as Record<string, unknown> | undefined
  const video = vd && typeof vd.link === 'string' && lerLink(vd.link) && typeof vd.inicio === 'number' && Number.isFinite(vd.inicio) && vd.inicio >= 0 ? { link: vd.link, inicio: vd.inicio } : undefined
  return {
    id: x.id, titulo: typeof x.titulo === 'string' && x.titulo.trim() ? x.titulo.trim().slice(0, 80) : 'Sem nome',
    ...(peca ? { peca } : { texto }), ...(video ? { video } : {}), em: typeof x.em === 'number' ? x.em : 0,
  }
}

export function leBiblioteca(): Guardada[] {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    const boas = (Array.isArray(lista) ? lista : []).map(limpaGuardada).filter((g): g is Guardada => g !== null)
    // A última tablatura aberta antes da biblioteca existir
    const antiga = JSON.parse(localStorage.getItem(ANTIGA) ?? 'null')
    if (!boas.length && antiga && typeof antiga.texto === 'string') return [{ id: novoIdMusica(), titulo: String(antiga.titulo ?? 'Tablatura'), texto: antiga.texto, em: 0 }]
    return boas.sort((a, b) => b.em - a.em)
  } catch { return [] }
}
const grava = (lista: Guardada[]) => { try { localStorage.setItem(CHAVE, JSON.stringify(lista.slice(0, MAX))) } catch { /* cheio ou modo privado */ } }

/** Guarda (ou atualiza) e põe no topo. */
export function guarda(g: Guardada): Guardada[] {
  const lista = [{ ...g, em: Date.now() }, ...leBiblioteca().filter((x) => x.id !== g.id)]
  grava(lista)
  return lista
}
export function tira(id: string): Guardada[] {
  const lista = leBiblioteca().filter((x) => x.id !== id)
  grava(lista)
  return lista
}
