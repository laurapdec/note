import { useSyncExternalStore } from 'react'
import type { Tambor } from './bateria'
import type { Som, Timbre, Toque } from './catalogo'

// Todos os sons são feitos na hora, sem arquivos. Tocar um sempre interrompe o anterior.
let ctx: AudioContext | null = null
let atual: GainNode | null = null
let fim: ReturnType<typeof setTimeout> | undefined
let estado: { id: string | null; erro: boolean } = { id: null, erro: false }
const ouvintes = new Set<() => void>()
const muda = (e: typeof estado) => { estado = e; ouvintes.forEach((f) => f()) }

export function contexto(): AudioContext {
  if (!ctx) {
    // No iPhone, deixa tocar mesmo com a chave no silencioso, como um player de música
    const sessao = (navigator as { audioSession?: { type: string } }).audioSession
    if (sessao) sessao.type = 'playback'
    ctx = new AudioContext()
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  return ctx
}

// Parciais: [múltiplo da frequência, volume]
const PARCIAIS: Record<Timbre, number[][]> = {
  piano: [[1, 1], [2, 0.42], [3, 0.2], [4, 0.1], [5, 0.05]],
  corda: [[1, 0.8], [2, 0.5], [3, 0.35], [4, 0.2], [5, 0.12], [6, 0.06]],
  baixo: [[1, 1], [2, 0.5], [3, 0.12]],
  barra: [[1, 1], [4, 0.22], [9, 0.05]],
  voz: [[1, 0.8], [2, 0.4], [3, 0.14], [4, 0.05]],
  fole: [[1, 0.5], [1.006, 0.35], [2, 0.3], [3, 0.2], [4, 0.1], [5, 0.07]],
  sax: [[1, 0.5], [2, 0.42], [3, 0.3], [4, 0.16], [5, 0.08]],
  sopro: [[1, 1], [2, 0.16], [3, 0.1]],
  clique: [[1, 1]],
}
const SUSTENTA: Timbre[] = ['voz', 'fole', 'sax', 'sopro']
let meu: Timbre = 'piano'
/** Timbre do instrumento de quem joga. */
export const usaTimbre = (t: Timbre) => { meu = t }
function toque(c: AudioContext, saida: AudioNode, t0: number, { midi, em, dura, timbre = meu, forca = 1 }: Toque) {
  const freq = 440 * 2 ** ((midi - 69) / 12), t = t0 + em
  for (const [n, v] of PARCIAIS[timbre]) {
    const o = c.createOscillator(), g = c.createGain(), pico = 0.2 * v * forca
    o.frequency.value = freq * n
    g.gain.setValueAtTime(0, t)
    if (SUSTENTA.includes(timbre)) {
      const ataque = timbre === 'sopro' ? 0.015 : 0.04
      g.gain.linearRampToValueAtTime(pico, t + ataque)
      g.gain.setValueAtTime(pico, Math.max(t + ataque, t + dura - 0.04))
      g.gain.linearRampToValueAtTime(0, t + dura)
    } else {
      g.gain.linearRampToValueAtTime(pico, t + 0.006)
      // Os harmônicos agudos somem antes, como em uma corda
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura / (1 + (n - 1) * 0.25))
    }
    o.connect(g).connect(saida)
    o.start(t)
    o.stop(t + dura + 0.02)
  }
}

let chiado: AudioBuffer | null = null
/** Um tambor da bateria, tocado já. */
export function bate(tambor: Tambor) {
  const c = contexto(), t = c.currentTime
  const volume = (v: number, dura: number) => {
    const g = c.createGain()
    g.gain.setValueAtTime(v, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura)
    g.connect(c.destination)
    return g
  }
  const pele = (de: number, ate: number, v: number, dura: number) => {
    const o = c.createOscillator()
    o.frequency.setValueAtTime(de, t)
    o.frequency.exponentialRampToValueAtTime(ate, t + dura * 0.4)
    o.connect(volume(v, dura)); o.start(t); o.stop(t + dura)
  }
  const ruido = (corte: number, v: number, dura: number) => {
    if (!chiado) {
      chiado = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate)
      const d = chiado.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter()
    s.buffer = chiado; f.type = 'highpass'; f.frequency.value = corte
    s.connect(f).connect(volume(v, dura)); s.start(t); s.stop(t + dura)
  }
  if (tambor === 'bumbo') pele(150, 48, 0.6, 0.28)
  else if (tambor === 'caixa') { pele(230, 170, 0.2, 0.12); ruido(1400, 0.28, 0.17) }
  else ruido(7500, 0.2, 0.06)
}
/** Cliques da contagem e um baixo simples por baixo da bateria. Desligue o nó devolvido para parar. */
export function acompanha(t0: number, tempo: number, compassos: number): AudioNode {
  const c = contexto(), g = c.createGain()
  g.connect(c.destination)
  for (let i = -4; i < compassos * 4; i++) toque(c, g, t0, { midi: i % 4 === 0 ? 96 : 91, em: i * tempo, dura: 0.06, timbre: 'clique', forca: i < 0 ? 1 : 0.35 })
  for (let k = 0; k < compassos; k++) {
    const midi = [40, 40, 45, 43][k % 4]
    for (const [x, m] of [[0, midi], [1.5, midi], [2, midi + 7], [3, midi]]) toque(c, g, t0, { midi: m, em: (k * 4 + x) * tempo, dura: tempo * 0.9, timbre: 'baixo', forca: 0.9 })
  }
  return g
}

function cala() {
  clearTimeout(fim)
  if (atual && ctx) {
    const g = atual
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    setTimeout(() => g.disconnect(), 90)
  }
  atual = null
}
export function toca(som: Som) {
  cala()
  try {
    const c = contexto(), g = c.createGain(), limite = c.createDynamicsCompressor()
    g.connect(limite).connect(c.destination)
    for (const x of som.toques) toque(c, g, c.currentTime + 0.06, x)
    atual = g
    muda({ id: som.id, erro: false })
    // Sem um toque na tela o navegador não deixa tocar: volta ao botão parado
    setTimeout(() => { if (atual === g && c.state !== 'running') para() }, 600)
    fim = setTimeout(() => { atual = null; muda({ id: null, erro: false }) }, (som.dura + 0.1) * 1000)
  } catch { muda({ id: null, erro: true }) }
}
export function para() {
  cala()
  muda({ id: null, erro: false })
}
export const useSom = () => useSyncExternalStore((f) => (ouvintes.add(f), () => void ouvintes.delete(f)), () => estado)

/** Saída para tocar aos poucos, como no leitor de tablatura. `toca` agenda uma nota; `fecha` cala tudo que já foi agendado. */
export function palco() {
  cala()
  const c = contexto(), g = c.createGain(), limite = c.createDynamicsCompressor()
  g.connect(limite).connect(c.destination)
  return {
    toca: (t0: number, x: Toque) => toque(c, g, t0, x),
    fecha: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.012); setTimeout(() => g.disconnect(), 90) },
  }
}
