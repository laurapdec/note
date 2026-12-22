import { describe, expect, it } from 'vitest'
import { codifica, decodifica, rankingBateria, rankingTabs, semanaDe, type Cartao } from './amigos'
import { alvoEm, linhaDaCifra, linhaDaTab, notasDoAcorde } from './leitor'
import { interpreta, meuCartao, pratica, tocouTab, une, xpDaTab } from './progresso'
import { afina, leTablatura } from './tablatura'

const CIFRA = '[Intro] C  G  Am  F\nC        G\nUma letra'
describe('leitor', () => {
  it('cifra vira um acorde por compasso, com o desenho do violão', () => {
    const l = linhaDaCifra(leTablatura(CIFRA)!)
    expect(l.alvos.map((a) => [a.nome, a.t])).toEqual([['C', 0], ['G', 4], ['Am', 8], ['F', 12], ['C', 16], ['G', 20]])
    expect(l.fim).toBe(24)
    expect(l.batidas.filter((b) => b.forte)).toHaveLength(6)
    expect(l.alvos[2].desenho).toEqual([-1, 0, 2, 2, 1, 0])
    expect(alvoEm(l.alvos, 9)).toBe(2)
  })
  it('acorde sem desenho ainda soa, empilhado do baixo', () => {
    const n = notasDoAcorde('C7(b9)', afina(['E', 'A', 'D', 'G', 'B', 'E']))!
    expect(new Set(n.midis.map((m) => m % 12))).toEqual(new Set([0, 4, 7, 10, 1]))
    expect(notasDoAcorde('Oi', [])).toBeNull()
  })
  it('na tab, o desenho é o da própria tab', () => {
    const l = linhaDaTab(leTablatura('E|-0-|\nB|-1-|\nG|-0-|\nD|-2-|\nA|-3-|\nE|---|')!)
    expect(l.alvos).toHaveLength(1)
    expect(l.alvos[0]).toMatchObject({ nome: 'C', desenho: [-1, 3, 2, 0, 1, 0] })
    expect(linhaDaTab(leTablatura('E|---|\nB|---|\nG|---|\nD|---|\nA|-5-|\nE|---|')!).alvos[0]).toMatchObject({ nome: null, desenho: [-1, 5, -1, -1, -1, -1] })
  })
})

describe('tocar conta no progresso e nos rankings', () => {
  const zero = interpreta(null), seg = 20440 // uma segunda
  it('notas certas somam na semana, dão XP e mantêm a sequência', () => {
    const a = tocouTab(zero, 20, seg)
    expect(a.tabs).toEqual({ semana: semanaDe(seg), notas: 20, total: 20 })
    expect([a.xp, a.dias[seg], a.sequencia, a.ultimoDia]).toEqual([xpDaTab(20), 10, 1, seg])
    expect(tocouTab(a, 0, seg)).toBe(a)
    // Semana nova zera a da semana, não o total
    expect(tocouTab(a, 4, seg + 7).tabs).toEqual({ semana: semanaDe(seg) + 1, notas: 4, total: 24 })
    expect(xpDaTab(1000)).toBe(30)
    expect(pratica(zero, 0, seg)).toBe(zero)
  })
  it('guarda e junta o placar da tablatura entre aparelhos', () => {
    const a = tocouTab(zero, 10, seg)
    expect(interpreta(JSON.stringify(a)).tabs).toEqual(a.tabs)
    expect(interpreta('{"tabs":{"semana":"x","notas":-3}}').tabs).toEqual({ semana: 0, notas: 0, total: 0 })
    expect(une(a, tocouTab(zero, 30, seg)).tabs.notas).toBe(30)
    expect(une(tocouTab(zero, 50, seg), tocouTab(zero, 5, seg + 7)).tabs).toMatchObject({ semana: semanaDe(seg) + 1, notas: 5, total: 50 })
  })
  it('o link leva os placares da bateria e da tab', () => {
    const c = meuCartao({ ...tocouTab(zero, 12, seg), nome: 'Eu', bateria: { rock: 80 } }, seg)
    expect(decodifica(codifica(c))).toEqual(c)
    expect(c).toMatchObject({ tabs: 12, bateria: { rock: 80 } })
    expect(decodifica(codifica({ ...c, bateria: { rock: 999, x: 3 } as never }))!.bateria).toEqual({ rock: 100 })
  })
  it('rankings: bateria pelo recorde da música, tab pela semana', () => {
    const c = (id: string, nome: string, extra: Partial<Cartao>): Cartao => ({ id, nome, dia: seg, xp: 0, xpSemana: 0, sequencia: 0, sabidos: 0, ...extra })
    const lista = [c('aaaaaa', 'Ana', { bateria: { rock: 70 }, tabs: 5 }), c('bbbbbb', 'Bia', { bateria: { rock: 90 }, tabs: 9, dia: seg - 7 }), c('cccccc', 'Caio', {})]
    expect(rankingBateria(lista, 'rock').map((x) => x.nome)).toEqual(['Bia', 'Ana'])
    expect(rankingBateria(lista, 'disco')).toEqual([])
    expect(rankingTabs(lista, seg).map((x) => [x.nome, x.tabs])).toEqual([['Ana', 5], ['Bia', 0], ['Caio', 0]])
  })
})
