import type { CSSProperties } from 'react'

/** Seis braços iguais, cada um com duas pontas em V. Muda o lugar dos V para ter flocos diferentes. */
const floco = (vs: [perto: number, abre: number][]) => Array.from({ length: 6 }, (_, k) => {
  const a = (k * Math.PI) / 3
  const em = (x: number, y: number) => `${(x * Math.cos(a) - y * Math.sin(a)).toFixed(2)} ${(x * Math.sin(a) + y * Math.cos(a)).toFixed(2)}`
  return `M0 0L${em(0, -10.5)}` + vs.map(([y, l]) => `M${em(-l, -y - l)}L${em(0, -y)}L${em(l, -y - l)}`).join('')
}).join('')
const FORMAS = [floco([[6, 3.2]]), floco([[3.6, 2.4], [7, 2.6]]), floco([[4.5, 4]])]

// Posição, tamanho e ritmo variam por floco, mas são fixos: a neve não pula quando a página se redesenha
const FLOCOS = Array.from({ length: 30 }, (_, i) => {
  const dura = 11 + ((i * 7) % 11)
  return {
    left: `${(i * 37 + 5) % 100}%`, width: 10 + ((i * 5) % 11), animationDuration: `${dura}s`, animationDelay: `${-((i * 13) % 29) / 29 * dura}s`,
    '--vento': `${((i * 11) % 60) - 30}px`, '--giro': `${i % 2 ? 360 : -360}deg`,
  } as CSSProperties
})

/** Flocos caindo e girando sobre a página da banda. Não atrapalham os toques, e somem para quem pede menos movimento. */
export const Nevasca = () => (
  <div className="nevasca" aria-hidden="true">
    {FLOCOS.map((style, i) => <svg key={i} style={style} viewBox="-12 -12 24 24"><path d={FORMAS[i % 3]} /></svg>)}
  </div>
)
