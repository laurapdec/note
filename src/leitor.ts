/** O que o leitor toca e espera, em uma linha do tempo só, tanto da tablatura quanto da cifra. */
import { desenho, leCifra, type Desenho } from './acordes'
import { afina, batidasDe, gruposDe, type Tablatura } from './tablatura'

/** Um momento para tocar: uma nota ou um acorde. `t` em colunas (tab) ou em tempos (cifra). */
export interface Alvo { t: number; midis: number[]; nome: string | null; desenho: Desenho | null; /** Na cifra: linha e posição do acorde */ linha?: number; k?: number }
/** Um som agendado. `dura` na mesma unidade de `t`; `atraso` em segundos, para o rasgueado. */
export interface Som { t: number; midi: number; dura: number; forca: number; atraso?: number }
export interface Linha { alvos: Alvo[]; sons: Som[]; batidas: { t: number; forte: boolean }[]; fim: number }

export const TEMPOS_POR_ACORDE = 4

export function linhaDaTab(tab: Tablatura): Linha {
  const alvos = gruposDe(tab).map((g) => ({
    t: g.t, midis: g.midis, nome: g.nome,
    // O desenho é o que a própria tab manda apertar
    desenho: tab.afinacao.map((_, corda) => g.idx.map((i) => tab.notas[i]).find((n) => n.corda === corda)?.casa ?? -1),
  }))
  const sons = tab.notas.map((n, i) => {
    const prox = tab.notas.slice(i + 1).find((m) => m.corda === n.corda)
    return { t: n.t, midi: n.midi, dura: prox ? prox.t - n.t : 12, forca: n.liga ? 0.55 : 0.9 }
  })
  return { alvos, sons, batidas: batidasDe(tab), fim: tab.fim }
}

/** Notas do acorde no violão: o desenho, se houver; senão, empilhadas a partir do baixo. */
export function notasDoAcorde(nome: string, abertas: number[]): { midis: number[]; desenho: Desenho | null } | null {
  const a = leCifra(nome)
  if (!a) return null
  const d = desenho(a, abertas)
  if (d) return { midis: d.flatMap((c, i) => (c < 0 ? [] : [abertas[i] + c])), desenho: d }
  const baixo = 40 + ((a.baixo - 4 + 12) % 12)
  return { midis: [baixo, ...a.classes.filter((c) => c !== a.baixo).map((c) => baixo + 12 + ((c - a.baixo + 12) % 12))], desenho: null }
}

/** Cada acorde da cifra dura um compasso de quatro tempos, rasgueado no 1 e de leve no 3. */
export function linhaDaCifra(tab: Tablatura): Linha {
  const abertas = afina(tab.afinacao), alvos: Alvo[] = [], sons: Som[] = []
  tab.cifra.forEach((l, linha) => l.acordes.forEach(({ nome }, k) => {
    const n = notasDoAcorde(nome, abertas)
    if (!n) return
    const t = alvos.length * TEMPOS_POR_ACORDE
    alvos.push({ t, midis: n.midis, nome, desenho: n.desenho, linha, k })
    for (const [de, forca] of [[0, 0.8], [2, 0.45]]) n.midis.forEach((midi, i) => sons.push({ t: t + de, midi, dura: TEMPOS_POR_ACORDE - de, forca, atraso: i * 0.018 }))
  }))
  const fim = alvos.length * TEMPOS_POR_ACORDE
  return { alvos, sons, batidas: Array.from({ length: fim }, (_, t) => ({ t, forte: t % TEMPOS_POR_ACORDE === 0 })), fim }
}

/** O alvo que está soando na posição `pos` (o último que já começou). */
export const alvoEm = (alvos: Alvo[], pos: number) => alvos.findLastIndex((a) => a.t <= pos + 0.3)
