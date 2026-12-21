import { createContext, useContext } from 'react'
import type { Opcao } from './catalogo'
import { GLIFOS } from './glifos'
import { CHAVES, CIFRAS, instrumentoDe, noBraco, SOLTAS } from './instrumentos'
import { CLAVES, midiDe, sobe, type Clave, type Nota } from './musica'
import type { Item } from './visual'

/** Instrumento de quem joga: decide onde as notas aparecem. */
export const MeuInstrumento = createContext<Item | ''>('teclado')

const BASE = 74 // altura da linha de baixo da pauta; cada passo sobe 5
const Glifo = ({ d, x, y }: { d: string; x: number; y: number }) => <path d={d} transform={`translate(${x} ${y})`} fill="currentColor" />

/** Notas em uma pauta, lado a lado ou empilhadas. */
function Pauta({ clave, notas, junto, titulo }: { clave: Clave; notas: Nota[]; junto: boolean; titulo?: string }) {
  const fundo = CLAVES[clave], y = (p: number) => BASE - (p - fundo) * 5
  const alteradas = notas.filter((n) => n.alter).length
  const largo = notas.length > 5 ? 31 : 34
  const inicio = junto ? 62 + 12 * Math.min(alteradas, 3) : notas.length === 1 ? 68 : 60
  const w = junto ? inicio + 42 : inicio + largo * (notas.length - 1) + 28
  let desviada = false, acidentes = 0
  return (
    <svg className="figura pauta" viewBox={`0 16 ${w} 76`} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <path d={[0, 1, 2, 3, 4].map((i) => `M2 ${BASE - i * 10}H${w - 2}`).join('')} stroke="currentColor" strokeWidth="1.200" opacity=".75" />
      <Glifo d={GLIFOS[clave]} x={4} y={clave === 'sol' ? BASE : BASE - 4.2} />
      {notas.map((n, i) => {
        // Notas coladas em um acorde: a de cima vai para o lado
        desviada = junto && i > 0 && n.passo - notas[i - 1].passo === 1 && !desviada
        const x = junto ? inicio + (desviada ? 13 : 0) : inicio + i * largo, yn = y(n.passo)
        const xa = junto ? inicio - 20 - 11 * (acidentes % 3) : x - 19
        if (n.alter) acidentes++
        // O acidente vale até o fim do compasso: a nota natural logo depois precisa de bequadro
        const volta = !junto && !n.alter && i > 0 && notas[i - 1].passo === n.passo && notas[i - 1].alter !== 0
        const extras: number[] = []
        for (let p = fundo - 2; p >= n.passo; p -= 2) extras.push(p)
        for (let p = fundo + 10; p <= n.passo; p += 2) extras.push(p)
        return (
          <g key={i}>
            {extras.map((p) => <path key={p} d={`M${x - 11} ${y(p)}h22`} stroke="currentColor" strokeWidth="1.500" />)}
            {n.alter !== 0 && <Glifo d={n.alter > 0 ? GLIFOS.sustenido : GLIFOS.bemol} x={xa} y={n.alter > 0 ? yn + 5.2 : yn + 4} />}
            {volta && <Glifo d={GLIFOS.bequadro} x={x - 18} y={yn + 5.2} />}
            <ellipse cx={x} cy={yn} rx="6.600" ry="4.700" fill="currentColor" transform={`rotate(-18 ${x} ${yn})`} />
          </g>
        )
      })}
    </svg>
  )
}

const BRANCAS = [0, 2, 4, 5, 7, 9, 11], PRETAS = [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]]
/** Uma oitava de piano, do dó ao si, com uma tecla marcada. */
function Teclado({ tecla, titulo }: { tecla: number; titulo?: string }) {
  return (
    <svg className="figura teclado" viewBox="0 0 142 82" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      {BRANCAS.map((s, i) => <rect key={s} x={1 + i * 20} y="1" width="20" height="80" rx="3" fill={s === tecla ? 'var(--marca)' : '#fff'} stroke="currentColor" strokeWidth="1.500" />)}
      {PRETAS.map(([s, i]) => <rect key={s} x={i * 20 - 5.5} y="1" width="13" height="48" rx="2" fill={s === tecla ? 'var(--marca)' : 'currentColor'} stroke="currentColor" strokeWidth="1.500" />)}
    </svg>
  )
}

/** `oculta` tira a letra da bolinha: nas perguntas ela entregaria a resposta. */
type Parte = { tecla: number; titulo?: string; oculta?: boolean }
const rotulado = (titulo?: string) => (titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true as const })
const MARCA = 'var(--marca)'

/** Começo do braço, como em uma tablatura: corda grave embaixo, pestana à esquerda. À esquerda, a cifra de cada corda; na corda solta, a bolinha fica sobre ela. */
function Braco({ tecla, cordas, titulo, oculta }: Parte & { cordas: number }) {
  const [corda, casa] = noBraco(tecla, cordas), vao = 66 / (cordas - 1), y = (c: number) => 74 - c * vao, x = (k: number) => 22 + k * 29
  const cifra = CIFRAS[tecla], cx = casa ? x(casa - 0.5) : 10
  const letra = (t: string, lx: number, ly: number, tam: number) => <text x={lx} y={ly + tam * 0.36} textAnchor="middle" fontSize={tam} fontWeight="800" fill="currentColor">{t}</text>
  return (
    <svg className="figura braco" viewBox="0 -2 142 84" {...rotulado(titulo)}>
      <path d={`M22 ${y(cordas - 1) - 3}H139V77H22z`} fill="#e9cfa8" />
      <circle cx={x(2.5)} cy="41" r="4" fill="#fff" />
      <path d={[1, 2, 3, 4].map((k) => `M${x(k)} 5V77`).join('')} stroke="#8a7354" strokeWidth="2" />
      <path d="M22 5v72" stroke="currentColor" strokeWidth="5" />
      {Array.from({ length: cordas }, (_, c) => <path key={c} d={`M22 ${y(c)}H139`} stroke="currentColor" strokeWidth={2.6 - (c * 1.6) / (cordas - 1)} />)}
      {SOLTAS.slice(0, cordas).map((s, c) => (casa || c !== corda) && <g key={c}>{letra(s, 10, y(c), 9.5)}</g>)}
      <circle cx={cx} cy={y(corda)} r={casa ? 8.5 : 7.5} fill={MARCA} stroke="currentColor" strokeWidth="1.500" />
      {!oculta && letra(cifra, cx, y(corda), cifra.length > 1 ? 9 : casa ? 12 : 11)}
    </svg>
  )
}
/** Escada para a voz: um degrau por meio tom, do dó ao si. Os sustenidos são os escuros. */
function Degraus({ tecla, titulo }: Parte) {
  return (
    <svg className="figura degraus" viewBox="0 0 142 82" {...rotulado(titulo)}>
      {Array.from({ length: 12 }, (_, s) => <rect key={s} x={2 + s * 11.5} y={62 - s * 5} width="11.500" height={18 + s * 5} rx="1.500" fill={s === tecla ? MARCA : BRANCAS.includes(s) ? '#fff' : 'currentColor'} stroke="currentColor" strokeWidth="1.500" />)}
      <text x="7.700" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">dó</text>
    </svg>
  )
}
/** Xilofone: as notas naturais embaixo e os sustenidos em cima. */
function Barras({ tecla, titulo }: Parte) {
  const barra = (s: number, x: number, y: number, h: number) => <g key={s}><rect x={x} y={y} width="17" height={h} rx="4" fill={s === tecla ? MARCA : BRANCAS.includes(s) ? '#fff' : 'currentColor'} stroke="currentColor" strokeWidth="1.500" /><path d={`M${x + 8.5} ${y + 5}v.1M${x + 8.5} ${y + h - 5}v.1`} stroke="#8a7f9e" strokeWidth="3" strokeLinecap="round" /></g>
  return (
    <svg className="figura barras" viewBox="0 0 142 82" {...rotulado(titulo)}>
      {BRANCAS.map((s, i) => barra(s, 2 + i * 20, 36 + i, 44 - i * 2))}
      {PRETAS.map(([s, i]) => barra(s, i * 20 - 7.5, 2 + i / 2, 30 - i))}
    </svg>
  )
}
const LUGARES: [string, number, number, number][] = [['o', 10, 22, 5], ['1', 30, 41, 8], ['2', 49, 41, 8], ['3', 68, 41, 8], ['s', 68, 18, 5], ['4', 92, 41, 8], ['5', 111, 41, 8], ['6', 130, 41, 8], ['l', 92, 18, 5], ['m', 130, 64, 5]]
/** Chaves do sax alto: as marcadas ficam apertadas. */
function Chaves({ tecla, titulo }: Parte) {
  return (
    <svg className="figura chaves" viewBox="0 0 142 82" {...rotulado(titulo)}>
      <path d="M22 41H129" stroke="#f3c433" strokeWidth="24" strokeLinecap="round" opacity=".5" /><path d="M80 24v34" stroke="currentColor" strokeWidth="1.500" strokeDasharray="3 3" />
      {LUGARES.map(([k, x, y, r]) => <circle key={k} cx={x} cy={y} r={r} fill={CHAVES[tecla].includes(k) ? MARCA : '#fff'} stroke="currentColor" strokeWidth="1.800" />)}
    </svg>
  )
}
/** Uma nota no instrumento de quem joga. */
function NoInstrumento(parte: Parte) {
  const { vista, cordas = 6 } = instrumentoDe(useContext(MeuInstrumento))
  if (vista === 'braco') return <Braco {...parte} cordas={cordas} />
  const Vista = { teclas: Teclado, degraus: Degraus, barras: Barras, chaves: Chaves }[vista]
  return <Vista {...parte} />
}

/** Figuras de tempo em uma linha só. Colcheias e semicolcheias do mesmo tempo ficam ligadas. */
function Ritmo({ ritmo, titulo }: { ritmo: readonly number[]; titulo?: string }) {
  const Y = 56, TOPO = 24
  let t = 0, w = 20
  const figuras = ritmo.map((d) => {
    const f = { d, em: t, x: w }
    t += Math.abs(d)
    w += 12 + 30 * Math.sqrt(Math.abs(d)) // figuras longas ocupam mais espaço, mas não na mesma proporção do tempo
    return f
  })
  const grupos: typeof figuras[] = []
  for (const f of figuras) {
    const g = grupos.at(-1)
    if (g && f.d > 0 && f.d < 1 && g[0].d === f.d && Math.floor(g[0].em) === Math.floor(f.em)) g.push(f)
    else grupos.push([f])
  }
  return (
    <svg className="figura ritmo" viewBox={`0 12 ${w} 62`} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <path d={`M4 ${Y}H${w - 4}M${w - 4} ${Y - 14}v28`} stroke="currentColor" strokeWidth="1.200" opacity=".75" />
      {figuras.map(({ d, x }, i) => d < 0 ? <Glifo key={i} d={GLIFOS.pausa} x={x - 7} y={Y + 20} /> : (
        <g key={i}>
          <ellipse cx={x} cy={Y} rx="6.600" ry="4.700" fill={d >= 2 ? '#fff' : 'currentColor'} stroke="currentColor" strokeWidth={d >= 2 ? 2.4 : 0} transform={`rotate(-18 ${x} ${Y})`} />
          {d < 4 && <path d={`M${x + 5.8} ${Y - 2}V${TOPO}`} stroke="currentColor" strokeWidth="1.800" />}
          {d === 1.5 && <circle cx={x + 13} cy={Y - 4} r="2.200" fill="currentColor" />}
        </g>
      ))}
      {grupos.filter((g) => g[0].d > 0 && g[0].d < 1).map((g) => g.length === 1
        ? <Glifo key={g[0].em} d={GLIFOS.colchete} x={g[0].x + 5.8} y={TOPO + 40.4} />
        : <path key={g[0].em} d={`M${g[0].x + 4.9} ${TOPO + 2}H${g.at(-1)!.x + 6.7}${g[0].d === 0.25 ? `M${g[0].x + 4.9} ${TOPO + 9}H${g.at(-1)!.x + 6.7}` : ''}`} stroke="currentColor" strokeWidth="4.500" />)}
    </svg>
  )
}

/** O desenho de um assunto: o instrumento para notas, pauta para o resto, figuras de tempo para ritmo. `tecla` mostra a leitura no instrumento. */
export function Figura({ o: { assunto: a, tom, modo }, tecla, titulo, oculta }: { o: Opcao; tecla?: boolean; titulo?: string; oculta?: boolean }) {
  if (a.ritmo) return <Ritmo ritmo={a.ritmo} titulo={titulo} />
  if (a.passo !== undefined) {
    const nota = { passo: a.passo, alter: 0 }
    return tecla ? <NoInstrumento tecla={midiDe(nota) % 12} titulo={titulo} oculta={oculta} /> : <Pauta clave={a.grupo === 'fa' ? 'fa' : 'sol'} notas={[nota]} junto={false} titulo={titulo} />
  }
  if (a.grupo === 'nota') return <NoInstrumento tecla={midiDe(sobe(tom, a.saltos![0])) % 12} titulo={titulo} oculta={oculta} />
  const notas = a.saltos!.map((s) => sobe(tom, s))
  if (modo === 'desce') notas.reverse()
  return <Pauta clave="sol" notas={notas} junto={modo === 'junto' || a.grupo === 'acorde'} titulo={titulo} />
}
