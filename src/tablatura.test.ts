import { describe, expect, it } from 'vitest'
import { afina, batidasDe, EXEMPLO, gruposDe, leTablatura, nomesDa, notaEscrita, tituloDoArquivo, usaBemois } from './tablatura'
import { midiDe } from './musica'

// Um riff inventado, no formato dos sites de cifra
const TEXTO = `Tom: Am
[Intro]

[Tab - Riff]
E|-----------------|
B|-----------------|
G|-----------------| (2x)
D|---------2h3-----|
A|---0-3/5------10-|
E|-0~--------------|

[Primeira Parte]
Uma letra qualquer
(Riff 2X)

[Refrão] [Tab - Refrão]
E|-----|
B|-1---|
G|-0---|
D|-2---|
A|-3---|
E|-----|
`

describe('tablatura', () => {
  it('afina pelas letras das cordas', () => {
    expect(afina(['E', 'A', 'D', 'G', 'B', 'E'])).toEqual([40, 45, 50, 55, 59, 64])
    expect(afina(['D', 'A', 'D', 'G', 'B', 'E'])).toEqual([38, 45, 50, 55, 59, 64])
    expect(afina(['E', 'A', 'D', 'G'])).toEqual([28, 33, 38, 43])
  })
  it('lê notas, ligados, casas de dois dígitos, repetições e seções', () => {
    const t = leTablatura(TEXTO, 'Teste')!
    expect(t.cordas).toBe(6)
    expect(t.afinacao).toEqual(['E', 'A', 'D', 'G', 'B', 'E'])
    const riff = t.notas.filter((n) => n.t < 17)
    expect(riff.map((n) => [n.t, n.corda, n.casa, n.liga])).toEqual([
      [1, 0, 0, false], [3, 1, 0, false], [5, 1, 3, false], [7, 1, 5, true], [9, 2, 2, false], [11, 2, 3, true], [14, 1, 10, false],
    ])
    expect(riff.map((n) => n.midi)).toEqual([40, 45, 48, 50, 52, 53, 55])
    // 2x no bloco, mais 2x chamado pelo nome, mais o refrão
    expect(t.fim).toBe(17 * 4 + 5)
    expect(t.notas).toHaveLength(7 * 4 + 4)
    expect(t.secoes).toEqual([{ nome: 'Riff', de: 0 }, { nome: 'Primeira Parte', de: 34 }, { nome: 'Refrão', de: 68 }])
    const acorde = t.notas.filter((n) => n.t === 69)
    expect(acorde.map((n) => n.midi)).toEqual([48, 52, 55, 60])
  })
  it('sem tablatura, não devolve nada', () => {
    expect(leTablatura('Só a letra da música\nE mais nada')).toBeNull()
    expect(leTablatura('E|---|\nA|-3-|')).toBeNull()
  })
  it('o exemplo toca a melodia certa', () => {
    const t = leTablatura(EXEMPLO)!
    expect(t.notas.slice(0, 14).map((n) => n.midi)).toEqual([48, 48, 55, 55, 57, 57, 55, 53, 53, 52, 52, 50, 50, 48])
    expect(t.notas).toHaveLength(28)
  })
  it('tira a extensão e o nome do site do título', () => {
    expect(tituloDoArquivo('Arctic Monkeys - Do I Wanna Know - Cifra Club.pdf')).toBe('Arctic Monkeys - Do I Wanna Know')
    expect(tituloDoArquivo('riff.txt')).toBe('riff')
  })
})

describe('partitura da tablatura', () => {
  it('escreve cada altura na nota certa, com sustenido ou bemol', () => {
    for (let m = 28; m < 90; m++) for (const b of [true, false]) {
      const n = notaEscrita(m, b)
      expect(midiDe(n)).toBe(m)
      expect(Math.abs(n.alter)).toBeLessThanOrEqual(1)
      if (n.alter) expect(n.alter).toBe(b ? -1 : 1)
    }
    expect(notaEscrita(60, false)).toEqual({ passo: 28, alter: 0 })
    expect(nomesDa(notaEscrita(58, true))).toEqual(['Si♭', 'B♭'])
    expect(nomesDa(notaEscrita(54, false))).toEqual(['Fá♯', 'F♯'])
  })
  it('escolhe bemóis em sol menor e sustenidos em mi maior', () => {
    expect(usaBemois([43, 46, 50, 51, 53].map((midi) => ({ midi })))).toBe(true)
    expect(usaBemois([40, 42, 44, 47, 49].map((midi) => ({ midi })))).toBe(false)
    expect(leTablatura(EXEMPLO)!.bemois).toBe(false)
  })
})

describe('cifra, grupos e metrônomo', () => {
  const CIFRA = `Tom: C
[Intro] C  G  Am  F

[Primeira Parte]
C            G
Brilha, brilha, lá no céu
Am        F
Uma estrela que é só eu`
  it('lê os acordes por cima da letra, mesmo sem tablatura', () => {
    const t = leTablatura(CIFRA, 'Cifra')!
    expect(t.notas).toEqual([])
    expect(t.afinacao).toEqual(['E', 'A', 'D', 'G', 'B', 'E'])
    expect(t.cifra.map((l) => l.acordes.map((a) => a.nome).join(' '))).toEqual(['C G Am F', 'C G', 'Am F'])
    expect(t.cifra[0]).toMatchObject({ secao: 'Intro', letra: '' })
    expect(t.cifra[1].letra).toBe('Brilha, brilha, lá no céu')
    expect(t.cifra[1].acordes[1].col).toBe(13)
  })
  it('tablatura com cifra junto guarda as duas', () => {
    const t = leTablatura(`${CIFRA}\n${TEXTO}`)!
    expect(t.notas.length).toBeGreaterThan(0)
    expect(t.cifra).toHaveLength(3)
  })
  it('junta o que soa na mesma coluna e dá nome ao acorde', () => {
    const t = leTablatura(TEXTO)!
    const g = gruposDe(t)
    expect(g.at(-1)!.nome).toBe('C')
    expect(g.at(-1)!.idx).toHaveLength(4)
    expect(g[0].nome).toBeNull()
  })
  it('metrônomo segue as barras de compasso', () => {
    const t = leTablatura('e|----|----|\nB|----|----|\nG|----|----|\nD|----|----|\nA|----|----|\nE|-0--|-3--|')!
    expect(t.compassos).toEqual([0, 4])
    expect(batidasDe(t).map((b) => b.t)).toEqual([0, 1, 2, 3, 4, 5.25, 6.5, 7.75])
    expect(batidasDe(t).filter((b) => b.forte).map((b) => b.t)).toEqual([0, 4])
  })
})
