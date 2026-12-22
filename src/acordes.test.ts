import { describe, expect, it } from 'vitest'
import { acordesDaLinha, desenho, leCifra, nomeia } from './acordes'
import { afina } from './tablatura'

const VIOLAO = afina(['E', 'A', 'D', 'G', 'B', 'E'])
const classes = (c: string) => [...leCifra(c)!.classes].sort((a, b) => a - b)
const forma = (c: string) => desenho(leCifra(c)!, VIOLAO)?.map((x) => (x < 0 ? 'x' : x)).join('')

describe('acordes', () => {
  it('lê cifras do jeito brasileiro e do jeito de fora', () => {
    expect(classes('C')).toEqual([0, 4, 7])
    expect(classes('Am')).toEqual([0, 4, 9])
    expect(classes('C7M')).toEqual([0, 4, 7, 11])
    expect(classes('Cmaj7')).toEqual([0, 4, 7, 11])
    expect(classes('F#m7(b5)')).toEqual([0, 4, 6, 9])
    expect(classes('D4')).toEqual([2, 7, 9])
    expect(classes('G/B')).toEqual([2, 7, 11])
    expect(leCifra('G/B')!.baixo).toBe(11)
    expect(classes('E5')).toEqual([4, 11])
    expect(classes('Bº')).toEqual([2, 5, 11])
    expect(classes('A7(9)')).toEqual([1, 4, 7, 9, 11])
  })
  it('não confunde palavras com acordes', () => {
    for (const t of ['Amor', 'Eu', 'De', 'Bom', 'Gato', 'Ah', 'Em7x']) expect(leCifra(t), t).toBeNull()
    expect(acordesDaLinha('Am       G/B    C7M  | (2x)')).toEqual([{ nome: 'Am', col: 0 }, { nome: 'G/B', col: 9 }, { nome: 'C7M', col: 16 }])
    expect(acordesDaLinha('A vida é bela')).toBeNull()
    expect(acordesDaLinha('E|---3---|')).toBeNull()
  })
  it('dá nome ao que a tab toca junto', () => {
    expect(nomeia([48, 52, 55])).toBe('C')
    expect(nomeia([45, 52, 57, 60, 64])).toBe('Am')
    expect(nomeia([40, 47, 52])).toBe('E5')
    expect(nomeia([47, 55, 62])).toBe('G/B')
    expect(nomeia([43, 47, 50, 53])).toBe('G7')
    expect(nomeia([46, 53, 58], true)).toBe('Bb5')
    expect(nomeia([40])).toBeNull()
    expect(nomeia([40, 41])).toBeNull()
  })
  it('acha os desenhos que todo mundo aprende primeiro', () => {
    expect(forma('C')).toBe('x32010')
    expect(forma('Am')).toBe('x02210')
    expect(forma('E')).toBe('022100')
    expect(forma('Em')).toBe('022000')
    expect(forma('D')).toBe('xx0232')
    expect(forma('Dm')).toBe('xx0231')
    expect(forma('A')).toBe('x02220')
    expect(forma('F')).toBe('133211')
    expect(forma('Bm')).toBe('x24432')
  })
})
