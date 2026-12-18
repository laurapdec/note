import { useId, type ReactNode } from 'react'
import { VISUAL, type Astro, type Item, type Visual } from './visual'

const TINTA = '#211a2c'
interface Desenho {
  pele: string
  /** Cabelo atrás da cabeça */
  atras?: ReactNode
  /** Cabelo sobre a testa */
  frente?: ReactNode
  /** Parte alta do penteado; some quando há chapéu */
  topo?: ReactNode
  /** Maquiagem, sob os olhos */
  pintura?: ReactNode
  /** Barba, bigode, pinta e óculos próprios; os óculos somem quando há outros */
  barba?: ReactNode
  oculos?: ReactNode
  cilios?: boolean
  roupa: string
  manga?: string
  calca: string
  /** Detalhes da roupa, sobre o tronco */
  peito?: ReactNode
  /** Cor dos olhos, quando é marcante */
  olhos?: string
}
const ESTRELA = 'M0-10l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L0 5l-5.900 3.200 1.200-6.600-4.900-4.600 6.700-.9z'
const Cachos = ({ cor, pontos }: { cor: string; pontos: [number, number, number][] }) => <g fill={cor}>{pontos.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
const CURTO = 'M29 42C25 12 44 5 60 5s35 7 31 37c-3-8-6-13-11-16-12 5-28 5-40 0-5 3-8 8-11 16z'
const MEIO = 'M60 7C39 4 25 18 28 48c5-7 9-14 13-21 8-3 15-8 19-14 4 6 11 11 19 14 4 7 8 14 13 21C95 18 81 4 60 7z'
const FRANJA = 'M28 46C24 12 44 5 60 5s36 7 32 41l-5-13q-27 5-54 0z'
const LADO = 'M28 46C24 14 42 4 62 5c20 1 33 14 30 41-3-9-8-15-15-19-12 3-24 1-33-5-4 8-10 14-16 24z'
const LONGO = 'M26 42C20 8 42 1 60 1s40 7 34 41c-1 14 4 30 9 46-9 8-21 8-28 2H45c-7 6-19 6-28-2 5-16 10-32 9-46z'

const TIGELA = 'M26 50C19 12 42 2 60 2s41 10 34 48l-5-3-1-12q-28 7-56 0l-1 12z'
const Terno = ({ gravata, lapela = '#4a4458' }: { gravata: string; lapela?: string }) => (
  <><path d="M50 72l10 20 10-20z" fill="#fff" /><path d="M58 77h4l1.500 12-3.500 4-3.500-4z" fill={gravata} /><path d="M49 73l11 21 11-21" stroke={lapela} strokeWidth="4" fill="none" /><path d="M60 94v14" stroke={lapela} strokeWidth="1.800" /></>
)
const BarbaRala = ({ cor }: { cor: string }) => <path d="M31 50q4 25 29 25t29-25q-5 13-14 12-7-4-15-4t-15 4q-9 1-14-12zM51 63q9-6 18 0-9 8-18 0z" fill={cor} opacity=".32" fillRule="evenodd" />

const DESENHOS: Record<Astro, Desenho> = {
  moicano: {
    pele: '#f3c7a4', roupa: '#2b2735', calca: '#3c4a78',
    frente: <path d="M30 34q2-16 16-22l-4 14zM90 34Q88 18 74 12l4 14z" fill="#d9a684" />,
    topo: <><path d="M46 24l-8-26 11 7 2-20 9 14 9-14 2 20 11-7-8 26q-14-7-28 0z" fill="#ff3d8b" /><path d="M52 18l-3-14 7 5 4-12 4 12 7-5-3 14q-8-3-16 0z" fill="#ff8fbc" /></>,
    peito: <><path d="M48 74l12 14 12-14" stroke="#8d88a3" strokeWidth="2.500" fill="none" /><g fill="#cfcbe0"><circle cx="44" cy="82" r="1.800" /><circle cx="76" cy="82" r="1.800" /><circle cx="44" cy="90" r="1.800" /><circle cx="76" cy="90" r="1.800" /></g></>,
  },
  princesa: {
    pele: '#f8d2b3', roupa: '#d3202c', calca: '#d3202c', cilios: true,
    atras: <path d={LONGO} fill="#f2c95c" />, frente: <><path d={MEIO} fill="#ffdc7a" /><path d="M34 34q10-6 16-15M86 34q-10-6-16-15" stroke="#e0ad3c" strokeWidth="2" fill="none" /></>,
    barba: <><path d="M29 44q0 20 20 19" stroke={TINTA} strokeWidth="2.200" fill="none" /><circle cx="50" cy="63" r="3" fill={TINTA} /><circle cx="29" cy="43" r="4" fill={TINTA} /></>,
    peito: <path d="M60 74v34" stroke="#ff8f8f" strokeWidth="2" />,
  },
  rei: {
    pele: '#a8714a', roupa: '#c81f25', calca: '#1d1a24',
    atras: <Cachos cor="#1b1620" pontos={[[31, 34, 10], [29, 48, 9], [32, 61, 8], [89, 34, 10], [91, 48, 9], [88, 61, 8]]} />,
    frente: <><path d={CURTO} fill="#1b1620" /><path d="M54 20q-7 6-3 15M60 20q5 5 1 12" stroke="#1b1620" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
    topo: <><path d="M36 16q1-28 13-28 11 5 22 0 13 0 13 28z" fill="#26212d" /><path d="M35 8h50v9H35z" fill="#f4f1fa" /><path d="M16 20q44-13 88 0-12 8-44 8T16 20z" fill="#26212d" /></>,
    peito: <><path d="M60 74v34" stroke="#f3d46b" strokeWidth="2.500" /><path d="M45 82l9 5M75 82l-9 5M44 92l10 4M76 92l-10 4" stroke={TINTA} strokeWidth="3" /></>,
  },
  poeta: {
    pele: '#f0c8a5', roupa: '#f3efe6', calca: '#42598a',
    frente: <><path d={CURTO} fill="#33241d" /><Cachos cor="#33241d" pontos={[[36, 22, 8], [46, 13, 9], [60, 10, 10], [74, 13, 9], [84, 22, 8], [30, 33, 5], [90, 33, 5]]} /></>,
    barba: <path d="M30 48q2 27 30 27t30-27q-4 11-13 11-8-4-17-4t-17 4q-9 0-13-11zM51 63q9-6 18 0-9 8-18 0z" fill="#33241d" fillRule="evenodd" />,
    oculos: <Redondos cor="#3a3340" />,
    peito: <><path d="M54 74l6 9 6-9" stroke="#c9c0ae" strokeWidth="2.500" fill="none" /><path d="M60 84v22" stroke="#c9c0ae" strokeWidth="1.800" /></>,
  },
  rebelde: {
    pele: '#f8d0b2', roupa: '#1f1b26', calca: '#1f1b26', cilios: true,
    atras: <path d="M28 40q-5 26-9 44l10-4 3 9 9-9h38l9 9 3-9 10 4q-4-18-9-44z" fill="#e5bd5e" />,
    frente: <><path d={LADO} fill="#f6d57b" /><path d="M44 22q10 7 30 5-8-9-12-20-10 4-18 15z" fill="#8a6335" opacity=".55" /></>,
    topo: <path d="M40 14l-4-12 10 5 3-11 9 9 8-10 4 11 10-4-3 13q-18-9-37-1z" fill="#f6d57b" />,
    peito: <><path d="M46 74q14 12 28 0" stroke="#d9c067" strokeWidth="2.500" fill="none" /><path d="M60 80v6M57 83h6" stroke="#d9c067" strokeWidth="2" /></>,
  },
  justin: {
    pele: '#f9d8be', roupa: '#7a4fc0', calca: '#3c4a78',
    atras: <path d="M28 36q-3 14 1 24h62q4-10 1-24z" fill="#80532f" />,
    frente: <><path d="M27 48C21 14 42 3 62 4c22 1 36 16 31 45l-5-11q-26 3-44-14 2 10-5 16-4-2-6-5-4 5-6 13z" fill="#a06a3c" /><path d="M48 12q14 16 38 18M62 9q10 9 25 12" stroke="#80532f" strokeWidth="2" fill="none" /></>,
    peito: <><path d="M46 75q14 13 28 0" stroke="#5d389c" strokeWidth="5" fill="none" /><path d="M55 82v10M65 82v10" stroke="#fff" strokeWidth="2" /><path d="M48 98h24v12H48z" fill="#5d389c" /></>,
  },
  ariana: {
    pele: '#efc09a', roupa: '#f7b6d2', calca: '#f5f2fb', cilios: true,
    atras: <path d="M58-14q42-8 46 34 2 34 8 74-10 8-20 2-2-40-8-66-6-24-26-30z" fill="#8a5a34" />, frente: <path d={MEIO} fill="#a36d40" />,
    topo: <><path d="M46 8q0-24 18-26 22 0 18 26-18-6-36 0z" fill="#a36d40" /><path d="M47 4q17-6 34 0" stroke="#fff" strokeWidth="5" fill="none" /></>,
    pintura: <path d="M52 39l-14-5 4 7zM68 39l14-5-4 7z" fill={TINTA} />, peito: <path d="M46 75q14 12 28 0" stroke="#fff" strokeWidth="3" strokeDasharray="1 4" strokeLinecap="round" fill="none" />,
  },
  kendrick: {
    pele: '#6f4529', roupa: '#27407c', calca: '#2a2530',
    atras: <path d="M32 26l-7 14M30 34l-5 14M88 26l7 14M90 34l5 14" stroke="#17110d" strokeWidth="6" strokeLinecap="round" />,
    frente: <><path d={CURTO} fill="#17110d" /><path d="M36 24l-3 9M44 19l-2 10M52 17l-1 10M60 16v10M68 17l1 10M76 19l2 10M84 24l3 9" stroke="#17110d" strokeWidth="6" strokeLinecap="round" /><path d="M40 20q2-7 7-11M54 17q0-6 2-11M66 17q0-6-2-11M80 20q-2-7-7-11" stroke="#4b372a" strokeWidth="1.800" fill="none" /></>,
    barba: <path d="M50 58q10-5 20 0M50 67q10 9 20 0l-3 8q-7 4-14 0z" fill="#17110d" stroke="#17110d" strokeWidth="1.500" />,
    peito: <><path d="M52 72h16v36H52z" fill="#fff" /><path d="M50 74q2 14 10 15 8-1 10-15" stroke="#cfcbe0" strokeWidth="3" fill="none" /><circle cx="60" cy="91" r="3.500" fill="#cfcbe0" /></>,
  },
  tim: {
    pele: '#84512f', roupa: '#f5f2fb', calca: '#2b4fa8',
    atras: <Cachos cor="#1b1310" pontos={[[60, 4, 20], [40, 9, 17], [80, 9, 17], [28, 25, 15], [92, 25, 15], [27, 41, 11], [93, 41, 11]]} />,
    frente: <><path d={CURTO} fill="#1b1310" /><path d="M29 34h7v20q-5-2-7-8zM91 34h-7v20q5-2 7-8z" fill="#1b1310" /></>,
    barba: <path d="M46 60q7-7 14-3 7-4 14 3-6 2-14 0-8 2-14 0zM52 68q8 6 16 0l-3 7q-5 3-10 0z" fill="#1b1310" />,
    peito: <><path d="M50 72l10 22 10-22z" fill="#84512f" /><path d="M49 72l11 24 11-24" stroke="#2b4fa8" strokeWidth="5" fill="none" /><path d="M54 76q6 12 12 0" stroke="#e0a900" strokeWidth="2.500" fill="none" /></>,
  },
  chico: {
    pele: '#f3cdab', roupa: '#f5f2fb', calca: '#3c4a78', olhos: '#4fae9b',
    frente: <><path d={LADO} fill="#4a3021" /><path d="M46 13q14 11 36 12" stroke="#2f1d13" strokeWidth="2" fill="none" /></>,
    peito: <><path d="M36 80h48M36 88h48M36 96h48M36 104h48" stroke="#27407c" strokeWidth="3.500" /><path d="M52 73l8 9 8-9" stroke="#fff" strokeWidth="4" fill="none" /></>,
  },
  john: {
    pele: '#f6d3b8', roupa: '#f0ece2', calca: '#f0ece2', frente: <><path d={TIGELA} fill="#8a5a35" /><path d="M60 5q-3 14-12 29M60 5q4 14 13 29" stroke="#6b4325" strokeWidth="2" fill="none" /></>,
    oculos: <Redondos cor="#b58a1c" />, peito: <Terno gravata="#2a2530" lapela="#c9c0ae" />,
  },
  paul: {
    pele: '#f8d6ba', roupa: '#3b4468', calca: '#3b4468', cilios: true, frente: <><path d={TIGELA} fill="#2c1d17" /><path d="M70 6Q60 20 42 33M70 6q4 14 12 28" stroke="#4d352b" strokeWidth="2" fill="none" /></>,
    peito: <Terno gravata="#c8372d" lapela="#252c4a" />,
  },
  george: {
    pele: '#efc7a4', roupa: '#4f7d5b', calca: '#42598a',
    atras: <path d="M27 36q-4 22-5 34 8 6 16 0h44q8 6 16 0-1-12-5-34z" fill="#2f1e15" />, frente: <path d={MEIO} fill="#46301f" />,
    barba: <path d="M47 60q6-7 13-3 7-4 13 3l1 5-5-3q-9-3-18 0l-5 3z" fill="#2f1e15" />, peito: <Terno gravata="#f0a93a" lapela="#335640" />,
  },
  ringo: {
    pele: '#f3cbaa', roupa: '#7b3f9e', calca: '#2a2530', frente: <path d={TIGELA} fill="#211813" />,
    barba: <path d="M30 48q2 27 30 27t30-27q-4 12-14 12-7-4-16-4t-16 4q-10 0-14-12zM51 63q9-6 18 0-9 8-18 0z" fill="#211813" fillRule="evenodd" />, peito: <Terno gravata="#f7cf2d" lapela="#55286f" />,
  },
  harry: {
    pele: '#f8d3b6', roupa: '#fff4e2', manga: '#f7a8c0', calca: '#42598a',
    atras: <path d="M31 34c-7 5-6 13-7 19-1 3-2 4-4 5 5 2 9 1 12-2l4 2V34zM89 34c7 5 6 13 7 19 1 3 2 4 4 5-5 2-9 1-12-2l-4 2V34z" fill="#4a2c1a" />,
    // Só a parte de baixo, que aparece sob os chapéus
    frente: <path d="M32 45c-3 3-7 3-10 1 3-3 2-7 1-11-1-6 1-12 8-13L63 17 89 22c7 1 9 6 8 11-1 4-2 8 1 11-3 3-7 2-9-1-3-6-3-13-8-17-6-4-13-3-18-9-3 6-11 6-17 9-8 4-9 12-14 19z" fill="#6f452b" />,
    topo: <><path d="M32 45c-3 3-7 3-10 1 3-3 2-7 1-11-2-12 3-21 11-25C36-3 50-12 64-7c12-5 25 2 27 13 8 6 9 16 6 27-1 4-2 8 1 11-3 3-7 2-9-1-3-6-3-13-8-17-6-4-13-3-18-9-3 6-11 6-17 9-8 4-9 12-14 19z" fill="#6f452b" /><path d="M63 17C66 5 57-1 49 5c-8 5-9 12-18 18M63 17c1-9 9-14 17-9 6 4 6 10 12 15" stroke="#4a2c1a" strokeWidth="2" strokeLinecap="round" fill="none" /><path d="M59-2C50-4 42 1 38 8M71-2c7-1 13 3 16 9" stroke="#936040" strokeWidth="2" strokeLinecap="round" fill="none" /></>,
    pintura: <path d="M41 33.500q5-2.500 9-.5M70 33q4-2 9 .5" stroke="#4a2c1a" strokeWidth="2" strokeLinecap="round" fill="none" />,
    peito: <><path d="M36 70h13l3 42H36zM84 70H71l-3 42h16z" fill="#f7a8c0" /><path d="M60 99q-8-5.500-7-10.500 1-3.500 4-3 2 .3 3 2.500 1-2.200 3-2.500 3-.5 4 3 1 5-7 10.500z" fill="#e8506e" /></>,
  },
  niall: {
    pele: '#fbdcc6', roupa: '#2f7fd0', calca: '#e5d3ae', olhos: '#5aa5e8', frente: <path d={CURTO} fill="#b98a45" />,
    topo: <path d="M36 19Q34-4 58-6q24-3 27 24-9-6-24-5-14 0-25 6z" fill="#f0cf74" />, peito: <><path d="M51 73l9 10 9-10" stroke="#fff" strokeWidth="4" fill="none" /><path d="M60 83v10" stroke="#fff" strokeWidth="2" /></>,
  },
  zayn: {
    pele: '#d8a37a', roupa: '#1f1b26', calca: '#1f1b26', cilios: true, frente: <path d={CURTO} fill="#17120f" />,
    topo: <path d="M35 20q-4-24 20-28 26-4 32 18 1 6-1 10-10-8-25-7-15 0-26 7z" fill="#17120f" />, barba: <BarbaRala cor="#17120f" />,
    peito: <><path d="M52 72h16v36H52z" fill="#f5f2fb" /><path d="M52 73l-6 14 6 21M68 73l6 14-6 21" stroke="#8d88a3" strokeWidth="2" fill="none" /></>,
  },
  louis: {
    pele: '#f6d0b2', roupa: '#f5f2fb', calca: '#c8372d', olhos: '#5a9fc9',
    frente: <><path d="M28 47C22 13 42 3 62 4c22 1 35 16 30 43l-5-10q-12 2-23-6-14 7-27 3-5 4-9 13z" fill="#83552f" /><path d="M72 7Q60 24 40 30" stroke="#643e20" strokeWidth="2" fill="none" /></>,
    peito: <><path d="M36 80h48M36 89h48M36 98h48" stroke="#27407c" strokeWidth="4" /><path d="M50 72v36M70 72v36" stroke="#c8372d" strokeWidth="3.500" /></>,
  },
  liam: {
    pele: '#f1c8a6', roupa: '#b8392a', calca: '#3c4a78', frente: <path d={CURTO} fill="#5c3b25" />,
    topo: <path d="M38 17q0-16 16-19 22-3 28 18-10-6-22-5-12 0-22 6z" fill="#744c30" />, barba: <BarbaRala cor="#5c3b25" />,
    peito: <><path d="M46 70v40M74 70v40M36 84h48M36 98h48" stroke="#2a2530" strokeWidth="3.500" opacity=".7" /><path d="M54 72h12v36H54z" fill="#fff" /></>,
  },
  ruiva: {
    pele: '#f9d8c2', roupa: '#2c8f86', calca: '#7a3d94', cilios: true,
    atras: <path d={LONGO} fill="#c4321f" />, frente: <path d={FRANJA} fill="#e0452b" />, oculos: <Redondos cor="#3b6fd1" lente="#6ea3ff" />,
    peito: <g fill="#ffd24a"><circle cx="50" cy="84" r="3" /><circle cx="66" cy="80" r="3" /><circle cx="60" cy="94" r="3" /><circle cx="74" cy="92" r="3" /></g>,
  },
  bigode: {
    pele: '#e6b48c', roupa: '#f7cf2d', calca: '#f5f2fb', frente: <path d={CURTO} fill="#1d1820" />,
    barba: <path d="M47 59q6-6 13-3 7-3 13 3-6 4-13 1-7 3-13-1z" fill="#1d1820" stroke="#1d1820" strokeWidth="2" strokeLinejoin="round" />,
    peito: <><path d="M60 74v34" stroke="#b08d00" strokeWidth="2" /><path d="M42 82h14M42 90h14M64 82h14M64 90h14" stroke="#c3262e" strokeWidth="3" /></>,
  },
  grunge: {
    pele: '#f6d3b8', roupa: '#7f9563', calca: '#6f8fbe',
    atras: <path d="M27 38q-6 24-7 38l10-3 4 6 8-6h36l8 6 4-6 10 3q-1-14-7-38z" fill="#d1a955" />, frente: <path d={MEIO} fill="#e6c170" />,
    barba: <path d="M42 65q18 14 36 0" stroke="#c99e64" strokeWidth="3" strokeDasharray="1 3" fill="none" />,
    peito: <><path d="M52 74h16v34H52z" fill="#f3efe6" /><path d="M52 82h16M52 91h16M52 100h16" stroke={TINTA} strokeWidth="3.500" /></>,
  },
  coque: {
    pele: '#eec3a0', roupa: '#ef7f9d', calca: '#2b2735', cilios: true,
    atras: <path d="M27 38q-4 28-12 46 12 4 20-6h50q8 10 20 6-8-18-12-46z" fill="#1b1620" />, frente: <path d={LADO} fill="#1b1620" />,
    topo: <><path d="M32 20C22-8 42-20 60-20S98-8 88 20q-28-12-56 0z" fill="#1b1620" /><path d="M36 8q24-11 48 0" stroke="#d3202c" strokeWidth="5" fill="none" /></>,
    pintura: <path d="M52 39l-17-5 5 8zM68 39l17-5-5 8z" fill={TINTA} />, peito: <path d="M46 75q14 10 28 0" stroke="#fff" strokeWidth="2.500" fill="none" />,
  },
  raio: {
    pele: '#fbe0cf', roupa: '#2b4fa8', calca: '#c8372d',
    atras: <path d="M28 38q-4 20-8 34l10-2 5 6h50l5-6 10 2q-4-14-8-34z" fill="#c9431d" />, frente: <path d={CURTO} fill="#ea5a24" />,
    topo: <path d="M38 15l-7-14 12 4 3-13 10 10 8-13 6 13 11-8-1 13 10-2-8 12q-22-10-44-2z" fill="#ea5a24" />,
    pintura: <><path d="M76 17L57 43h12L58 69l29-31H75l11-18z" fill="#e02634" stroke="#2b4fa8" strokeWidth="2.500" strokeLinejoin="round" /></>,
    peito: <path d="M46 75l14 32 14-32" stroke="#f7cf2d" strokeWidth="3" fill="none" />,
  },
  diva: {
    pele: '#b97a4c', roupa: '#e9b92f', calca: '#e9b92f', cilios: true,
    atras: <Cachos cor="#8f5a28" pontos={[[32, 18, 14], [24, 34, 14], [20, 52, 14], [22, 70, 13], [34, 80, 11], [88, 18, 14], [96, 34, 14], [100, 52, 14], [98, 70, 13], [86, 80, 11], [60, 8, 16], [46, 9, 13], [74, 9, 13]]} />,
    frente: <><path d={MEIO} fill="#b3763a" /><Cachos cor="#b3763a" pontos={[[32, 28, 8], [88, 28, 8], [44, 13, 8], [76, 13, 8], [60, 9, 8]]} /></>,
    peito: <g fill="#fff3bf"><path d={ESTRELA} transform="translate(60 92) scale(.8)" /></g>,
  },
  maluco: {
    pele: '#e9bb93', roupa: '#8a5430', calca: '#3c4a78',
    atras: <Cachos cor="#3b2a20" pontos={[[29, 38, 9], [27, 52, 9], [32, 66, 9], [91, 38, 9], [93, 52, 9], [88, 66, 9]]} />, frente: <path d={LADO} fill="#3b2a20" />,
    barba: <path d="M30 46q0 42 30 42t30-42q-5 12-14 12-8-4-16-4t-16 4q-9 0-14-12zM51 63q9-6 18 0-9 8-18 0z" fill="#3b2a20" fillRule="evenodd" />,
    oculos: <Escuros />, peito: <path d="M46 78l-4 28M74 78l4 28" stroke="#5f3618" strokeWidth="3" strokeDasharray="2 3" />,
  },
  reggae: {
    pele: '#8d5a38', roupa: '#2f8b45', calca: '#5b4a35',
    atras: <path d="M30 30q-10 26-11 56M36 36q-9 28-8 56M90 30q10 26 11 56M84 36q9 28 8 56M26 30Q12 50 11 74M94 30q14 20 15 44" stroke="#2a1c14" strokeWidth="8" strokeLinecap="round" fill="none" />,
    frente: <path d={CURTO} fill="#2a1c14" />,
    topo: <><path d="M27 26Q24-12 60-12t33 38q-33-13-66 0z" fill="#d3262b" /><path d="M27 24q1-14 4-20 29-9 58 0 3 6 4 20-33-13-66 0z" fill="#f4c62b" /><path d="M27 28q0-8 1-11 32-11 64 0 1 3 1 11-33-13-66 0z" fill="#2f8b45" /></>,
    barba: <path d="M50 67q10 8 20 0l-3 9q-7 5-14 0z" fill="#2a1c14" />, peito: <path d="M44 84h32M44 92h32" stroke="#f4c62b" strokeWidth="4" />,
  },
  guitarra: {
    pele: '#94603c', roupa: '#7b3f9e', calca: '#c8372d',
    atras: <Cachos cor="#1b1512" pontos={[[60, 8, 22], [38, 14, 18], [82, 14, 18], [27, 32, 17], [93, 32, 17], [28, 50, 13], [92, 50, 13]]} />,
    frente: <><path d={CURTO} fill="#1b1512" /><path d="M29 31q31-13 62 0v-8q-31-13-62 0z" fill="#e8681a" /><path d="M90 26l14 6-5 5 3 9-13-14z" fill="#e8681a" /></>,
    barba: <path d="M49 59q11-5 22 0" stroke="#1b1512" strokeWidth="2.500" fill="none" />, peito: <path d="M48 74q4 18 12 22 8-4 12-22" stroke="#f7cf2d" strokeWidth="3" fill="none" />,
  },
  laco: {
    pele: '#fbdccb', roupa: '#1aa0b8', calca: '#1d1a24', cilios: true,
    atras: <path d="M27 36q-4 22-5 38 12 6 18 0h40q6 6 18 0-1-16-5-38z" fill="#efe6cf" />, frente: <path d={FRANJA} fill="#fff6dc" />,
    topo: <path d="M60 4L34-12q-8 10 0 24zM60 4l26-16q8 10 0 24z" fill="#f2dfa6" stroke="#cdb672" strokeWidth="2" strokeLinejoin="round" />,
    peito: <g fill="#c9f2fa"><circle cx="50" cy="82" r="5" /><circle cx="64" cy="86" r="6" /><circle cx="54" cy="96" r="5" /><circle cx="70" cy="99" r="4" /></g>,
  },
  poderosa: {
    pele: '#d99f74', roupa: '#1fa35a', calca: '#f7cf2d', cilios: true,
    atras: <path d="M72-2q44 4 34 50-3 24 4 42-22 2-24-26-2-28-18-40z" fill="#241a1c" />, frente: <path d={CURTO} fill="#241a1c" />,
    topo: <><ellipse cx="70" cy="0" rx="14" ry="10" fill="#241a1c" /><path d="M58 4q12 5 24-1" stroke="#f7cf2d" strokeWidth="4" fill="none" /></>,
    barba: <g fill="none" stroke="#e0a900" strokeWidth="2.500"><circle cx="29" cy="60" r="6" /><circle cx="91" cy="60" r="6" /></g>,
  },
  loira: {
    pele: '#f9d8c2', roupa: '#ef5fa0', calca: '#1f1b26', cilios: true,
    atras: <Cachos cor="#d9b04f" pontos={[[33, 16, 13], [26, 32, 12], [24, 48, 11], [30, 62, 10], [87, 16, 13], [94, 32, 12], [96, 48, 11], [90, 62, 10], [60, 6, 15], [46, 9, 12], [75, 9, 12]]} />,
    frente: <><path d={LADO} fill="#f5d678" /><Cachos cor="#f5d678" pontos={[[42, 16, 9], [56, 10, 9], [72, 12, 9], [86, 24, 8], [32, 30, 7]]} /></>,
    barba: <circle cx="72" cy="57" r="1.700" fill="#4a2f25" />, peito: <path d="M47 75q13 16 26 0M60 83v14M55 90h10" stroke="#fff3bf" strokeWidth="2.500" fill="none" />,
  },
  tropical: {
    pele: '#b57c50', roupa: '#f58a1f', calca: '#f5f2fb',
    atras: <Cachos cor="#241a16" pontos={[[33, 14, 14], [25, 30, 13], [25, 46, 11], [87, 14, 14], [95, 30, 13], [95, 46, 11], [60, 4, 17], [46, 7, 14], [75, 7, 14]]} />, frente: <><path d={CURTO} fill="#241a16" /><Cachos cor="#241a16" pontos={[[40, 22, 7], [54, 23, 6], [68, 23, 6], [80, 22, 7]]} /></>,
    peito: <><path d="M46 92q8-14 14 0 6-14 14 0M60 92v14" stroke="#2f8b45" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="49" cy="81" r="3.500" fill="#fff3bf" /><circle cx="72" cy="80" r="3.500" fill="#fff3bf" /></>,
  },
  metal: {
    pele: '#f1cfb4', roupa: '#1a1720', calca: '#1a1720',
    atras: <path d={LONGO} fill="#3a2418" />, frente: <path d={MEIO} fill="#553421" />, barba: <path d="M49 60q11-6 22 0l3 11-5-1-2-7q-7-4-14 0l-2 7-5 1z" fill="#553421" />,
    peito: <><path d="M62 76l-9 15h7l-3 14 13-18h-8l5-11z" fill="#e02634" /><path d="M45 78v26M75 78v26" stroke="#8d88a3" strokeWidth="2" strokeDasharray="2 4" /></>,
  },
  foguete: {
    pele: '#f9d5bd', roupa: '#f26d9f', calca: '#f5f2fb', frente: <path d={FRANJA} fill="#b5622c" />, oculos: <Estrelas cor="#7a4fc0" lente="#ffd24a" />,
    peito: <g fill="#fff3bf"><path d={ESTRELA} transform="translate(50 84) scale(.6)" /><path d={ESTRELA} transform="translate(70 90) scale(.6)" /><path d={ESTRELA} transform="translate(54 101) scale(.5)" /></g>,
  },
}

function Redondos({ cor, lente = '#fff' }: { cor: string; lente?: string }) {
  return <g fill={lente} fillOpacity={lente === '#fff' ? 0.2 : 0.55} stroke={cor} strokeWidth="3"><circle cx="46" cy="43" r="11" /><circle cx="74" cy="43" r="11" /><path d="M57 42q3-2 6 0M35 41l-6-2M85 41l6-2" fill="none" /></g>
}
function Escuros() {
  return <><path d="M31 34h26q3 0 3 3 0-3 3-3h26l-2 12q-3 9-12 9-10 0-12-12h-6q-2 12-12 12-9 0-12-9z" fill="#15120f" stroke="#4a443d" strokeWidth="1.500" /><path d="M38 38l8 0-6 9zM67 38h8l-6 9z" fill="#fff" opacity=".35" /></>
}
function Estrelas({ cor, lente }: { cor: string; lente: string }) {
  return <g fill={lente} stroke={cor} strokeWidth="1.800" strokeLinejoin="round"><path d="M57 42h6M33 40l-5-2M87 40l5-2" strokeWidth="3" /><path d={ESTRELA} transform="translate(46 44) scale(1.500)" /><path d={ESTRELA} transform="translate(74 44) scale(1.500)" /></g>
}

const CABECA: Partial<Record<Item, ReactNode>> = {
  bone: <><path d="M30 27Q31 0 60 0t30 27q-30-9-60 0z" fill="#5b3fd6" /><path d="M54 22q34-7 54 8-26 3-54-2z" fill="#412aa6" /><circle cx="60" cy="1" r="3.500" fill="#412aa6" /><path d="M60 3v18" stroke="#412aa6" strokeWidth="1.800" /></>,
  fones: <><path d="M27 42Q26 2 60 2t33 40" stroke="#3b3547" strokeWidth="6" fill="none" /><rect x="19" y="32" width="14" height="24" rx="7" fill="#e8681a" /><rect x="87" y="32" width="14" height="24" rx="7" fill="#e8681a" /></>,
  bandana: <><path d="M28 32Q28 8 60 6t32 26q-32-12-64 0z" fill="#c8372d" /><path d="M88 26l17 2-7 6 5 10-16-13z" fill="#95231b" /><g fill="#fff"><circle cx="44" cy="18" r="2.200" /><circle cx="60" cy="13" r="2.200" /><circle cx="76" cy="18" r="2.200" /><circle cx="52" cy="23" r="1.800" /><circle cx="68" cy="23" r="1.800" /></g></>,
  chifrinhos: <><path d="M30 22q32-22 60 0" stroke="#2a2530" strokeWidth="4" fill="none" /><path d="M34 18Q24 6 30-8q4 12 16 17zM86 18q10-12 4-26-4 12-16 17z" fill="#e02634" /></>,
  flor: <g transform="translate(84 18)"><g fill="#e8589a"><circle cy="-9" r="7" /><circle cx="8.500" cy="-3" r="7" /><circle cx="5" cy="7" r="7" /><circle cx="-5" cy="7" r="7" /><circle cx="-8.500" cy="-3" r="7" /></g><circle r="5.500" fill="#f6c915" /></g>,
  cowboy: <><path d="M10 14q8 10 22 8 28-6 56 0 14 2 22-8-2 18-24 18-26-5-52 0-22 0-24-18z" fill="#8f5527" /><path d="M36 22q0-30 12-32 12 6 24 0 12 2 12 32-24-5-48 0z" fill="#a9682f" /><path d="M36 14q24-6 48 0v8q-24-5-48 0z" fill="#5f3618" /></>,
  fedora: <><path d="M36 16q1-28 13-28 11 5 22 0 13 0 13 28z" fill="#2f2936" /><path d="M35 8h50v9H35z" fill="#7a4fc0" /><path d="M16 20q44-13 88 0-12 8-44 8T16 20z" fill="#2f2936" /></>,
  cartola: <><path d="M38-20h44l-3 37H41z" fill="#2a2530" /><path d="M40 5h40l-1 11H41z" fill="#c8372d" /><ellipse cx="60" cy="18" rx="37" ry="7" fill="#1c1822" /></>,
  coroa: <><path d="M36 20l-5-28 16 13L60-14l13 19 16-13-5 28q-24-7-48 0z" fill="#f6c915" stroke="#c99a00" strokeWidth="2" strokeLinejoin="round" /><circle cx="60" cy="8" r="4" fill="#c8372d" /><circle cx="45" cy="11" r="3" fill="#2f8fc8" /><circle cx="75" cy="11" r="3" fill="#2f8fc8" /></>,
  aureola: <><ellipse cx="60" cy="-9" rx="25" ry="7" fill="none" stroke="#e0a900" strokeWidth="7" /><ellipse cx="60" cy="-9" rx="25" ry="7" fill="none" stroke="#ffe066" strokeWidth="4" /></>,
}
const ROSTO: Partial<Record<Item, ReactNode>> = {
  escuros: <Escuros />,
  redondos: <Redondos cor="#e0a900" lente="#ff8ab8" />,
  estrelas: <Estrelas cor="#b5186b" lente="#ff7fc0" />,
  coracao: <><path d="M57 40q3-3 6 0M33 38l-4-2M87 38l4-2" stroke="#a81f52" strokeWidth="3.500" fill="none" /><g fill="#f0568c" stroke="#a81f52" strokeWidth="2.500" strokeLinejoin="round"><path d="M46 56Q31 46 32 37q2-8 9-7 4 1 5 5 1-4 5-5 7-1 9 7 1 9-14 19z" /><path d="M74 56Q59 46 60 37q2-8 9-7 4 1 5 5 1-4 5-5 7-1 9 7 1 9-14 19z" /></g><path d="M38 36l4-2M66 36l4-2" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>,
  viseira: <><path d="M29 34q31-8 62 0l-2 15q-29 8-58 0z" fill="#22d3ee" stroke="#0e7490" strokeWidth="2.500" /><path d="M36 38q12-3 22-3" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" /></>,
  tapaolho: <><path d="M31 29L90 38" stroke={TINTA} strokeWidth="3.500" /><path d="M62 35l25 3q0 18-13 18-12-1-12-21z" fill={TINTA} stroke="#5a514a" strokeWidth="1.500" /></>,
}
/** O que se toca, e onde ficam as duas mãos. */
const MAO: Partial<Record<Item, { desenho: ReactNode; maos: [number, number][] }>> = {
  microfone: { maos: [[84, 78], [28, 99]], desenho: <g transform="rotate(-32 84 78)"><path d="M81 70h6l-1 24h-4z" fill="#2a2530" /><circle cx="84" cy="65" r="7" fill="#b9b6c8" /><path d="M78 63h12M79 67h10M84 58v14" stroke="#7d798f" strokeWidth="1.200" /><path d="M78 71h12" stroke="#e0a900" strokeWidth="3" /></g> },
  eletrica: { maos: [[52, 98], [94, 78]], desenho: <><path d="M62 92l42-23" stroke="#5f3618" strokeWidth="6" /><path d="M100 68l10-9 5 8-12 6z" fill="#2a2530" /><path d="M38 90q-6-12 6-12 6 1 10 6 4-8 12-5 2 6-3 11 8 4 4 11-7 5-14 0-4 11-15 8-8-6 0-19z" fill="#e02634" stroke="#8c1620" strokeWidth="2" /><path d="M46 100l54-30" stroke="#fff" strokeWidth="1.200" /></> },
  baixo: { maos: [[50, 98], [100, 73]], desenho: <><path d="M60 93l50-29" stroke="#8f5527" strokeWidth="6" /><path d="M106 63l10-10 6 8-12 9z" fill="#2a2530" /><path d="M34 92q-8-10 4-15 8 2 14 6 2-10 12-9 4 7-2 15 8 3 5 11-8 7-16 2-3 11-14 9-9-6-3-19z" fill="#2f7fd0" stroke="#174d86" strokeWidth="2" /><path d="M44 102l66-38" stroke="#fff" strokeWidth="1.600" /></> },
  violao: { maos: [[50, 98], [94, 78]], desenho: <><path d="M62 92l42-23" stroke="#5f3618" strokeWidth="6" /><path d="M100 68l10-9 5 8-12 6z" fill="#5f3618" /><path d="M66 84q8 8 0 15-5 3-9 3 0 12-12 13-14-1-14-14 1-12 13-13 1-6 7-8 8-2 15 4z" fill="#d9903f" stroke="#8f5527" strokeWidth="2" /><circle cx="55" cy="95" r="5.500" fill="#4a2c14" /><path d="M42 103l58-33" stroke="#fff3d6" strokeWidth="1.200" /></> },
  baquetas: { maos: [[90, 84], [30, 84]], desenho: <g stroke="#d9a45f" strokeWidth="4" strokeLinecap="round"><path d="M88 92l14-34M32 92L18 58" /><path d="M102 58l.5-1M18 58l-.5-1" stroke="#8f5527" strokeWidth="7" /></g> },
  pandeiro: { maos: [[88, 84], [28, 99]], desenho: <><circle cx="96" cy="70" r="16" fill="#fff6e3" stroke="#c8372d" strokeWidth="5" /><g fill="#e0a900"><circle cx="96" cy="54" r="3" /><circle cx="112" cy="70" r="3" /><circle cx="107" cy="59" r="3" /><circle cx="85" cy="59" r="3" /><circle cx="107" cy="81" r="3" /></g></> },
  teclado: { maos: [[42, 96], [78, 96]], desenho: <><rect x="22" y="96" width="76" height="16" rx="3" fill="#2a2530" /><rect x="26" y="100" width="68" height="10" fill="#fff" /><path d="M34 100v10M42 100v10M50 100v10M58 100v10M66 100v10M74 100v10M82 100v10" stroke="#8d88a3" strokeWidth="1" /><path d="M34 100v5M42 100v5M58 100v5M66 100v5M74 100v5" stroke="#2a2530" strokeWidth="3.500" /></> },
  sanfona: { maos: [[33, 94], [87, 94]], desenho: <><path d="M46 82h28v24H46z" fill="#f5f2fb" /><path d="M50 82v24M55 82v24M60 82v24M65 82v24M70 82v24" stroke="#c8372d" strokeWidth="2.200" /><rect x="32" y="79" width="15" height="30" rx="3" fill="#c8372d" /><rect x="73" y="79" width="15" height="30" rx="3" fill="#c8372d" /><path d="M78 84h6M78 90h6M78 96h6M78 102h6" stroke="#fff" strokeWidth="3" /><g fill="#fff"><circle cx="39" cy="85" r="1.800" /><circle cx="39" cy="92" r="1.800" /><circle cx="39" cy="99" r="1.800" /></g></> },
  saxofone: { maos: [[72, 84], [74, 100]], desenho: <><path d="M64 66q12-2 11 10l-1 22q0 10 9 10t9-12" stroke="#b98200" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M64 66q12-2 11 10l-1 22q0 10 9 10t9-12" stroke="#f3c433" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M85 92l18-5-6 16z" fill="#f3c433" stroke="#b98200" strokeWidth="1.500" /><g fill="#fff3bf"><circle cx="75" cy="82" r="1.800" /><circle cx="74" cy="90" r="1.800" /></g></> },
}

interface Props { visual?: Visual; canta?: boolean; className?: string; /** `rosto` mostra só a cabeça, para ícones */ corte?: 'inteiro' | 'rosto'; titulo?: string }
export function Astro({ visual = VISUAL, canta, className = '', corte = 'inteiro', titulo }: Props) {
  const id = useId(), d = DESENHOS[visual.astro], item = visual.mao && corte === 'inteiro' ? MAO[visual.mao] : undefined
  const maos = item?.maos ?? [[92, 99], [28, 99]]
  // Enfeites que deixam o penteado à mostra
  const comTopo = !visual.cabeca || visual.cabeca === 'aureola' || visual.cabeca === 'flor' || visual.cabeca === 'fones' || visual.cabeca === 'chifrinhos'
  const braco = ([x, y]: [number, number] | number[]) => `M${x > 60 ? 77 : 43} 81Q${x > 60 ? Math.max(86, (77 + x) / 2) : Math.min(34, (43 + x) / 2)} ${(81 + y) / 2 + 4} ${x} ${y}`
  return (
    <svg className={`astro ${className}`} data-astro={visual.astro} viewBox={corte === 'rosto' ? '8 -22 104 104' : '0 -22 120 150'} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      {d.atras}
      <path d="M52 102v18M68 102v18" stroke={d.calca} strokeWidth="11" />
      <path d="M45 124q0-7 7-7h6v7zM75 124q0-7-7-7h-6v7z" fill={TINTA} />
      <path d="M53 66h14v12H53z" fill={d.pele} /><path d="M53 72q7 5 14 0v3q-7 4-14 0z" opacity=".18" />
      <clipPath id={id}><path d="M44 76q6-3 9-3 7 5 14 0 3 0 9 3 3 14 2 30H42q-1-16 2-30z" /></clipPath>
      <g clipPath={`url(#${id})`}><path d="M36 70h48v42H36z" fill={d.roupa} />{d.peito}</g>
      {!item && maos.map((m, i) => <path key={i} d={braco(m)} stroke={d.manga ?? d.roupa} strokeWidth="9" strokeLinecap="round" fill="none" />)}
      <circle cx="29" cy="45" r="5" fill={d.pele} /><circle cx="91" cy="45" r="5" fill={d.pele} />
      <path d="M30 38q0-28 30-28t30 28q0 36-30 36T30 38z" fill={d.pele} />
      {d.pintura}
      <g fill="#ff7a6b" opacity=".28"><ellipse cx="38" cy="54" rx="5" ry="3.200" /><ellipse cx="82" cy="54" rx="5" ry="3.200" /></g>
      <ellipse cx="46" cy="43" rx="4.600" ry="5.800" fill={TINTA} /><ellipse cx="74" cy="43" rx="4.600" ry="5.800" fill={TINTA} />
      {d.olhos && <g fill={d.olhos}><circle cx="46" cy="43.500" r="3.300" /><circle cx="74" cy="43.500" r="3.300" /></g>}
      {d.olhos && <g fill={TINTA}><circle cx="46" cy="43.500" r="1.600" /><circle cx="74" cy="43.500" r="1.600" /></g>}
      <circle cx="47.600" cy="40.800" r="1.700" fill="#fff" /><circle cx="75.600" cy="40.800" r="1.700" fill="#fff" />
      {d.cilios && <path d="M41 39l-4-3M42 36.500l-2.500-4M79 39l4-3M78 36.500l2.500-4" stroke={TINTA} strokeWidth="2" strokeLinecap="round" />}
      <path d="M58.500 51q1.500 1.500 3 0" stroke="#000" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" fill="none" />
      {d.barba}
      {canta ? <><path d="M52 58h16q-1 11-8 11t-8-11z" fill="#7c1f2d" /><path d="M54 58h12v3H54z" fill="#fff" /><path d="M56 66q4-3 8 0-4 3-8 0z" fill="#ff8a8a" /></> : <path d="M53 60q7 6 14 0" stroke="#7c1f2d" strokeWidth="2.600" strokeLinecap="round" fill="none" />}
      {d.frente}
      {!visual.rosto && d.oculos}
      {visual.rosto && ROSTO[visual.rosto]}
      {comTopo && d.topo}
      {visual.cabeca && CABECA[visual.cabeca]}
      {item?.desenho}
      {item && maos.map((m, i) => <path key={i} d={braco(m)} stroke={d.manga ?? d.roupa} strokeWidth="9" strokeLinecap="round" fill="none" />)}
      {maos.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.500" fill={visual.astro === 'rei' && i === 0 ? '#f7f4ff' : d.pele} stroke={visual.astro === 'rei' && i === 0 ? '#c9c4dc' : 'none'} strokeWidth="1.500" />)}
    </svg>
  )
}
