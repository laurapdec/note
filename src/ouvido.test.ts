import { describe, expect, it } from 'vitest'
import { confere, croma, Juiz } from './ouvido'

const TAXA = 48000, N = 8192
/** Espectro em dB com um pico em cada frequência, e harmônicos mais fracos. */
function espectro(freqs: number[]) {
  const e = new Float32Array(N / 2).fill(-110)
  for (const f of freqs) for (const [h, db] of [[1, -20], [2, -26], [3, -32], [4, -38]]) {
    const k = Math.round((f * h) / (TAXA / N))
    if (k < e.length) e[k] = Math.max(e[k], db)
  }
  return e
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
const ouve = (midis: number[]) => croma(espectro(midis.map(hz)), TAXA, N)

describe('ouvido', () => {
  it('reconhece uma nota sozinha e recusa a vizinha', () => {
    expect(confere(ouve([45]), [57])).toBe(true) // lá grave vale como lá
    expect(confere(ouve([46]), [45])).toBe(false)
  })
  it('reconhece o acorde e recusa outro parecido', () => {
    const doMaior = ouve([48, 52, 55, 60, 64])
    expect(confere(doMaior, [48, 52, 55])).toBe(true)
    expect(confere(doMaior, [45, 48, 52])).toBe(false) // lá menor pede o lá
    expect(confere(ouve([45, 52, 57, 60, 64]), [45, 48, 52])).toBe(true)
  })
  it('a mesma nota duas vezes só conta com uma palhetada nova', () => {
    const j = new Juiz(), c = ouve([52]), alvo = [52]
    const passa = (forca: number) => j.quadro(c, forca, alvo, 0.01)
    expect([passa(0.2), passa(0.2), passa(0.2)]).toEqual([false, false, true])
    // A nota continua soando, mais fraca: não conta de novo
    expect([0.15, 0.1, 0.08, 0.08, 0.08].map(passa)).not.toContain(true)
    // Palhetada nova: o volume sobe
    expect([0.3, 0.3, 0.3].map(passa)).toEqual([false, false, true])
  })
  it('silêncio não conta', () => {
    expect(new Juiz().quadro(ouve([52]), 0.001, [52], 0.01)).toBe(false)
  })
})
