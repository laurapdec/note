import { Astro } from '../astros'
import { formaBanda, type Papel } from '../instrumentos'
import type { Visual } from '../visual'

export interface Membro { id: string; nome: string; eu: boolean; visual: Visual; ficticio?: boolean }

const CORES = ['#ffdf94', '#9fd0f2', '#f4f4ee', '#ec9a93', '#9ad8bd']
/** Pisca-pisca: cada cor acende em um momento. */
const Luzes = ({ pontos, r = 4.5 }: { pontos: [number, number][]; r?: number }) => <>{pontos.map(([x, y], i) => (
  <g key={i} className="luz" style={{ animationDelay: `${(i % 5) * -0.48}s` }}><circle cx={x} cy={y} r={r * 2.3} fill={CORES[i % 5]} opacity=".28" /><circle cx={x} cy={y} r={r} fill={CORES[i % 5]} /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.3} fill="#eaf1f5" /></g>
))}</>
const FLOCOS = Array.from({ length: 26 }, (_, i) => [68 + (i * 47) % 226, (i * 61) % 170, 1.4 + (i % 3) * 0.7])
const Presente = ({ x, y, l, a, cor, fita }: { x: number; y: number; l: number; a: number; cor: string; fita: string }) => (
  <g><rect x={x} y={y} width={l} height={a} rx="2.500" fill={cor} /><path d={`M${x + l / 2} ${y}v${a}M${x} ${y + a / 2}h${l}`} stroke={fita} strokeWidth="3.500" /><path d={`M${x + l / 2} ${y}q-9-9-10-2 1 4 10 2 9 2 10-2-1-7-10 2z`} fill={fita} /></g>
)
const Cenario = ({ neva }: { neva: boolean }) => (
  <svg className="cenario" viewBox="0 0 360 380" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <defs>
      <linearGradient id="noite" x2="0" y2="1"><stop stopColor="#10264a" /><stop offset="1" stopColor="#4777a3" /></linearGradient>
      <linearGradient id="sombra" x2="0" y2="1"><stop stopColor="#3a1a0a" stopOpacity=".22" /><stop offset=".2" stopColor="#3a1a0a" stopOpacity="0" /><stop offset=".45" stopColor="#3a1a0a" stopOpacity="0" /><stop offset=".54" stopColor="#3a1a0a" stopOpacity=".2" /><stop offset=".62" stopColor="#3a1a0a" stopOpacity="0" /></linearGradient>
      <radialGradient id="brilho"><stop stopColor="#ffd890" stopOpacity=".42" /><stop offset="1" stopColor="#f6e2b4" stopOpacity="0" /></radialGradient>
      <radialGradient id="luar"><stop stopColor="#c8dcec" stopOpacity=".5" /><stop offset="1" stopColor="#c8dcec" stopOpacity="0" /></radialGradient>
    </defs>
    <clipPath id="vista"><path d="M66 46h228v159H66z" /></clipPath>
    {/* Parede de toras */}
    <path d="M-300 0h960v205h-960z" fill="#9c6841" />
    <path d={[24, 50, 76, 102, 128, 154, 180].map((y) => `M-300 ${y}h960`).join('')} stroke="#74482c" strokeWidth="4" />
    <path d={[5, 31, 57, 83, 109, 135, 161, 187].map((y) => `M-300 ${y}h960`).join('')} stroke="#b57f55" strokeWidth="3" />
    <g fill="none" stroke="#74482c" strokeWidth="2"><ellipse cx="22" cy="142" rx="7" ry="4" /><ellipse cx="338" cy="39" rx="7" ry="4" /><ellipse cx="46" cy="64" rx="5" ry="3" /></g>
    {/* Portão aberto para a noite de neve */}
    <g clipPath="url(#vista)">
      <path d="M66 46h228v159H66z" fill="url(#noite)" /><circle cx="258" cy="80" r="34" fill="url(#luar)" /><circle cx="258" cy="80" r="9" fill="#e6e9e4" />
      <path d="M60 158q50-34 112-8t128-12v70H60z" fill="#86b2d3" /><path d="M60 176q70-22 130-4t110-8v44H60z" fill="#dcebf6" />
      <path d="M212 166l13-34 13 34zM215 148l10-28 10 28z" fill="#22575a" /><path d="M219 137l6-17 6 17q-6-4-12 0z" fill="#eaf1f5" />
      <path d="M262 170l10-26 10 26zM264 156l8-22 8 22z" fill="#22575a" /><path d="M267 148l5-14 5 14q-5-3-10 0z" fill="#eaf1f5" />
      {neva && <g className="neve" fill="#eaf1f5">{[-170, 0].map((d) => FLOCOS.map(([x, y, r], i) => <circle key={`${d}${i}`} cx={x} cy={y + 40 + d} r={r} />))}</g>}
    </g>
    <path d="M66 46h228v16H66z" fill="#a53d40" /><path d="M66 54h228" stroke="#7a2b31" strokeWidth="2.500" />
    <path d="M64 205V44h232v161" stroke="#54382a" strokeWidth="9" fill="none" /><path d="M54 40q8-11 24-7 16-8 34-1 18-8 38 0 20-8 40 0 18-7 38 1 18-8 36 0 22-5 32 3 12 2 10 8H56q-6 0-2-4z" fill="#eaf1f5" />
    {/* Piso de tábuas e tapete */}
    <path d="M-300 205h960v175h-960z" fill="#a98467" />
    <path d={[232, 260, 290, 322, 354].map((y) => `M-300 ${y}h960`).join('')} stroke="#7f5d47" strokeWidth="2.500" />
    <path d="M-60 205v27M50 205v27M205 205v27M330 205v27M450 205v27M-110 232v28M120 232v28M275 232v28M400 232v28M-30 260v30M70 260v30M240 260v30M380 260v30M-90 290v32M20 290v32M170 290v32M345 290v32M470 290v32M100 322v32M290 322v32M410 322v32M30 354v26M210 354v26" stroke="#7f5d47" strokeWidth="2.500" />
    <path d="M-300 205h960" stroke="#54382a" strokeWidth="7" />
    <ellipse cx="180" cy="308" rx="168" ry="60" fill="#ebe6da" /><ellipse cx="180" cy="308" rx="158" ry="54" fill="#98323b" /><ellipse cx="180" cy="308" rx="138" ry="44" fill="none" stroke="#ebe6da" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" /><ellipse cx="180" cy="308" rx="118" ry="35" fill="#2f6b55" /><ellipse cx="180" cy="308" rx="102" ry="28" fill="#98323b" />
    {/* Sombra no alto da parede */}
    <path d="M-300 0h960v380h-960z" fill="url(#sombra)" />
    {/* Meias, guirlanda e caixas de som */}
    <path d="M6 72h48" stroke="#54382a" strokeWidth="4" strokeLinecap="round" />
    {[[12, '#a53d40'], [34, '#2f6b55']].map(([x, cor]) => <g key={x} transform={`translate(${x} 74)`}><path d="M1 4h12v18q10 1 10 8 0 5-7 5H7q-6 0-6-7z" fill={cor as string} /><rect x="-1" y="0" width="16" height="8" rx="3" fill="#eaf1f5" /></g>)}
    <circle cx="330" cy="88" r="17" fill="none" stroke="#2f6b55" strokeWidth="11" /><circle cx="330" cy="88" r="17" fill="none" stroke="#4f9a7d" strokeWidth="5" strokeDasharray="4 6" /><path d="M330 107q-13-10-14 0 1 8 14 1 13 7 14-1-1-10-14 0zM328 108l-6 13M332 108l6 13" fill="#a53d40" stroke="#a53d40" strokeWidth="3" strokeLinejoin="round" />
    {[4, 310].map((x) => <g key={x}><rect x={x} y="156" width="46" height="54" rx="6" fill="#6b2f36" /><rect x={x + 5} y="170" width="36" height="35" rx="4" fill="#e6dccb" /><circle cx={x + 23} cy="187" r="12" fill="#bfa286" /><circle cx={x + 23} cy="187" r="4.500" fill="#6b2f36" /><path d={`M${x + 9} 163h28`} stroke="#e6dccb" strokeWidth="3" strokeDasharray="3 4" /><path d={`M${x - 2} 158q2-8 12-6 8-6 17-1 10-4 16 1 7 0 7 6-6 5-12 0-7 6-14 0-8 6-14 0-6 4-12 0z`} fill="#eaf1f5" /></g>)}
    {/* Árvore */}
    <path d="M110 190h16v18h-16z" fill="#54382a" />
    <path d="M118 120l44 74q-11 8-22 1-11 8-22 0-11 8-22 0-11 7-22-1z" fill="#1b5546" /><path d="M118 84l36 62q-9 7-18 1-9 7-18 0-9 7-18 0-9 6-18-1z" fill="#266a56" /><path d="M118 50l27 50q-7 6-13 1-7 6-14 0-7 6-14 0-6 5-13-1z" fill="#35806a" />
    <path d="M118 50l9 17q-5 4-9 0-4 4-9 0zM82 147l7-12q6 8 12 5-2 8-9 8-6 3-10-1zM154 146l-6-10q-5 7-11 5 2 7 8 7 5 2 9-2z" fill="#eaf1f5" />
    <Luzes r={3.4} pontos={[[110, 84], [124, 92], [103, 112], [118, 116], [134, 112], [96, 130], [112, 137], [129, 134], [88, 163], [104, 160], [120, 166], [136, 160], [148, 172], [92, 184], [112, 185], [134, 184]]} />
    <path className="estrela" d="M118 28l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#f2cf74" stroke="#cf9f45" strokeWidth="2" strokeLinejoin="round" />
    <Presente x={84} y={194} l={24} a={20} cor="#3f6ea3" fita="#f2cf74" /><Presente x={126} y={198} l={28} a={16} cor="#a53d40" fita="#eaf1f5" /><Presente x={226} y={190} l={22} a={24} cor="#2f6b55" fita="#e0b777" />
    <circle cx="118" cy="125" r="92" fill="url(#brilho)" /><ellipse cx="180" cy="14" rx="230" ry="46" fill="url(#brilho)" />
    {/* Varal de luzes */}
    <path d="M-300 4Q-120 34 0 8q45 30 90 4t90 4 90-2 90-4q160 26 300-6" stroke="#24503f" strokeWidth="2.500" fill="none" />
    <Luzes pontos={[[-70, 22], [-35, 18], [14, 18], [38, 24], [64, 21], [92, 14], [118, 12], [146, 13], [172, 18], [200, 20], [228, 20], [256, 17], [284, 13], [312, 14], [340, 15], [385, 17], [420, 21]]} />
  </svg>
)
const Bateria = () => (
  <svg className="bateria" viewBox="0 0 120 62" aria-hidden="true">
    <path d="M14 14v42M106 14v42" stroke="#4a4458" strokeWidth="2.500" /><ellipse cx="14" cy="13" rx="14" ry="3.500" fill="#f3c433" /><ellipse cx="106" cy="13" rx="14" ry="3.500" fill="#f3c433" />
    <rect x="18" y="28" width="24" height="18" rx="4" fill="#5b3fd6" /><rect x="78" y="28" width="24" height="18" rx="4" fill="#5b3fd6" /><path d="M18 30h24M78 30h24" stroke="#fff" strokeWidth="4" />
    <circle cx="60" cy="39" r="21" fill="#fff" stroke="#5b3fd6" strokeWidth="5" /><path d="M63 25l-11 16h8l-3 12 11-17h-8z" fill="#ff8a5c" />
  </svg>
)

const Neve = ({ className, d }: { className: string; d: string }) => (
  <svg className={className} viewBox="0 0 360 30" preserveAspectRatio="none" aria-hidden="true"><path d={d} fill="#c4def2" transform="translate(0 3)" /><path d={d} fill="#f7fcff" /></svg>
)

/** A banda na garagem, vista de fora pela janela. Instrumento sem ninguém, nem inventado, mostra um fantasma. */
export function Garagem({ membros, abre, vaga, neva }: { neva: boolean; membros: Membro[]; abre: (m: Membro) => void; vaga: (p: Papel) => void }) {
  return (
    <div className="janela">
    <div className="garagem">
      <Cenario neva={neva} />
      <ul>
        {formaBanda(membros).map(({ papel, membro }, i) => {
          const visual = membro?.visual ?? papel.fantasma
          return (
            <li key={membro?.id ?? papel.nome}>
              <button className={!membro ? 'fantasma' : membro.ficticio ? 'ficticio' : ''} onClick={() => (membro ? abre(membro) : vaga(papel))} aria-label={membro ? `${membro.nome}${membro.eu ? ' (você)' : membro.ficticio ? ' (fictício)' : ''}: ${papel.nome}` : `Falta ${papel.nome.toLowerCase()}`}>
                <span className="musico"><Astro visual={visual} canta={i % 2 === 0} />{visual.mao === 'baquetas' && <Bateria />}</span>
                <span className="cracha"><strong>{membro ? (membro.eu ? 'Você' : membro.nome) : 'Falta'}</strong>{papel.nome}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <span className="vidro" aria-hidden="true" />
    </div>
    <Neve className="neve-topo" d="M6 27Q0 10 22 11q14-11 36-5 20-8 44-1 26-8 50 0 24-7 48 0 26-8 50 1 22-7 44 1 22-5 34 5 22 0 26 15-8 5-16-2-12 8-26 0-18 5-34-1-24 5-46 0-26 5-50 0-28 5-52 0-26 5-50 0-18 6-36 0-14 8-28 2-6 4-10 1z" />
    <Neve className="neve-peitoril" d="M0 27Q0 13 20 14q18-12 48-6 30-9 62-1 34-8 64 0 34-8 66 0 30-7 56 4 36-3 44 16z" />
    <span className="peitoril" aria-hidden="true" />
    </div>
  )
}
