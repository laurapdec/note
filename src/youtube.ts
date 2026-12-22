// Vídeo do YouTube junto com a tab, pelo player oficial (o YouTube não deixa baixar o áudio).
export interface Alvo { video?: string; lista?: string }
const ID = /^[\w-]{11}$/

/** Lê um link do YouTube (vídeo, short, música) ou um id solto. Devolve null se não for do YouTube. */
export function lerLink(texto: string): Alvo | null {
  const t = texto.trim()
  if (ID.test(t)) return { video: t }
  let u: URL
  try { u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`) } catch { return null }
  const host = u.hostname.replace(/^(www|m|music)\./, '')
  let video: string | undefined
  if (host === 'youtu.be') video = u.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, tipo, id] = u.pathname.split('/')
    video = tipo === 'watch' ? u.searchParams.get('v') ?? undefined : ['shorts', 'embed', 'live', 'v'].includes(tipo) ? id : undefined
  } else return null
  return video && ID.test(video) ? { video } : null
}

/** Tempo no vídeo, "1:05.3", e de volta. */
export const mostraTempo = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${(Math.max(0, s) % 60).toFixed(1).padStart(4, '0')}`

export interface Player {
  playVideo(): void; pauseVideo(): void; seekTo(s: number, longe: boolean): void
  getCurrentTime(): number; getPlayerState(): number; setPlaybackRate(r: number): void
  getVideoData?(): { title?: string }; destroy(): void
}
interface YT {
  Player: new (el: HTMLElement, o: {
    width?: string; height?: string; videoId?: string; playerVars: Record<string, string | number>
    events: { onReady?: (e: { target: Player }) => void; onStateChange?: (e: { data: number; target: Player }) => void; onError?: () => void }
  }) => Player
}
let carregando: Promise<YT> | null = null
/** Carrega o script do player uma vez só. */
export function carregaYT(): Promise<YT> {
  const w = window as unknown as { YT?: YT & { loaded?: number }; onYouTubeIframeAPIReady?: () => void }
  if (w.YT?.Player && w.YT.loaded) return Promise.resolve(w.YT)
  carregando ??= new Promise<YT>((ok, erro) => {
    const antes = w.onYouTubeIframeAPIReady
    w.onYouTubeIframeAPIReady = () => { antes?.(); ok(w.YT!) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.onerror = () => { carregando = null; erro(new Error('sem YouTube')) }
    document.head.append(s)
  })
  return carregando
}
