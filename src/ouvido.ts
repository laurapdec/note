/** Ouve o instrumento pelo microfone e diz se a nota ou o acorde esperado soou. */
import { contexto } from './som'

/** Quanto de cada classe de nota (0 = dó) há no som, de 0 a 1. `espectro` em dB, como o AnalyserNode dá. */
export function croma(espectro: Float32Array, taxa: number, tamanho: number, de = 60, ate = 1700): number[] {
  const c = new Array(12).fill(0)
  const passo = taxa / tamanho
  for (let k = Math.max(1, Math.floor(de / passo)); k <= Math.min(espectro.length - 1, ate / passo); k++) {
    const db = espectro[k]
    if (!Number.isFinite(db)) continue
    // Só os picos: o vazamento ao redor de uma nota forte não conta como outra nota
    if (db < espectro[k - 1] || db < (espectro[k + 1] ?? -Infinity)) continue
    const midi = 69 + 12 * Math.log2((k * passo) / 440)
    c[((Math.round(midi) % 12) + 12) % 12] += 10 ** (db / 20)
  }
  const maior = Math.max(...c)
  return maior > 0 ? c.map((x) => x / maior) : c
}

/** O som tem todas as classes do alvo e o mais forte é uma delas. Uma nota sozinha precisa ser bem clara. */
export function confere(c: number[], alvo: number[]): boolean {
  const classes = [...new Set(alvo.map((m) => ((m % 12) + 12) % 12))]
  if (!classes.length) return false
  const forte = c.indexOf(Math.max(...c))
  if (!classes.includes(forte)) return false
  const minimo = classes.length === 1 ? 1 : 0.3
  return classes.every((k) => c[k] >= minimo)
}

/** Decide quando avançar: o alvo soando por alguns quadros e, se for o mesmo de antes, com uma batida nova. */
export class Juiz {
  private seguidos = 0
  private armado = true
  private vale = Infinity
  private ultimo = ''
  quadro(c: number[], forca: number, alvo: number[], piso: number): boolean {
    const chave = [...new Set(alvo.map((m) => m % 12))].sort((a, b) => a - b).join()
    if (!this.armado) {
      // A mesma nota de novo só vale depois de uma palhetada nova (o volume sobe de novo)
      if (chave !== this.ultimo || forca > Math.max(this.vale * 1.8, piso)) this.armado = true
      else { this.vale = Math.min(this.vale, forca); return false }
    }
    if (forca < piso || !confere(c, alvo)) { this.seguidos = 0; return false }
    if (++this.seguidos < 3) return false
    this.seguidos = 0; this.armado = false; this.ultimo = chave; this.vale = forca
    return true
  }
}

export interface Ouvido { le(): { croma: number[]; forca: number; piso: number }; fecha(): void }

/** Pede o microfone. Sem filtros do navegador: eles apagam justamente as notas que duram. */
export async function abreOuvido(baixo = false): Promise<Ouvido> {
  const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
  const c = contexto(), fonte = c.createMediaStreamSource(fluxo), an = c.createAnalyser()
  an.fftSize = 8192
  an.smoothingTimeConstant = 0.4
  fonte.connect(an)
  const espectro = new Float32Array(an.frequencyBinCount), onda = new Float32Array(an.fftSize)
  let ruido = 0.003
  return {
    le() {
      an.getFloatFrequencyData(espectro)
      an.getFloatTimeDomainData(onda)
      let soma = 0
      for (const x of onda) soma += x * x
      const forca = Math.sqrt(soma / onda.length)
      // O ruído de fundo sobe devagar e desce na hora
      ruido = forca < ruido ? forca : ruido * 1.001
      return { croma: croma(espectro, c.sampleRate, an.fftSize, baixo ? 35 : 60), forca, piso: Math.max(0.006, ruido * 3) }
    },
    fecha() { fonte.disconnect(); fluxo.getTracks().forEach((t) => t.stop()) },
  }
}
