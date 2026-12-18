import { expect, it } from 'vitest'
import { codifica, decodifica } from './amigos'
import { conclui, ganhos, interpreta, meuCartao } from './progresso'
import { ASTROS, codigoVisual, compraPeca, ITENS, leCodigoVisual, limpaVisual, listaAstros, listaItens, sorteia, sorteiaVisual, tem, troca, veste, VISUAL } from './visual'

const zero = interpreta(null)
it('astros e itens não repetem nome interno', () => {
  expect(Object.keys(ASTROS).filter((a) => Object.hasOwn(ITENS, a))).toEqual([])
})
it('começa com os astros livres e só veste o que já ganhou', () => {
  expect(listaAstros.filter((a) => tem(zero, a))).toEqual(['moicano', 'princesa', 'rei', 'poeta', 'rebelde', 'justin', 'ariana', 'kendrick', 'ebony', 'ajulia', 'duquesa', 'bk', 'djonga', 'nanda', 'tim', 'chico', 'john', 'paul', 'george', 'ringo', 'harry', 'niall', 'zayn', 'louis', 'liam'])
  expect(veste(zero, 'foguete')).toBe(zero)
  const p = veste(veste(zero, 'rei'), 'bone')
  expect(p.visual).toEqual({ astro: 'rei', cabeca: 'bone', rosto: '', mao: 'teclado' })
  expect(veste(p, 'bone').visual.cabeca).toBe('')
  expect(veste(veste(p, 'baixo'), 'baixo').visual.mao).toBe('baixo')
})
it('compra uma vez, com palhetas suficientes', () => {
  expect(compraPeca({ ...zero, palhetas: 39 }, 'grunge').comprados).toEqual([])
  const p = compraPeca({ ...zero, palhetas: 100 }, 'grunge')
  expect(p).toMatchObject({ palhetas: 60, comprados: ['grunge'], visual: { astro: 'grunge' } })
  expect(compraPeca(p, 'grunge')).toBe(p)
  expect(compraPeca({ ...zero, palhetas: 999 }, 'foguete').comprados).toEqual([])
  expect(interpreta(JSON.stringify(p))).toEqual(p)
})
it('ignora visual estragado ou da versão antiga', () => {
  for (const v of [null, 3, { ave: 'bento' }, { astro: 'toString' }]) expect(limpaVisual(v)).toEqual(VISUAL)
  expect(limpaVisual({ astro: 'rei', cabeca: 'microfone', rosto: 'x', mao: 'violao' })).toEqual({ astro: 'rei', cabeca: '', rosto: '', mao: 'violao' })
  expect(limpaVisual({ astro: 'fita', cabeca: 'bone', mao: 'baixo' })).toEqual({ ...VISUAL, cabeca: 'bone', mao: 'baixo' })
  expect(interpreta('{"comprados":["toString",1,"grunge"]}').comprados).toEqual(['grunge'])
})
it('o visual vai no link do amigo, e link sem visual continua valendo', () => {
  for (const astro of listaAstros) for (const i of listaItens) { const v = limpaVisual({ astro, [ITENS[i].lugar]: i }); expect(leCodigoVisual(codigoVisual(v))).toEqual(v) }
  const c = meuCartao({ ...zero, nome: 'Eu' }, 20001)
  expect(decodifica(codifica(c))).toEqual(c)
  for (const visual of [undefined, '<b>']) expect(decodifica(codifica({ ...c, visual }))!.visual).toBeUndefined()
})
it('subir de nível libera peças, e o sorteio só usa as liberadas', () => {
  const p = conclui({ ...zero, xp: 40 }, { ids: [1], erradas: new Set(), acertos: 5, total: 10, seguidas: 5 }, 20001)
  expect(ganhos({ ...zero, xp: 40 }, p, 20001).pecas).toEqual(['ruiva', 'fones'])
  for (const n of [0, 0.5, 0.999]) { const { visual: v } = sorteia(zero, () => n); for (const x of [v.astro, v.cabeca, v.rosto, v.mao]) if (x) expect(tem(zero, x)).toBe(true) }
})
it('a banda fictícia usa qualquer peça, sem limite, e sobrevive a recarregar', () => {
  expect(troca(VISUAL, 'foguete').astro).toBe('foguete')
  expect(listaItens.every((i) => troca(VISUAL, i)[ITENS[i].lugar] === i)).toBe(true)
  const ficticios = Array.from({ length: 40 }, (_, i) => ({ id: `inventado${i}`, nome: i ? `Nome ${i}` : '', visual: sorteiaVisual() }))
  expect(interpreta(JSON.stringify({ ...zero, ficticios })).ficticios).toEqual(ficticios)
  expect(interpreta('{"ficticios":[1,null,{"id":"x"},{"id":"abcdef1","visual":{"astro":"toString"}}]}').ficticios).toEqual([{ id: 'abcdef1', nome: '', visual: VISUAL }])
})
