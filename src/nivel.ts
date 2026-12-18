/** XP total para chegar a cada nível: 0, 50, 150, 300, 500... */
export const xpDoNivel = (n: number) => 25 * n * (n - 1)
export function nivelDe(xp: number): number {
  let n = 1
  while (xp >= xpDoNivel(n + 1)) n++
  return n
}
const TITULOS: [number, string][] = [[20, 'Ouvido absoluto'], [15, 'Maestro'], [10, 'Solista'], [6, 'Músico'], [3, 'Aprendiz'], [1, 'Ouvinte']]
export const tituloDe = (n: number) => TITULOS.find(([min]) => n >= min)![1]
