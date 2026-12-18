/** Nota escrita: `passo` conta as linhas e espaços (oitava * 7 + letra; o dó central é 28) e `alter` é +1 sustenido, -1 bemol. */
export interface Nota { passo: number; alter: number }
export const DO = 28
const LETRAS = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si']
const SEMITONS = [0, 2, 4, 5, 7, 9, 11]

export const midiDe = ({ passo, alter }: Nota) => 12 * (Math.floor(passo / 7) + 1) + SEMITONS[passo % 7] + alter
export const letraDe = (passo: number) => LETRAS[passo % 7]

/** Salto a partir da raiz: quantos graus na pauta e quantos semitons no ouvido. */
export type Salto = readonly [graus: number, semitons: number]
export function sobe(raiz: number, [graus, semitons]: Salto): Nota {
  const passo = raiz + graus
  return { passo, alter: midiDe({ passo: raiz, alter: 0 }) + semitons - midiDe({ passo, alter: 0 }) }
}
/** Raízes em que todos os saltos se escrevem sem dobrado sustenido nem dobrado bemol. */
export const raizesPara = (saltos: readonly Salto[]) => [28, 29, 30, 31, 32, 33].filter((r) => saltos.every((s) => Math.abs(sobe(r, s).alter) <= 1))

export const CLAVES = { sol: 30, fa: 18 } as const // passo da linha de baixo
export type Clave = keyof typeof CLAVES
const ORDINAL = ['', '1', '2', '3', '4', '5']
export function lugarNaPauta(clave: Clave, passo: number): string {
  const d = passo - CLAVES[clave]
  if (d === -1) return 'logo abaixo da pauta'
  if (d === 9) return 'logo acima da pauta'
  if (d < 0) return 'linha extra abaixo'
  if (d > 8) return 'linha extra acima'
  return d % 2 ? `${ORDINAL[(d + 1) / 2]}º espaço` : `${ORDINAL[d / 2 + 1]}ª linha`
}
