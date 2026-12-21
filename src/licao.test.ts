import { describe, expect, it } from 'vitest'
import { catalogo, daTrilha, modosDe, padrao, somDe, TRILHAS, type Assunto, type Trilha, type Unidade } from './catalogo'
import { escolheTreino, FOCOS, montaLicao, nosDaUnidade, tiposDe } from './licao'
import { CLAVES, letraDe, lugarNaPauta, midiDe, raizesPara, sobe } from './musica'

const de = (id: number) => catalogo.find((a) => a.id === id)!
const alturas = (a: Assunto, modo: 'sobe' | 'desce' | 'junto' = 'junto', tom = 28) => somDe({ assunto: a, tom, modo }).toques.map((t) => t.midi)

describe('música', () => {
  it('a pauta e o som concordam', () => {
    expect(midiDe({ passo: 28, alter: 0 })).toBe(60)
    expect(midiDe({ passo: 33, alter: 0 })).toBe(69)
    expect([0, 2, 4, 6, 8].map((i) => letraDe(CLAVES.sol + i))).toEqual(['Mi', 'Sol', 'Si', 'Ré', 'Fá'])
    expect([0, 2, 4, 6, 8].map((i) => letraDe(CLAVES.fa + i))).toEqual(['Sol', 'Si', 'Ré', 'Fá', 'Lá'])
    expect([28, 29, 30, 31, 38, 39, 40].map((p) => lugarNaPauta('sol', p))).toEqual(['linha extra abaixo', 'logo abaixo da pauta', '1ª linha', '1º espaço', '5ª linha', 'logo acima da pauta', 'linha extra acima'])
    expect(sobe(30, [2, 4])).toEqual({ passo: 32, alter: 1 }) // mi, sol sustenido
    expect(sobe(31, [3, 5])).toEqual({ passo: 34, alter: -1 }) // fá, si bemol
  })
  it('toca as alturas certas', () => {
    expect(alturas(de(207))).toEqual([60, 67])
    expect(alturas(de(207), 'desce', 31)).toEqual([72, 65])
    expect(alturas(de(301))).toEqual([60, 64, 67])
    expect(alturas(de(308))).toEqual([60, 63, 66, 70])
    expect(alturas(de(401))).toEqual([60, 62, 64, 65, 67, 69, 71, 72])
    expect(alturas(de(104))).toEqual([60, 64])
    expect(alturas(de(534))).toEqual([71])
    expect(alturas(de(618))).toEqual([43])
    for (let n = 1; n <= 12; n++) expect(de(200 + n).saltos![1][1]).toBe(n)
  })
  it('todo ritmo fecha um compasso 4/4', () => {
    for (const a of catalogo) if (a.ritmo) expect(a.ritmo.reduce((t, d) => t + Math.abs(d), 0), a.nome).toBe(4)
  })
  it('todo som tem começo, duração e altura audível', () => {
    for (const a of catalogo) for (const [modo] of modosDe(a)) {
      const s = somDe({ ...padrao(a), modo })
      expect(s.dura).toBeGreaterThan(1)
      expect(s.dura).toBeLessThan(7)
      for (const t of s.toques) { expect(t.midi).toBeGreaterThanOrEqual(40); expect(t.midi).toBeLessThanOrEqual(96); expect(t.dura).toBeGreaterThan(0) }
    }
  })
})

describe('catálogo', () => {
  it('não repete id nem som dentro do grupo', () => {
    expect(new Set(catalogo.map((a) => a.id)).size).toBe(catalogo.length)
    for (const g of new Set(catalogo.map((a) => a.grupo))) {
      const sons = catalogo.filter((a) => a.grupo === g).map((a) => JSON.stringify(a.ritmo ?? alturas(a)))
      expect(new Set(sons).size, g).toBe(sons.length)
    }
  })
  it('a trilha completa ensina tudo, uma vez só', () => {
    expect(daTrilha('completa').map((a) => a.id).sort()).toEqual(catalogo.map((a) => a.id).sort())
  })
})

describe.each(Object.keys(TRILHAS) as Trilha[])('trilha %s', (t) => {
  const unidades: Unidade[] = TRILHAS[t].unidades
  it('cada unidade ensina todos os assuntos e termina em desafio', () => {
    for (const u of unidades) {
      expect(u.assuntos.every(Boolean) && u.assuntos.length >= 3, u.titulo).toBe(true)
      const nos = nosDaUnidade(u)
      expect(nos.filter((n) => n.tipo === 'licao').flatMap((n) => n.alvos)).toEqual(u.assuntos)
      expect(nos.at(-1)).toMatchObject({ tipo: 'desafio', alvos: u.assuntos })
    }
  })
  it.each(FOCOS)('toda pergunta tem 4 opções do mesmo grupo, sem ambiguidade, e notas que dá para escrever (foco %s)', (foco) => {
    for (let vez = 0; vez < 25; vez++) for (const u of unidades) for (const n of nosDaUnidade(u)) {
      const passos = montaLicao(n.alvos, new Set(), n.reforco, foco)
      for (const p of passos) {
        if (p.tipo === 'conhecer') continue
        expect(p.opcoes).toHaveLength(4)
        expect(p.opcoes.filter((o) => o === p.alvo)).toHaveLength(1)
        expect(new Set(p.opcoes.map((o) => o.assunto.rotulo)).size).toBe(4)
        expect(new Set(p.opcoes.map((o) => somDe(o).id)).size).toBe(4)
        for (const o of p.opcoes) {
          expect([o.assunto.grupo, o.tom, o.modo]).toEqual([p.alvo.assunto.grupo, p.alvo.tom, p.alvo.modo])
          if (o.assunto.saltos && o.assunto.grupo !== 'nota') expect(raizesPara(o.assunto.saltos)).toContain(o.tom)
        }
      }
      for (const a of n.alvos) {
        const ex = passos.filter((p) => p.tipo !== 'conhecer' && p.alvo.assunto.id === a.id)
        expect(ex).toHaveLength(2)
        expect(ex[0].tipo).not.toBe(ex[1].tipo)
        for (const p of ex) expect(tiposDe(a.grupo, foco)).toContain(p.tipo)
      }
      expect(passos.filter((p) => p.tipo !== 'conhecer')).toHaveLength(n.alvos.length * 2 + n.reforco.length)
    }
  })
  it('não reapresenta o que já se sabe', () => {
    const { assuntos } = unidades[0]
    expect(montaLicao(assuntos, new Set(assuntos.map((e) => e.id))).some((p) => p.tipo === 'conhecer')).toBe(false)
  })
})

describe('foco e treino livre', () => {
  it('o foco no instrumento só pergunta pelo desenho do instrumento nas notas e na partitura', () => {
    expect(tiposDe('nota', 'instrumento')).not.toContain('ouvir-nome')
    expect(tiposDe('sol', 'instrumento')).toEqual(['ver-tecla', 'nome-tecla'])
    expect(tiposDe('sol', 'teoria')).not.toContain('ver-tecla')
    expect(tiposDe('intervalo', 'instrumento')).toEqual(tiposDe('intervalo'))
  })
  it('treino traz primeiro o que mais se erra e respeita o tamanho', () => {
    const pool = catalogo.filter((a) => a.grupo === 'intervalo')
    const peso = (a: Assunto) => (a.id === 206 ? 5 : a.id === 201 ? 3 : 0)
    const t = escolheTreino(pool, 4, peso)
    expect(t).toHaveLength(4)
    expect(t.slice(0, 2).map((a) => a.id)).toEqual([206, 201])
    expect(new Set(t).size).toBe(4)
    expect(escolheTreino(pool.slice(0, 2), 10, peso)).toHaveLength(2)
  })
  it('treino com grupos misturados monta perguntas certas', () => {
    const alvos = [de(104), de(207), de(301), de(534), de(620), de(713)]
    for (const foco of FOCOS) for (const p of montaLicao(alvos, new Set(), [], foco)) {
      if (p.tipo === 'conhecer') continue
      expect(p.opcoes).toHaveLength(4)
      expect(new Set(p.opcoes.map((o) => o.assunto.grupo))).toEqual(new Set([p.alvo.assunto.grupo]))
    }
  })
})
