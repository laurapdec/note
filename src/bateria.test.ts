import { expect, it } from 'vitest'
import { acha, batidasDe, estrelasDe, julga, MUSICAS, musicas, porcento } from './bateria'
import { interpreta, tocouBateria, une } from './progresso'

it('as músicas cabem em um jogo curto, em ordem e tocáveis com dois dedos', () => {
  for (const m of musicas) {
    const b = batidasDe(MUSICAS[m])
    expect(b.at(-1)!.t, m).toBeLessThan(35)
    b.forEach((x, i) => {
      if (i) expect(x.t).toBeGreaterThanOrEqual(b[i - 1].t)
      expect(b.filter((y) => Math.abs(y.t - x.t) < 0.01).length, `${m} ${x.t}`).toBeLessThanOrEqual(2)
      const antes = b.slice(0, i).findLast((y) => y.tambor === x.tambor)
      if (antes) expect(x.t - antes.t, `${m} ${x.t}`).toBeGreaterThan(0.2)
    })
  }
})
it('julga o toque pela distância da batida', () => {
  expect([0, -0.05, -0.1, 0.1, 0.2].map(julga)).toEqual(['perfeito', 'perfeito', 'cedo', 'tarde', null])
})
it('cada toque vale para a batida mais perto, do mesmo tambor, uma vez só', () => {
  const b = [{ t: 1, tambor: 'caixa' }, { t: 1, tambor: 'bumbo' }, { t: 1.2, tambor: 'caixa' }] as const
  const l = [...b]
  expect(acha(l, new Set(), 'caixa', 1.12)).toBe(2)
  expect(acha(l, new Set([2]), 'caixa', 1.12)).toBe(0)
  expect(acha(l, new Set(), 'bumbo', 1.02)).toBe(1)
  expect(acha(l, new Set(), 'chimbal', 1)).toBe(-1)
})
it('apertar tudo sem parar não ganha estrela', () => {
  for (const m of musicas) {
    const b = batidasDe(MUSICAS[m]), tocadas = new Set<number>(), p = { perfeitas: 0, boas: 0, sobras: 0, melhor: 0, total: b.length }
    for (let t = 0; t < b.at(-1)!.t; t += 0.1) for (const tambor of ['chimbal', 'caixa', 'bumbo'] as const) {
      const i = acha(b, tocadas, tambor, t)
      if (i < 0) p.sobras++
      else { tocadas.add(i); if (julga(t - b[i].t) === 'perfeito') p.perfeitas++; else p.boas++ }
    }
    expect(estrelasDe(porcento(p)), m).toBe(0)
  }
  expect(porcento({ perfeitas: 10, boas: 0, sobras: 0, melhor: 10, total: 10 })).toBe(100)
})
it('só estrela nova dá palhetas, e o recorde não cai', () => {
  const zero = interpreta(null)
  const a = tocouBateria(zero, 'rock', 80)
  expect([a.palhetas, a.bateria.rock]).toEqual([20, 80])
  expect(tocouBateria(a, 'rock', 60)).toBe(a)
  const b = tocouBateria(a, 'rock', 95)
  expect([b.palhetas, b.bateria.rock]).toEqual([30, 95])
  expect(interpreta(JSON.stringify(b)).bateria).toEqual({ rock: 95 })
  expect(interpreta('{"bateria":{"rock":900,"x":50,"disco":"a"}}').bateria).toEqual({ rock: 100 })
  expect(une({ ...zero, bateria: { rock: 70, disco: 90 } }, { ...zero, bateria: { rock: 80 } }).bateria).toEqual({ rock: 80, disco: 90 })
})
