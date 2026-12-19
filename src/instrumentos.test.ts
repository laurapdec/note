import { expect, it } from 'vitest'
import { CHAVES, CIFRAS, formaBanda, instrumentoDe, noBraco, PAPEIS, SOLTAS } from './instrumentos'
import { ITENS, listaItens, VISUAL, type Item } from './visual'

const maos = listaItens.filter((i) => ITENS[i].lugar === 'mao')
it('todo instrumento tem vista, e um só lugar na banda', () => {
  for (const i of maos) {
    expect(instrumentoDe(i), i).toBeDefined()
    expect(PAPEIS.filter((p) => p.itens.includes(i)), i).toHaveLength(1)
  }
  for (const p of PAPEIS) expect(p.itens).toContain(p.fantasma.mao)
})
it('a posição no braço soa a nota certa, na guitarra e no baixo', () => {
  for (const [cordas, soltas] of [[6, [40, 45, 50, 55, 59, 64]], [4, [28, 33, 38, 43]]] as const) {
    expect(SOLTAS.slice(0, cordas)).toEqual(soltas.map((m) => CIFRAS[m % 12]))
    for (let s = 0; s < 12; s++) { const [corda, casa] = noBraco(s, cordas); expect((soltas[corda] + casa) % 12, `${cordas} cordas`).toBe(s); expect(casa).toBeLessThanOrEqual(4) }
  }
})
it('cada nota do sax tem um dedilhado diferente', () => { expect(new Set(CHAVES).size).toBe(12) })
it('gente de verdade vem antes da inventada no mesmo instrumento', () => {
  const m = (id: string) => ({ id, visual: VISUAL })
  expect(formaBanda([m('real'), m('inventado')]).filter((x) => x.membro).map((x) => x.membro!.id)).toEqual(['real', 'inventado'])
})
it('a banda põe cada um no seu lugar, com fantasmas no que falta', () => {
  const m = (id: string, mao: Item) => ({ id, visual: { ...VISUAL, mao } })
  const v = formaBanda([m('a', 'eletrica'), m('b', 'violao'), m('c', 'baquetas')])
  expect(v.map((x) => [x.papel.nome, x.membro?.id ?? null])).toEqual([['Baixo', null], ['Bateria', 'c'], ['Teclado', null], ['Guitarra', 'a'], ['Voz', null], ['Sax', null], ['Guitarra', 'b']])
})
