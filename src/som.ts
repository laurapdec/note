import { useSyncExternalStore } from 'react'

// Um único player: tocar um canto sempre interrompe o anterior.
const audio = new Audio()
let estado: { arquivo: string | null; erro: boolean } = { arquivo: null, erro: false }
const ouvintes = new Set<() => void>()
const muda = (e: typeof estado) => { estado = e; ouvintes.forEach((f) => f()) }

export const midia = (arquivo: string) => `${import.meta.env.BASE_URL}midia/${arquivo}`

audio.addEventListener('ended', () => muda({ arquivo: null, erro: false }))
audio.addEventListener('error', () => { if (estado.arquivo) muda({ arquivo: null, erro: true }) })

export function toca(arquivo: string) {
  audio.src = midia(arquivo)
  muda({ arquivo, erro: false })
  audio.play().catch((e: DOMException) => {
    // AbortError: outro canto começou. NotAllowedError: falta um toque na tela.
    if (e.name !== 'AbortError' && estado.arquivo === arquivo) muda({ arquivo: null, erro: e.name !== 'NotAllowedError' })
  })
}
export function para() {
  audio.pause()
  muda({ arquivo: null, erro: false })
}
export const useSom = () => useSyncExternalStore((f) => (ouvintes.add(f), () => void ouvintes.delete(f)), () => estado)
