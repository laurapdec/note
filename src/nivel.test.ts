import { describe, expect, it } from 'vitest'
import dados from './catalogo.json'
import { AVES, codigoVisual, compraItem, leCodigoVisual, limpaVisual, listaAves, listaItens, nivelDe, novidades, premiosDoNivel, tem, veste, VISUAL, xpDoNivel } from './nivel'
import { interpreta, une } from './progresso'

const zero = interpreta(null, 20000)
const ave = (id: number) => ({ [id]: { caixa: 1, vence: 1 } })

describe('níveis e visual', () => {
  it('os pássaros desenhados existem no catálogo, com o mesmo nome', () => {
    for (const a of listaAves) expect(dados.find((e) => e.id === AVES[a].especie)?.nome, a).toBe(AVES[a].nome)
  })
  it('sobe de nível no XP exato', () => {
    expect([0, 49, 50, 149, 150, 300, 12480].map(nivelDe)).toEqual([1, 1, 2, 2, 3, 4, 22])
    for (let n = 2; n < 60; n++) expect([nivelDe(xpDoNivel(n) - 1), nivelDe(xpDoNivel(n))]).toEqual([n - 1, n])
  })
  it('começa só com o bem-te-vi e libera o resto jogando', () => {
    expect(listaAves.filter((a) => tem(zero, a))).toEqual(['bento'])
    expect(listaItens.filter((i) => tem(zero, i))).toEqual([])
    const p = { ...zero, xp: 150, recorde: 7, aves: ave(AVES.tucano.especie) }
    expect(novidades(zero, p)).toEqual({ nivel: 3, aves: ['tucano'], itens: ['laco', 'bone', 'lenco'] })
    expect(novidades(p, p)).toEqual({ nivel: null, aves: [], itens: [] })
  })
  it('só veste o que tem; tocar de novo tira; um por lugar', () => {
    expect(veste(zero, 'coroa')).toBe(zero)
    expect(veste(zero, 'arara')).toBe(zero)
    let p = { ...zero, xp: xpDoNivel(6) }
    p = veste(veste(veste(p, 'bone'), 'oculos'), 'palha')
    expect(p.visual).toEqual({ ...VISUAL, cabeca: 'palha', rosto: 'oculos' })
    expect(veste(p, 'palha').visual.cabeca).toBe('')
  })
  it('compra com sementes uma vez e já veste', () => {
    expect(compraItem({ ...zero, sementes: 59 }, 'flor').comprados).toEqual([])
    const p = compraItem({ ...zero, sementes: 100 }, 'flor')
    expect(p).toMatchObject({ sementes: 40, comprados: ['flor'], visual: { cabeca: 'flor' } })
    expect(compraItem({ ...p, sementes: 500 }, 'flor').sementes).toBe(500)
    expect(compraItem({ ...zero, sementes: 999 }, 'coroa').sementes).toBe(999)
  })
  it('pássaros também saem com sementes e nível, não com a lição', () => {
    const rico = { ...zero, sementes: 100, aves: ave(AVES.papagaio.especie) }
    expect(tem(rico, 'papagaio')).toBe(false)
    expect(compraItem({ ...rico, sementes: 99 }, 'papagaio').comprados).toEqual([])
    expect(compraItem(rico, 'papagaio')).toMatchObject({ sementes: 0, comprados: ['papagaio'], visual: { ave: 'papagaio' } })
    expect(compraItem({ ...zero, sementes: 999 }, 'arara').sementes).toBe(999)
    expect(novidades({ ...zero, xp: xpDoNivel(7) - 1 }, { ...zero, xp: xpDoNivel(7) })).toEqual({ nivel: 7, aves: ['picapau'], itens: [] })
    expect(premiosDoNivel(9)).toEqual(['udu'])
    const nomes = [...listaAves, ...listaItens]; expect(new Set(nomes).size).toBe(nomes.length)
  })
  it('o visual vai e volta no link de convite', () => {
    const v = { ave: 'tucano', cabeca: 'coroa', rosto: '', pescoco: 'laco' } as const
    expect(codigoVisual(v)).toBe('tucano-coroa--laco')
    expect(leCodigoVisual(codigoVisual(v))).toEqual(v)
    expect(leCodigoVisual(undefined)).toBeNull()
    expect(leCodigoVisual('<b>-x')).toEqual(VISUAL)
    for (const x of [...listaAves, ...listaItens]) expect(x).toMatch(/^[a-z]+$/)
  })
  it('limpa visual estragado e junta compras de dois aparelhos', () => {
    for (const v of [null, 3, 'x', { ave: 'toString', cabeca: 'oculos', rosto: {}, pescoco: 'constructor' }]) expect(limpaVisual(v)).toEqual(VISUAL)
    const a = { ...compraItem({ ...zero, sementes: 60 }, 'flor'), em: 1 }, b = { ...compraItem({ ...zero, sementes: 180 }, 'fones'), em: 2 }
    expect(une(a, b)).toMatchObject({ comprados: ['flor', 'fones'], visual: { cabeca: 'fones' } })
  })
})
