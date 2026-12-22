import { describe, expect, it } from 'vitest'
import { limpaGuardada } from './biblioteca'
import { folhasDaCifra, folhasDaPeca } from './folha'
import { compassosDe, figuraPerto, limpaPeca, novaPeca, paraTexto, pecaParaTab, posicaoDe, tabParaPeca, type Peca } from './peca'
import { montaPdf } from './pdf'
import { afina, gruposDe, leTablatura } from './tablatura'
import { lerLink } from './youtube'

const VIOLAO = afina(['E', 'A', 'D', 'G', 'B', 'E'])
const peca: Peca = {
  titulo: 'Teste <1>', afinacao: ['E', 'A', 'D', 'G', 'B', 'E'], bpm: 120, eventos: [
    { notas: [{ corda: 1, casa: 3 }, { corda: 2, casa: 2 }, { corda: 3, casa: 0 }, { corda: 4, casa: 1 }], dura: 2, parte: 'Intro' },
    { notas: [{ corda: 5, casa: 3 }], dura: 1 },
    { notas: [], dura: 0.5 },
    { notas: [{ corda: 0, casa: 12 }], dura: 0.5, acorde: 'E5' },
    { notas: [{ corda: 1, casa: 0 }], dura: 4 },
  ],
}

describe('peça do editor', () => {
  it('vira tab com ritmo: cada tempo são 4 colunas, no andamento da peça', () => {
    const t = pecaParaTab(peca)
    expect(t.notas.map((n) => [n.t, n.corda, n.casa])).toEqual([[0, 1, 3], [0, 2, 2], [0, 3, 0], [0, 4, 1], [8, 5, 3], [14, 0, 12], [16, 1, 0]])
    expect([t.fim, t.colunasPorSeg, t.compassos]).toEqual([32, 8, [0, 16]])
    expect(t.secoes).toEqual([{ nome: 'Intro', de: 0 }])
    expect(gruposDe(t).map((g) => g.nome)).toEqual(['C', null, 'E5', null])
  })
  it('volta de tab para peça sem perder notas, e o andamento junto', () => {
    const volta = tabParaPeca(pecaParaTab(peca))
    expect(volta.bpm).toBe(120)
    expect(volta.eventos.filter((e) => e.notas.length).map((e) => e.notas.length)).toEqual([4, 1, 1, 1])
    expect(volta.eventos[0]).toMatchObject({ dura: 2, parte: 'Intro' })
    const texto = tabParaPeca(leTablatura('E|-0---3-|\nB|-------|\nG|-------|\nD|-------|\nA|-------|\nE|-------|')!)
    expect(texto.eventos.map((e) => e.dura)).toEqual([1, 0.5])
  })
  it('figura mais perto e compassos de 4 tempos', () => {
    expect([figuraPerto(0.9), figuraPerto(3), figuraPerto(0.3), figuraPerto(9)]).toEqual([1, 4, 0.25, 4])
    expect(compassosDe(peca.eventos)).toEqual([[0, 1, 2, 3], [4]])
  })
  it('acha a corda: a casa mais baixa numa corda livre', () => {
    expect(posicaoDe(64, VIOLAO)).toEqual({ corda: 5, casa: 0 })
    expect(posicaoDe(64, VIOLAO, [5])).toEqual({ corda: 4, casa: 5 })
    expect(posicaoDe(30, VIOLAO)).toBeNull()
  })
  it('texto exportado abre de novo como tab com as mesmas notas', () => {
    const t = leTablatura(paraTexto(peca))!
    expect(t.notas.map((n) => [n.corda, n.casa])).toEqual(pecaParaTab(peca).notas.map((n) => [n.corda, n.casa]))
    expect(t.secoes.map((s) => s.nome)).toEqual(['Intro'])
  })
  it('recusa peça estragada e limpa o que der', () => {
    expect(limpaPeca({ afinacao: ['E'], eventos: [] })).toBeNull()
    const p = limpaPeca({ titulo: ' ', afinacao: ['E', 'A', 'D', 'G'], bpm: 9999, eventos: [{ dura: 3, notas: [] }, { dura: 1, notas: [{ corda: 9, casa: 1 }, { corda: 1, casa: 30 }, { corda: 1, casa: 2 }, { corda: 1, casa: 4 }] }] })!
    expect(p).toEqual({ titulo: 'Minha música', afinacao: ['E', 'A', 'D', 'G'], bpm: 90, eventos: [{ dura: 1, notas: [{ corda: 1, casa: 2 }] }] })
    expect(limpaPeca(novaPeca())).toEqual(novaPeca())
  })
})

describe('folha e PDF', () => {
  it('desenha partitura e tab sem números quebrados, e escapa o título', () => {
    const [pagina, ...resto] = folhasDaPeca(peca)
    expect(resto).toEqual([])
    expect(pagina).not.toMatch(/NaN|undefined|Infinity/)
    expect(pagina).toContain('Teste &lt;1&gt;')
    expect(pagina).toContain('>C</text>') // nome do acorde
    expect(pagina).toContain('>12</text>') // casa na tab
    expect((pagina.match(/<ellipse/g) ?? []).length).toBe(7)
  })
  it('peça longa ocupa mais páginas', () => {
    const longa = { ...peca, eventos: Array.from({ length: 400 }, (_, i) => ({ notas: [{ corda: i % 6, casa: i % 13 }], dura: 0.5 as const })) }
    const folhas = folhasDaPeca(longa)
    expect(folhas.length).toBeGreaterThan(1)
    for (const f of folhas) expect(f).not.toMatch(/NaN/)
  })
  it('cifra com letra', () => {
    const [f] = folhasDaCifra(leTablatura('[Intro] C  G\nC      G\nUma letra')!)
    expect(f).toContain('Uma letra')
    expect(f).toContain('>Intro<')
  })
  it('PDF bem montado: o xref aponta para cada objeto', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9])
    const pdf = montaPdf([{ jpeg, w: 10, h: 14 }, { jpeg, w: 10, h: 14 }], 'Ação')
    const txt = new TextDecoder('latin1').decode(pdf)
    expect(txt.startsWith('%PDF-1.4')).toBe(true)
    expect(txt.trimEnd().endsWith('%%EOF')).toBe(true)
    const xref = Number(/startxref\n(\d+)/.exec(txt)![1])
    expect(txt.slice(xref, xref + 4)).toBe('xref')
    const offsets = [...txt.slice(xref).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]))
    expect(offsets).toHaveLength(9)
    offsets.forEach((o, i) => expect(txt.slice(o).startsWith(`${i + 1} 0 obj`)).toBe(true))
    expect(txt).toContain('/Count 2')
  })
})

describe('biblioteca e vídeo', () => {
  it('guarda texto ou peça, com o vídeo, e recusa lixo', () => {
    expect(limpaGuardada({ id: 'abc123', titulo: 'X', texto: 'E|-0-|', video: { link: 'https://youtu.be/dQw4w9WgXcQ', inicio: 2.5 }, em: 1 }))
      .toEqual({ id: 'abc123', titulo: 'X', texto: 'E|-0-|', video: { link: 'https://youtu.be/dQw4w9WgXcQ', inicio: 2.5 }, em: 1 })
    expect(limpaGuardada({ id: 'abc123', titulo: 'X', peca: novaPeca(), video: { link: 'https://vimeo.com/1', inicio: 0 } })).not.toHaveProperty('video')
    for (const v of [null, { id: '!', texto: 'a' }, { id: 'abc123' }, { id: 'abc123', peca: { afinacao: [] } }]) expect(limpaGuardada(v)).toBeNull()
  })
  it('links do YouTube', () => {
    expect(lerLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10')).toEqual({ video: 'dQw4w9WgXcQ' })
    expect(lerLink('youtu.be/dQw4w9WgXcQ')).toEqual({ video: 'dQw4w9WgXcQ' })
    expect(lerLink('https://youtube.com.mal.com/watch?v=dQw4w9WgXcQ')).toBeNull()
  })
})
