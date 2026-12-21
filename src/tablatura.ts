/** Leitura de tablaturas em texto, como as do Cifra Club, para o leitor que toca sozinho. */
import { letraDe, type Nota } from './musica'

/** `t` em colunas do texto; `corda` 0 é a mais grave. `liga` é nota de ligado ou deslize: soa mais fraca. */
export interface NotaTab { t: number; corda: number; casa: number; midi: number; liga: boolean }
export interface Secao { nome: string; de: number }
export interface Tablatura { titulo: string; cordas: number; /** Escreve com bemóis, como em sol menor, ou com sustenidos */ bemois: boolean; /** Cifra de cada corda, da mais grave à mais aguda */ afinacao: string[]; notas: NotaTab[]; secoes: Secao[]; fim: number }

const CLASSE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const LINHA = /^\s*([A-Ga-g][#b♯♭]?)\s*\|(.*)$/
// Linha só de títulos entre colchetes; na virada de página dois podem vir colados
const CABECALHO = /^\s*(\[[^\]]+\]\s*)+$/
const REPETE = /\((\d+)\s*x\)/i
const CHAMA = /^\s*\((.+?)\s+(\d+)\s*x\)\s*$/i // "(Riff principal 3X)": toca de novo um trecho que já apareceu
const ATE_24 = 24

const limpa = (nome: string) => nome.replace(/^tab\s*-\s*/i, '').trim()
const chave = (nome: string) => limpa(nome).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Altura de cada corda solta pelas letras. Corda de baixo na região do baixo se tiver até 5 cordas. */
export function afina(letras: string[]): number[] {
  const classe = (l: string) => (CLASSE[l[0].toUpperCase()] + (/[#♯]/.test(l) ? 1 : /[b♭]/.test(l.slice(1)) ? -1 : 0) + 12) % 12
  const base = letras.length <= 5 ? 23 : 35 // a mais grave fica entre si0 e lá♯1 no baixo, si1 e lá♯2 no violão
  const alturas: number[] = []
  for (const l of letras) {
    const c = classe(l), antes = alturas.at(-1)
    alturas.push(antes === undefined ? base + ((c - base % 12 + 12) % 12) : antes + 1 + ((c - (antes + 1) % 12 + 12) % 12))
  }
  return alturas
}

interface Bloco { linhas: string[]; largura: number; vezes: number }

function blocoDe(linhas: string[]): Bloco {
  let vezes = 1
  const miolo = linhas.map((l) => {
    const resto = LINHA.exec(l)![2], fim = resto.lastIndexOf('|')
    const depois = fim >= 0 ? resto.slice(fim + 1) : ''
    const r = REPETE.exec(depois)
    if (r) vezes = Math.max(vezes, Math.min(Number(r[1]), 8))
    return (fim >= 0 ? resto.slice(0, fim) : resto).trimEnd()
  })
  return { linhas: miolo, largura: Math.max(...miolo.map((m) => m.length)), vezes }
}

/** Notas de uma linha: número de casa na coluna onde começa. */
function notasDaLinha(linha: string): { col: number; casa: number; liga: boolean }[] {
  const notas = []
  for (let i = 0; i < linha.length; i++) {
    if (!/\d/.test(linha[i])) continue
    let fim = i + 1
    if (/\d/.test(linha[fim] ?? '') && Number(linha.slice(i, fim + 1)) <= ATE_24) fim++
    notas.push({ col: i, casa: Number(linha.slice(i, fim)), liga: /[hp/\\bsr]/i.test(linha[i - 1] ?? '') })
    i = fim - 1
  }
  return notas
}

/** Lê o texto e devolve a tablatura, ou null se não houver nenhuma. */
export function leTablatura(texto: string, titulo = 'Tablatura'): Tablatura | null {
  const linhas = texto.replace(/\r/g, '').split('\n')
  let cordas = 0, afinacao: string[] = [], abertas: number[] = []
  const notas: NotaTab[] = [], secoes: Secao[] = [], porNome = new Map<string, Bloco>()
  let t = 0, nome = '', nomeNovo = false

  const poe = (b: Bloco, vezes = b.vezes) => {
    if (nomeNovo) { secoes.push({ nome, de: t }); nomeNovo = false }
    if (!secoes.length) secoes.push({ nome: 'Começo', de: 0 })
    for (let v = 0; v < vezes; v++) {
      b.linhas.forEach((l, i) => {
        const corda = cordas - 1 - i
        for (const n of notasDaLinha(l)) notas.push({ t: t + n.col, corda, casa: n.casa, midi: abertas[corda] + n.casa, liga: n.liga })
      })
      t += b.largura
    }
  }

  for (let i = 0; i < linhas.length; i++) {
    const cab = CABECALHO.exec(linhas[i])
    if (cab) { nome = limpa(linhas[i].split('[').at(-1)!.replace(']', '')); nomeNovo = true; continue }
    const chamada = CHAMA.exec(linhas[i])
    if (chamada) {
      const b = porNome.get(chave(chamada[1]))
      if (b) poe(b, Math.min(Number(chamada[2]), 8))
      continue
    }
    if (!LINHA.test(linhas[i])) continue
    const grupo: string[] = []
    while (i < linhas.length && LINHA.test(linhas[i])) grupo.push(linhas[i++])
    i--
    if (grupo.length < 4 || grupo.length > 7) continue
    if (!cordas) {
      cordas = grupo.length
      afinacao = grupo.map((l) => LINHA.exec(l)![1]).reverse().map((l) => l[0].toUpperCase() + l.slice(1))
      abertas = afina(afinacao)
    }
    if (grupo.length !== cordas) continue
    const b = blocoDe(grupo)
    if (nome && !porNome.has(chave(nome))) porNome.set(chave(nome), b)
    poe(b)
  }
  if (!notas.length) return null
  notas.sort((a, b) => a.t - b.t || a.corda - b.corda)
  return { titulo, cordas, bemois: usaBemois(notas), afinacao, notas, secoes: secoes.filter((s, i) => secoes[i + 1]?.de !== s.de), fim: t }
}

/** Nome do arquivo sem extensão e sem o nome do site. */
export const tituloDoArquivo = (nome: string) => nome.replace(/\.(pdf|txt|text)$/i, '').replace(/\s*-\s*cifra club$/i, '').trim() || 'Tablatura'

/** Melodia de domínio público, para experimentar sem arquivo. */
export const EXEMPLO = `[Brilha, brilha, estrelinha]
e|---------------------------------|
B|---------------------------------|
G|-----0-0-2-2-0-------------------| (2x)
D|-----------------3-3-2-2-0-0-----|
A|-3-3-------------------------3---|
E|---------------------------------|`

// [letra a partir do dó, acidente] de cada semitom
const SUSTENIDOS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]]
const BEMOIS = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]]
/** Nota na pauta para uma altura. */
export function notaEscrita(midi: number, bemois: boolean): Nota {
  const [letra, alter] = (bemois ? BEMOIS : SUSTENIDOS)[midi % 12]
  return { passo: (Math.floor(midi / 12) - 1) * 7 + letra, alter }
}
/** Bemóis quando si♭ e mi♭ aparecem mais que fá♯ e dó♯. */
export function usaBemois(notas: { midi: number }[]): boolean {
  const n = (c: number) => notas.filter((x) => x.midi % 12 === c).length
  return n(10) + n(3) > n(6) + n(1)
}
const ACIDENTE = { '-1': '♭', '0': '', '1': '♯' } as Record<string, string>
/** "Si♭" e "B♭". */
export const nomesDa = ({ passo, alter }: Nota): [string, string] => [letraDe(passo) + ACIDENTE[alter], 'CDEFGAB'[passo % 7] + ACIDENTE[alter]]
