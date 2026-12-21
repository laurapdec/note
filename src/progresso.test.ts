import { describe, expect, it } from 'vitest'
import { chegada, codifica, decodifica, junta, ranking, semanaDe, type Cartao } from './amigos'
import type { Assunto } from './catalogo'
import { juntaConta, paraNuvem, pontosFracos, une, compraGelo, conclui, diaDe, ganhos, interpreta, meuCartao, missoes, paraRevisar, viraDia } from './progresso'

const HOJE = 20001 // ímpar: a terceira missão é "acerte 5 seguidas"
const zero = interpreta(null)
const ok = (ids: number[], erradas: number[] = [], acertos = 0) => ({ ids, erradas: new Set(erradas), acertos, total: 10, seguidas: acertos })
const esp = (id: number) => ({ id }) as Assunto

describe('progresso', () => {
  it('aguenta dados estragados e relê o que salvou', () => {
    for (const t of ['x', 'null', '[]', '{"sabidos":{"a":1,"3":null},"xp":"9","trilha":"toString","dias":3,"amigos":[1],"hoje":null,"id":5}']) {
      expect(interpreta(t)).toMatchObject({ trilha: null, xp: 0, amigos: [] })
    }
    const p = conclui(zero, ok([1, 2], [2], 3), HOJE)
    expect(interpreta(JSON.stringify(p))).toEqual(p)
  })
  it('espaça os acertos, traz os erros de volta amanhã e não premia repetição adiantada', () => {
    let p = conclui(zero, ok([1, 2], [2]), HOJE)
    expect([p.sabidos[1].vence, p.sabidos[2].vence]).toEqual([HOJE + 2, HOJE + 1])
    expect(conclui(p, ok([1]), HOJE).sabidos[1]).toEqual(p.sabidos[1])
    expect(paraRevisar(p, [esp(1), esp(2)], HOJE + 5).map((e) => e.id)).toEqual([2, 1])
    for (let d = HOJE, i = 0; i < 9; i++) { d = p.sabidos[1].vence; p = conclui(p, ok([1]), d); expect(p.sabidos[1].vence).toBeGreaterThan(d) }
    expect(p.sabidos[1].caixa).toBe(5)
  })
  it('usa o dia local', () => {
    expect(diaDe(new Date(2026, 11, 18, 23, 59))).toBe(diaDe(new Date(2026, 11, 18, 0, 1)))
    expect(diaDe(new Date(2026, 11, 19))).toBe(diaDe(new Date(2026, 11, 18)) + 1)
  })
})

describe('sequência e gelo', () => {
  const tres = [0, 1, 2].reduce((p, i) => conclui(p, ok([1]), HOJE + i), zero)
  const depois = HOJE + 2
  it('conta uma vez por dia e guarda o recorde', () => {
    expect(conclui(tres, ok([1]), depois).sequencia).toBe(3)
    expect(viraDia(tres, depois + 1)).toBe(tres)
    const perdeu = viraDia({ ...tres, gelos: 0 }, depois + 2)
    expect(perdeu).toMatchObject({ sequencia: 0, recorde: 3 })
    expect(conclui(perdeu, ok([1]), depois + 2).sequencia).toBe(1)
  })
  it('o gelo protege um dia perdido, uma vez só', () => {
    const p = viraDia(tres, depois + 2)
    expect(p).toMatchObject({ sequencia: 3, gelos: 0, congelados: [depois + 1] })
    expect(viraDia(p, depois + 2)).toBe(p)
    expect(conclui(p, ok([1]), depois + 2).sequencia).toBe(4)
  })
  it('não gasta gelo se não cobrir todas as faltas', () => {
    expect(viraDia(tres, depois + 3)).toMatchObject({ sequencia: 0, gelos: 1, congelados: [] })
  })
  it('perder a sequência e voltar no mesmo dia conta 1', () => {
    expect(conclui({ ...tres, gelos: 0 }, ok([1]), depois + 9).sequencia).toBe(1)
  })
  it('vende gelo até o limite e só com palhetas', () => {
    expect(compraGelo({ ...zero, palhetas: 99 }).gelos).toBe(1)
    const p = compraGelo({ ...zero, palhetas: 250 })
    expect(p).toMatchObject({ gelos: 2, palhetas: 150 })
    expect(compraGelo(p)).toBe(p)
  })
})

describe('missões e ganhos', () => {
  it('paga cada missão uma vez e zera no dia seguinte', () => {
    const p1 = conclui(zero, ok([1], [], 9), HOJE)
    expect(ganhos(zero, p1, HOJE)).toMatchObject({ xp: 28, palhetas: 25, missoes: ['Acerte 5 seguidas'], primeiraDoDia: true })
    const p2 = conclui(p1, { ...ok([1], [], 10), desafio: 'd' }, HOJE)
    expect(ganhos(p1, p2, HOJE)).toMatchObject({ xp: 30, palhetas: 10 + 20 + 30, primeiraDoDia: false })
    expect(conclui(p2, { ...ok([1], [], 10), desafio: 'd' }, HOJE).palhetas - p2.palhetas).toBe(10)
    expect(missoes(p2, HOJE + 1).every((m) => m.feito === 0)).toBe(true)
  })
})

describe('amigos', () => {
  const c: Cartao = { id: 'abc123def', nome: 'Zé 🐦', dia: HOJE, xp: 50, xpSemana: 40, sequencia: 3, sabidos: 8 }
  it('o link vai e volta, e links estragados são recusados', () => {
    expect(decodifica(codifica(c))).toEqual(c)
    for (const t of ['', '%%%', btoa('[]'), btoa('{}'), codifica({ ...c, xp: -1 }), codifica({ ...c, nome: ' ' })]) expect(decodifica(t)).toBeNull()
    expect(decodifica(codifica({ ...c, nome: 'x'.repeat(500) }))!.nome).toHaveLength(20)
  })
  it('atualiza o amigo e ignora link antigo', () => {
    const novo = { ...c, dia: HOJE + 1, xp: 70 }
    expect(junta([c], novo)).toEqual([novo])
    expect(junta([novo], c)).toEqual([novo])
  })
  it('a chegada fica sempre à frente de quem lidera', () => {
    expect([0, 99, 100, 249, 250, 999, 1000, 12480].map(chegada)).toEqual([100, 100, 250, 250, 500, 1000, 2500, 25000])
  })
  it('a semana vai de segunda a domingo e zera o ranking', () => {
    const seg = diaDe(new Date(2026, 11, 14))
    expect(semanaDe(seg)).toBe(semanaDe(seg + 6))
    expect(semanaDe(seg - 1)).toBe(semanaDe(seg) - 1)
    const eu = meuCartao(conclui({ ...zero, nome: 'Eu' }, ok([1], [], 1), seg), seg)
    expect(eu.xpSemana).toBe(12)
    expect(ranking(eu, [{ ...c, dia: seg }], seg).map((x) => x.nome)).toEqual(['Zé 🐦', 'Eu'])
    expect(ranking(eu, [{ ...c, dia: seg - 1 }], seg).map((x) => x.nome)).toEqual(['Eu', 'Zé 🐦'])
  })
})

describe('conta em vários aparelhos', () => {
  const joga = (p: typeof zero, ids: number[], dia: number, em: number) => ({ ...conclui(p, ok(ids, [], 5), dia), em })
  const base = { ...joga(zero, [1], HOJE, 100), dono: 'ana', nome: 'Ana', trilha: 'notas' as const }
  const inventado = { id: 'inventado1', nome: 'Zé', visual: zero.visual }
  it('junta lições feitas em dois aparelhos', () => {
    const a = joga(base, [2], HOJE + 1, 200), b = { ...joga(base, [3], HOJE + 1, 300), trilha: 'ritmo' as const }
    const u = une(a, b)
    expect(Object.keys(u.sabidos)).toEqual(['1', '2', '3'])
    expect(u).toMatchObject({ xp: 40, sequencia: 2, trilha: 'notas', palhetas: b.palhetas })
    expect(paraNuvem(une(u, b))).toBe(paraNuvem(u))
    expect(paraNuvem(une(b, a))).toBe(paraNuvem(u))
  })
  it('comparar com a cópia guardada na conta não acusa diferença', () => {
    const volta = interpreta(paraNuvem({ ...base, ficticios: [inventado] }))
    expect(paraNuvem(juntaConta({ ...base, ficticios: [inventado] }, volta, 'ana', HOJE))).toBe(paraNuvem(volta))
  })
  it('entrar em um celular novo recupera palhetas e sequência, e leva a banda inventada', () => {
    const remoto = { ...base, palhetas: 300, gelos: 2, sequencia: 9, xp: 900 }
    const visita = { ...joga(zero, [7], HOJE, 999), trilha: 'ritmo' as const, nome: 'Outra', ficticios: [inventado] }
    const p = juntaConta(visita, remoto, 'ana', HOJE)
    expect(p).toMatchObject({ palhetas: 300, gelos: 2, sequencia: 9, xp: 900, nome: 'Ana', trilha: 'ritmo', dono: 'ana', ficticios: [inventado] })
    expect(Object.keys(p.sabidos)).toEqual(['1', '7'])
  })
  it('tirar alguém da banda inventada em um aparelho tira no outro', () => {
    const antes = { ...base, ficticios: [inventado] }
    expect(juntaConta(antes, { ...antes, ficticios: [], em: 500 }, 'ana', HOJE).ficticios).toEqual([])
  })
  it('conta nova leva o progresso do aparelho, mas não o de outra pessoa', () => {
    expect(juntaConta({ ...base, dono: '' }, null, 'ana', HOJE, 'Do Whistle')).toMatchObject({ xp: 20, dono: 'ana', nome: 'Ana' })
    expect(juntaConta(base, null, 'beto', HOJE)).toMatchObject({ xp: 0, sabidos: {}, dono: 'beto', nome: '' })
    expect(juntaConta(base, null, 'beto', HOJE, 'Beto').nome).toBe('Beto')
  })
})
it('a escolha da neve fica no aparelho, e vem ligada', () => {
  expect(interpreta(null).neve).toBe(true)
  const sem = { ...interpreta(null), neve: false }
  expect(interpreta(JSON.stringify(sem)).neve).toBe(false)
  expect(JSON.parse(paraNuvem(sem)).neve).toBe(true)
})
describe('pontos fracos e foco', () => {
  it('erro sobe 2, lição limpa desce 1, e some no zero', () => {
    let p = conclui(zero, ok([1, 2], [2]), HOJE)
    expect(p.erros).toEqual({ 2: 2 })
    p = conclui(p, ok([1, 2], [1, 2]), HOJE)
    expect(p.erros).toEqual({ 1: 2, 2: 4 })
    expect(pontosFracos(p, [esp(1), esp(2), esp(3)]).map((e) => e.id)).toEqual([2, 1])
    p = conclui(conclui(p, ok([1, 2]), HOJE), ok([1, 2]), HOJE)
    expect(p.erros).toEqual({ 2: 2 })
    for (let i = 0; i < 9; i++) p = conclui(p, ok([2], [2]), HOJE)
    expect(p.erros[2]).toBe(9)
    expect(interpreta(JSON.stringify(p)).erros).toEqual(p.erros)
  })
  it('o foco fica no aparelho e vem nos dois', () => {
    expect(interpreta(null).foco).toBe('tudo')
    expect(interpreta('{"foco":"xyz"}').foco).toBe('tudo')
    const p = { ...interpreta(null), foco: 'instrumento' as const }
    expect(interpreta(JSON.stringify(p)).foco).toBe('instrumento')
    expect(JSON.parse(paraNuvem(p)).foco).toBe('tudo')
    expect(une(p, { ...interpreta(null), em: 999 }).foco).toBe('instrumento')
  })
})
