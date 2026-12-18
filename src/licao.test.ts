import { describe, expect, it } from 'vitest'
import dados from './catalogo.json'
import { daRegiao, montaLicao, nosDaUnidade, REGIOES, unidades, type Especie, type Regiao } from './licao'

const catalogo = dados as Especie[]
const regioes = Object.keys(REGIOES) as Regiao[]

describe('catálogo', () => {
  it('toda espécie tem foto e ao menos dois cantos, com crédito e licença que permite adaptação', () => {
    for (const e of catalogo) {
      expect(e.sons.length, e.nome).toBeGreaterThanOrEqual(2)
      for (const m of [e.foto, ...e.sons]) {
        expect(m.arquivo, e.nome).toMatch(/^[fs]\d+\.(jpg|mp3)$/)
        expect(m.credito, e.nome).toBeTruthy()
        expect(m.licenca, e.nome).not.toContain('nd')
      }
    }
  })
})

describe.each(regioes)('%s', (r) => {
  const especies = daRegiao(catalogo, r)
  it('divide todas as espécies da região em unidades, sem repetir', () => {
    const ids = unidades(especies).flat().map((e) => e.id)
    expect(especies.length).toBeGreaterThanOrEqual(15)
    expect(ids).toEqual(especies.map((e) => e.id))
  })
  it('só usa espécies da região, com 4 opções únicas e uma certa', () => {
    const ids = new Set(especies.map((e) => e.id))
    for (const u of unidades(especies)) {
      const passos = montaLicao(u, especies, new Set())
      for (const p of passos) {
        expect(ids.has(p.alvo.especie.id)).toBe(true)
        if (p.tipo === 'conhecer') continue
        const ops = p.opcoes.map((o) => o.especie.id)
        expect(ops.every((i) => ids.has(i))).toBe(true)
        expect(new Set(ops).size).toBe(4)
        expect(ops.filter((i) => i === p.alvo.especie.id)).toHaveLength(1)
      }
      for (const e of u) {
        const ex = passos.filter((p) => p.tipo !== 'conhecer' && p.alvo.especie.id === e.id)
        expect(ex).toHaveLength(2)
        expect(ex[0].tipo).not.toBe(ex[1].tipo)
        expect(ex[0].alvo.som.id).not.toBe(ex[1].alvo.som.id)
      }
    }
  })
  it('a trilha de cada unidade ensina todos os pássaros e termina em desafio', () => {
    for (const u of unidades(especies)) {
      const nos = nosDaUnidade(u)
      expect(nos.filter((n) => n.tipo === 'licao').flatMap((n) => n.alvos)).toEqual(u)
      expect(nos.at(-1)).toMatchObject({ tipo: 'desafio', alvos: u })
      expect(new Set(nos.map((n) => n.chave)).size).toBe(nos.length)
      for (const n of nos) {
        const ex = montaLicao(n.alvos, especies, new Set(), n.reforco).filter((p) => p.tipo !== 'conhecer')
        expect(ex).toHaveLength(n.alvos.length * 2 + n.reforco.length)
      }
    }
  })
  it('não reapresenta espécies conhecidas', () => {
    const u = unidades(especies)[0]
    expect(montaLicao(u, especies, new Set(u.map((e) => e.id))).some((p) => p.tipo === 'conhecer')).toBe(false)
  })
})
