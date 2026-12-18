import { expect, it } from 'vitest'
import { nivelDe, tituloDe, xpDoNivel } from './nivel'

it('sobe de nível no XP exato', () => {
  expect([0, 49, 50, 149, 150, 300, 12480].map(nivelDe)).toEqual([1, 1, 2, 2, 3, 4, 22])
  for (let n = 2; n < 60; n++) expect([nivelDe(xpDoNivel(n) - 1), nivelDe(xpDoNivel(n))]).toEqual([n - 1, n])
})
it('o título muda nos níveis certos', () => {
  expect([1, 2, 3, 6, 10, 15, 20, 99].map(tituloDe)).toEqual(['Ouvinte', 'Ouvinte', 'Aprendiz', 'Músico', 'Solista', 'Maestro', 'Ouvido absoluto', 'Ouvido absoluto'])
})
