// Sons curtos de acerto e erro, feitos na hora (sem arquivos).
let ctx: AudioContext | null = null
function nota(freq: number, quando: number, dura: number, volume = 0.14) {
  const c = ctx!, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + quando
  o.type = 'triangle'
  o.frequency.value = freq
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dura)
}
export function efeito(qual: 'certo' | 'errado' | 'fim') {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    if (qual === 'certo') { nota(660, 0, 0.16); nota(990, 0.09, 0.28) }
    else if (qual === 'errado') { nota(220, 0, 0.2); nota(175, 0.12, 0.3) }
    else [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, 0.35))
    if (qual === 'errado') navigator.vibrate?.(60)
  } catch { /* sem áudio: o jogo continua */ }
}
