import { useId, type ReactNode } from 'react'
import { VISUAL, type Ave, type Item, type Visual } from './nivel'

type Humor = 'feliz' | 'canta'
interface Desenho {
  corpo: string; barriga: string; asa: string; cabeca: string
  /** Manchas da cabeça, cortadas no contorno dela */
  rosto?: ReactNode
  /** Topete, atrás da cabeça; some quando há chapéu */
  topete?: ReactNode
  peito?: ReactNode
  bico: 'curto' | 'longo' | 'gancho'
  corBico: string
  olho?: string
  pe?: string
}
const PRETO = '#231d18'
const DESENHOS: Record<Ave, Desenho> = {
  bento: {
    corpo: '#7a5d45', barriga: '#f6c915', asa: '#59432f', cabeca: '#fff', bico: 'curto', corBico: '#8a7768',
    rosto: <><rect x="28" y="8" width="64" height="17" fill={PRETO} /><path d="M28 34q32-7 64 0v18q-32 9-64 0z" fill={PRETO} /><path d="M50 12q10-5 20 0l-3 6q-7 3-14 0z" fill="#f6c915" /></>,
  },
  canario: {
    corpo: '#d9b516', barriga: '#ffdf3d', asa: '#a38f2a', cabeca: '#ffd91f', bico: 'curto', corBico: '#b08d6a',
    rosto: <ellipse cx="60" cy="14" rx="27" ry="15" fill="#f2792b" />,
  },
  joao: {
    corpo: '#b5713d', barriga: '#e3b98d', asa: '#8f5227', cabeca: '#b96f3a', bico: 'curto', corBico: '#6b5140',
    rosto: <><ellipse cx="60" cy="70" rx="23" ry="15" fill="#fff3e2" /><path d="M32 33q12-8 22 0M66 33q10-8 22 0" stroke="#f0cfa8" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  },
  sabia: {
    corpo: '#7d756b', barriga: '#e8782b', asa: '#5f5850', cabeca: '#857c71', bico: 'curto', corBico: '#d9b62f',
    rosto: <><ellipse cx="60" cy="70" rx="20" ry="13" fill="#efe6d8" /><path d="M53 60v12M60 62v12M67 60v12" stroke="#857c71" strokeWidth="2.500" /></>,
  },
  quero: {
    corpo: '#97928b', barriga: '#fff', asa: '#6d7a5c', cabeca: '#a9a49c', bico: 'curto', corBico: '#e0604d', olho: '#c62f2a', pe: '#c9564a',
    peito: <path d="M30 70q30 18 60 0l4 12q-34 22-68 0z" fill={PRETO} />,
    rosto: <><path d="M48 8h24l-4 24q-8 6-16 0z" fill={PRETO} /><ellipse cx="60" cy="70" rx="13" ry="18" fill={PRETO} /></>,
    topete: <path d="M62 16q16-8 24-24-4 22-14 30zM56 16q10-12 12-26 2 18-4 28z" fill={PRETO} />,
  },
  tucano: {
    corpo: '#2b2622', barriga: '#3a332d', asa: '#14110e', cabeca: '#2b2622', bico: 'longo', corBico: '#f58a1f',
    peito: <ellipse cx="60" cy="70" rx="25" ry="20" fill="#fff" />,
    rosto: <><ellipse cx="60" cy="66" rx="27" ry="24" fill="#fff" /><circle cx="46" cy="42" r="12" fill="#f58a1f" /><circle cx="74" cy="42" r="12" fill="#f58a1f" /><circle cx="46" cy="42" r="8.500" fill="#2f6fc0" /><circle cx="74" cy="42" r="8.500" fill="#2f6fc0" /></>,
  },
  arara: {
    corpo: '#1f7fc4', barriga: '#f9b912', asa: '#145c94', cabeca: '#2a8fd6', bico: 'gancho', corBico: '#2b2622',
    rosto: <><path d="M28 6h64v18q-32-8-64 0z" fill="#5aa84a" /><ellipse cx="44" cy="46" rx="16" ry="15" fill="#fff" /><ellipse cx="76" cy="46" rx="16" ry="15" fill="#fff" /><path d="M33 54h14M36 58h12M73 54h14M72 58h12" stroke={PRETO} strokeWidth="1.600" /><path d="M36 66q24 12 48 0v12H36z" fill={PRETO} /></>,
  },
  periquito: {
    corpo: '#4fae3d', barriga: '#8fd45a', asa: '#2f7f35', cabeca: '#5fbf47', bico: 'gancho', corBico: '#e3b48c',
    rosto: <ellipse cx="60" cy="13" rx="22" ry="11" fill="#86d35c" />,
  },
  gralha: {
    corpo: '#2c66c4', barriga: '#4a86de', asa: '#1c468f', cabeca: '#1d1b22', bico: 'curto', corBico: '#5a5560',
    topete: <path d="M46 16q-2-16 6-24 0 10 5 14 2-12 10-17-1 12 2 17 5-8 10-9-2 14-7 21z" fill="#1d1b22" />,
  },
  tangara: {
    corpo: '#2f7fd1', barriga: '#5aa5ee', asa: PRETO, cabeca: PRETO, bico: 'curto', corBico: '#a08a78',
    rosto: <ellipse cx="60" cy="13" rx="25" ry="14" fill="#e2402b" />,
  },
  soldadinho: {
    corpo: '#2b2622', barriga: '#453d36', asa: '#14110e', cabeca: '#2b2622', bico: 'curto', corBico: '#8a7768',
    rosto: <path d="M28 4h64v18q-18 2-24 12-8 8-16 0-6-10-24-12z" fill="#dd2c24" />,
    topete: <path d="M36 24q4-26 24-34 20 8 24 34z" fill="#dd2c24" />,
  },
  cabure: {
    corpo: '#8c623f', barriga: '#f5e8d3', asa: '#6b472b', cabeca: '#966b46', bico: 'gancho', corBico: '#d8c04a', olho: '#f6c915',
    peito: <path d="M44 84v9M52 90v10M60 84v9M68 90v10M76 84v9M60 99v8" stroke="#8c623f" strokeWidth="4" strokeLinecap="round" />,
    rosto: <><path d="M58 40Q44 22 30 32M62 40q14-18 28-8" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="50" cy="18" r="1.800" fill="#fff" /><circle cx="60" cy="15" r="1.800" fill="#fff" /><circle cx="70" cy="18" r="1.800" fill="#fff" /><ellipse cx="60" cy="70" rx="18" ry="9" fill="#fff" /></>,
  },
  papagaio: {
    corpo: '#3f9b3a', barriga: '#74c552', asa: '#2a7030', cabeca: '#4fae3d', bico: 'gancho', corBico: '#4a4640',
    peito: <path d="M27 72q3-9 10-10-2 12-9 20zM93 72q-3-9-10-10 2 12 9 20z" fill="#e0402e" />,
    rosto: <><ellipse cx="60" cy="42" rx="27" ry="20" fill="#ffd83a" /><ellipse cx="60" cy="19" rx="17" ry="11" fill="#4aa8dc" /></>,
  },
  surucua: {
    corpo: '#2f4a8c', barriga: '#e0402e', asa: '#56666b', cabeca: '#26407f', bico: 'curto', corBico: '#dfe2d0',
    peito: <><path d="M33 72h54v8q-27 16-54 0z" fill="#2f4a8c" /><path d="M32 80q28 17 56 0" stroke="#fff" strokeWidth="4" fill="none" /></>,
    rosto: <><circle cx="46" cy="42" r="10.500" fill="#f6b21a" /><circle cx="74" cy="42" r="10.500" fill="#f6b21a" /><path d="M36 64q24 16 48 0v12H36z" fill={PRETO} /></>,
  },
  araponga: {
    corpo: '#dfe3e0', barriga: '#fff', asa: '#c3cac6', cabeca: '#fbfbf8', bico: 'curto', corBico: '#3a3a38',
    rosto: <><path d="M28 50q16-4 22 4h20q6-8 22-4v28H28z" fill="#4fa896" /><path d="M40 62l4 5M50 67l3 5M67 72l3-5M76 67l4-5" stroke="#2f7a6b" strokeWidth="2.500" strokeLinecap="round" /></>,
  },
  urutau: {
    corpo: '#8a7a68', barriga: '#b3a38e', asa: '#6b5d4d', cabeca: '#94846f', bico: 'curto', corBico: '#4f4236', olho: '#f6c915',
    peito: <path d="M42 84l3 8M52 80l2 12M62 86l-1 10M72 80l-2 11M80 86l-3 8M50 100l2 8M66 102l-1 7" stroke="#5a4c3e" strokeWidth="3" strokeLinecap="round" />,
    rosto: <><path d="M46 13l2 12M55 10l1 13M65 10l-1 13M74 13l-2 12M36 56l7 8M84 56l-7 8M52 66l2 7M68 66l-2 7" stroke="#5a4c3e" strokeWidth="3" strokeLinecap="round" /><path d="M36 33q10-6 19 1M65 34q9-7 19-1" stroke="#c9baa4" strokeWidth="4" fill="none" strokeLinecap="round" /></>,
  },
  picapau: {
    corpo: '#a5522a', barriga: '#efcc9c', asa: '#84401f', cabeca: '#dba468', bico: 'curto', corBico: '#e9e2cf',
    peito: <><path d="M31 68h58v10q-29 22-58 0z" fill={PRETO} /><path d="M40 97q20 9 40 0M44 106q16 7 32 0" stroke={PRETO} strokeWidth="3" fill="none" /></>,
    rosto: <path d="M30 52q12-2 17 12l-10 10zM90 52q-12-2-17 12l10 10z" fill="#d2321f" />,
    topete: <path d="M34 26q-4-18 6-30 1 8 7 9 1-12 13-19-1 10 5 13 7-5 14-4-4 6 0 12 6 8 5 20z" fill="#c98b4c" />,
  },
  udu: {
    corpo: '#3f8f5a', barriga: '#c98a45', asa: '#2b8478', cabeca: '#3f9f6a', bico: 'curto', corBico: '#4a433c', olho: '#e2503a',
    peito: <path d="M60 78q7 8 0 17-7-9 0-17z" fill={PRETO} />,
    rosto: <><path d="M26 8h68v22q-34-9-68 0z" fill="#35b0ea" /><ellipse cx="60" cy="14" rx="15" ry="8" fill={PRETO} /><path d="M28 34q32-6 64 0l-6 16q-26 6-52 0z" fill={PRETO} /><path d="M32 52q28 8 56 0" stroke="#35b0ea" strokeWidth="3" fill="none" /></>,
  },
  araracanga: {
    corpo: '#c9221b', barriga: '#ea4331', asa: '#2468b8', cabeca: '#dd2d22', bico: 'gancho', corBico: '#f0e2c8',
    peito: <path d="M26 72q3-8 9-9 0 11-7 20zM94 72q-3-8-9-9 0 11 7 20z" fill="#f6c21c" />,
    rosto: <><ellipse cx="44" cy="46" rx="16" ry="15" fill="#fff" /><ellipse cx="76" cy="46" rx="16" ry="15" fill="#fff" /><path d="M50 66q10 10 20 0v10H50z" fill={PRETO} /></>,
  },
  coruja: {
    corpo: '#7a4f33', barriga: '#cda377', asa: '#5d3a25', cabeca: '#6e4630', bico: 'gancho', corBico: '#e0d29a', olho: '#f09a1a',
    peito: <path d="M48 90q4 3 8 0M64 90q4 3 8 0M56 99q4 3 8 0M42 99q3 3 7 0M71 99q4 3 7 0" stroke="#8a5c3b" strokeWidth="2.500" fill="none" strokeLinecap="round" />,
    rosto: <><circle cx="45" cy="45" r="16" fill="#a8744c" /><circle cx="75" cy="45" r="16" fill="#a8744c" /><path d="M59 42Q48 24 28 18M61 42q11-18 31-24" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" /></>,
    topete: <path d="M32 30Q20 16 13-4q8 2 13 7-1-5-1-9 12 8 20 21zM88 30q12-14 19-34-8 2-13 7 1-5 1-9-12 8-20 21z" fill="#fff" stroke="#6e4630" strokeWidth="2" strokeLinejoin="round" />,
  },
}
/** Topete que passa do enquadramento de perto */
export const topeteAlto = (a: Ave) => ['quero', 'picapau', 'coruja'].includes(a)

function Bico({ d, humor }: { d: Desenho; humor: Humor }) {
  const aberto = humor === 'canta'
  if (d.bico === 'longo') {
    return <><path d="M50 48q10-9 20 0 5 22-5 39-5 6-9-1-9-18-6-38z" fill={d.corBico} /><path d="M54 76q6 4 13 1-1 6-3 10-4 5-8-1z" fill={PRETO} /><path d="M60 50q3 14 0 30" stroke="#c9620c" strokeWidth="2" fill="none" /></>
  }
  if (d.bico === 'gancho') {
    return <><path d="M50 48q10-8 20 0 2 9-6 13-1 6-4 7-3-1-4-7-8-4-6-13z" fill={d.corBico} />{aberto && <path d="M54 66q6 7 12 0l-2 6q-4 3-8 0z" fill={d.corBico} />}</>
  }
  return aberto
    ? <><path d="M51 49l9-6 9 6-9 2z" fill={d.corBico} /><path d="M52 52l8 12 8-12-8 2z" fill={d.corBico} /></>
    : <path d="M51 49l9-5 9 5-9 11z" fill={d.corBico} />
}

const PESCOCO: Partial<Record<Item, ReactNode>> = {
  gravata: <><path d="M34 67q26 17 52 0l1 6q-27 18-54 0z" fill="#fff" /><path d="M53 74h14l-4 10h-6z" fill="#1d3f86" /><path d="M57 84h6l7 22-10 9-10-9z" fill="#2c57b0" /><path d="M55 92l9 4M53 100l14 6" stroke="#f6c915" strokeWidth="3" /></>,
  apito: <><path d="M36 66q4 18 22 26M84 66q-4 18-20 26" stroke="#c8372d" strokeWidth="3" fill="none" /><path d="M56 90h26v9H67a11 11 0 1 1-11-9z" fill="#f6c915" stroke="#b98c00" strokeWidth="2" strokeLinejoin="round" /><circle cx="56" cy="101" r="4" fill="#7a5b00" /><path d="M68 90v5" stroke="#7a5b00" strokeWidth="3" /></>,
  perolas: <g fill="#fffaf0" stroke="#b9ab98" strokeWidth="1.200"><circle cx="33" cy="66.0" r="4.2" /><circle cx="39.75" cy="75.6" r="4.2" /><circle cx="46.5" cy="82.5" r="4.2" /><circle cx="53.25" cy="86.6" r="4.2" /><circle cx="60" cy="88.0" r="4.2" /><circle cx="66.75" cy="86.6" r="4.2" /><circle cx="73.5" cy="82.5" r="4.2" /><circle cx="80.25" cy="75.6" r="4.2" /><circle cx="87" cy="66.0" r="4.2" /></g>,
  laco: <><path d="M60 80L41 70v21zM60 80l19-10v21z" fill="#c8372d" /><circle cx="60" cy="80" r="5.500" fill="#95231b" /></>,
  cachecol: <><path d="M72 80l12 4-3 27-13-3z" fill="#1c6a9c" /><path d="M31 64q29 22 58 0l3 11q-32 24-64 0z" fill="#2f8fc8" /><path d="M42 72l-2 11M54 77l-1 11M67 77l1 11M79 72l2 11M70 95l12 2" stroke="#fff" strokeWidth="3" /></>,
  binoculo: <><path d="M36 66q4 18 14 24M84 66q-4 18-14 24" stroke="#4a3a2c" strokeWidth="3" fill="none" /><rect x="43" y="85" width="15" height="21" rx="4" fill="#3b4a3d" /><rect x="62" y="85" width="15" height="21" rx="4" fill="#3b4a3d" /><path d="M56 91h8v7h-8z" fill="#222c24" /><ellipse cx="50.500" cy="105" rx="6.500" ry="4" fill="#9fd0e6" /><ellipse cx="69.500" cy="105" rx="6.500" ry="4" fill="#9fd0e6" /></>,
  lenco: <><path d="M32 65q28 20 56 0l2 8-30 32-30-32z" fill="#e8681a" /><path d="M60 98q-9-7-3-16 1 5 4 5-1-6 3-9 8 12-4 20z" fill="#ffd24a" /></>,
  medalha: <><path d="M38 66l17 28h10l17-28-9 5-13 16-13-16z" fill="#23804a" /><circle cx="60" cy="97" r="11" fill="#f6c915" stroke="#c99a00" strokeWidth="2.500" /><path d="M60 90l2.200 4.500 5 .7-3.600 3.500.9 5-4.500-2.400-4.500 2.400.9-5-3.600-3.500 5-.7z" fill="#c99a00" /></>,
}
const ROSTO: Partial<Record<Item, ReactNode>> = {
  tapaolho: <><path d="M31 29L90 38" stroke={PRETO} strokeWidth="3.500" /><path d="M62 35l25 3q0 18-13 18-12-1-12-21z" fill={PRETO} stroke="#5a514a" strokeWidth="1.500" /></>,
  coracao: <><path d="M57 40q3-3 6 0M33 38l-4-2M87 38l4-2" stroke="#a81f52" strokeWidth="3.500" fill="none" /><g fill="#f0568c" stroke="#a81f52" strokeWidth="2.500" strokeLinejoin="round"><path d="M46 56Q31 46 32 37q2-8 9-7 4 1 5 5 1-4 5-5 7-1 9 7 1 9-14 19z" /><path d="M74 56Q59 46 60 37q2-8 9-7 4 1 5 5 1-4 5-5 7-1 9 7 1 9-14 19z" /></g><path d="M38 36l4-2M66 36l4-2" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>,
  monoculo: <><circle cx="74" cy="42" r="12" fill="#fff" fillOpacity=".25" stroke="#d9a800" strokeWidth="3.500" /><path d="M84 49q11 14 3 34" stroke="#d9a800" strokeWidth="2" fill="none" strokeDasharray="3 1.500" /></>,
  oculos: <g fill="none" stroke="#8c2f1f" strokeWidth="3.500"><circle cx="46" cy="42" r="11.500" fill="#fff" fillOpacity=".18" /><circle cx="74" cy="42" r="11.500" fill="#fff" fillOpacity=".18" /><path d="M57.500 41q2.500-2 5 0M34.500 40l-5-3M85.500 40l5-3" /></g>,
  escuros: <><path d="M31 34h26q3 0 3 3 0-3 3-3h26l-2 12q-3 9-12 9-10 0-12-12h-6q-2 12-12 12-9 0-12-9z" fill="#15120f" stroke="#4a443d" strokeWidth="1.500" /><path d="M38 38l8 0-6 9zM67 38h8l-6 9z" fill="#fff" opacity=".35" /></>,
}
const CABECA: Partial<Record<Item, ReactNode>> = {
  festa: <><path d="M60-18L84 20q-24 9-48 0z" fill="#7a4fc0" /><path d="M52-5l20 6M45 6l33 8" stroke="#f6c915" strokeWidth="4" /><circle cx="60" cy="-15" r="6" fill="#e8589a" /></>,
  gorro: <><path d="M32 18q4-34 36-35 27 2 33 29l-10 3q-5-9-13-11l8 16z" fill="#d2281f" /><rect x="27" y="13" width="66" height="13" rx="6.500" fill="#fff" stroke="#dcd6cc" strokeWidth="1" /><circle cx="97" cy="17" r="7.500" fill="#fff" stroke="#dcd6cc" strokeWidth="1" /></>,
  pirata: <><path d="M14 22q10-12 18-24 12-18 28-18t28 18q8 12 18 24-46-14-92 0z" fill="#221d24" stroke="#f6c915" strokeWidth="2.500" strokeLinejoin="round" /><path d="M47-4l26 14M73-4L47 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="60" cy="0" r="7.500" fill="#fff" /><rect x="56" y="4" width="8" height="6" rx="2" fill="#fff" /><circle cx="57" cy="0" r="2" fill="#221d24" /><circle cx="63" cy="0" r="2" fill="#221d24" /></>,
  cangaceiro: <g transform="translate(0 6)"><path d="M14 18q6-38 46-38t46 38q-46-20-92 0z" fill="#8f5527" /><path d="M33 22q0-10 27-10t27 10q-27 8-54 0z" fill="#6f3f1a" /><path d="M20 10Q30-13 60-13t40 23" stroke="#f0cf8c" strokeWidth="2" strokeDasharray="4 3" fill="none" /><g fill="#f6c915"><path d="M60-10l2.600 5.200 5.800.8-4.200 4 1 5.700-5.200-2.700-5.200 2.700 1-5.700-4.200-4 5.800-.8z" /><circle cx="38" cy="0" r="4" /><circle cx="82" cy="0" r="4" /></g></g>,
  aureola: <><ellipse cx="60" cy="-9" rx="25" ry="7" fill="none" stroke="#e0a900" strokeWidth="7" /><ellipse cx="60" cy="-9" rx="25" ry="7" fill="none" stroke="#ffe066" strokeWidth="4" /></>,
  bone: <><path d="M30 27Q31 0 60 0t30 27q-30-9-60 0z" fill="#23804a" /><path d="M54 22q34-7 54 8-26 3-54-2z" fill="#17603a" /><circle cx="60" cy="1" r="3.500" fill="#17603a" /><path d="M60 3v18" stroke="#17603a" strokeWidth="1.800" /></>,
  palha: <><ellipse cx="60" cy="20" rx="50" ry="9" fill="#d9ab55" /><path d="M34 19q2-28 26-28t26 28q-26 8-52 0z" fill="#ecc573" /><path d="M34 13q26 8 52 0v7q-26 8-52 0z" fill="#b8392a" /></>,
  coroa: <><path d="M36 20l-5-28 16 13L60-14l13 19 16-13-5 28q-24-7-48 0z" fill="#f6c915" stroke="#c99a00" strokeWidth="2" strokeLinejoin="round" /><circle cx="60" cy="8" r="4" fill="#c8372d" /><circle cx="45" cy="11" r="3" fill="#2f8fc8" /><circle cx="75" cy="11" r="3" fill="#2f8fc8" /></>,
  cartola: <><path d="M38-20h44l-3 37H41z" fill="#2a2530" /><path d="M40 5h40l-1 11H41z" fill="#c8372d" /><ellipse cx="60" cy="18" rx="37" ry="7" fill="#1c1822" /></>,
  flor: <g transform="translate(84 18)"><g fill="#e8589a"><circle cy="-9" r="7" /><circle cx="8.500" cy="-3" r="7" /><circle cx="5" cy="7" r="7" /><circle cx="-5" cy="7" r="7" /><circle cx="-8.500" cy="-3" r="7" /></g><circle r="5.500" fill="#f6c915" /></g>,
  fones: <><path d="M27 42Q26 2 60 2t33 40" stroke="#3b3547" strokeWidth="6" fill="none" /><rect x="19" y="32" width="14" height="24" rx="7" fill="#e8681a" /><rect x="87" y="32" width="14" height="24" rx="7" fill="#e8681a" /></>,
  explorador: <><ellipse cx="60" cy="21" rx="43" ry="9" fill="#a98c5b" /><path d="M33 20q0-30 27-30t27 30q-27 8-54 0z" fill="#cdb07a" /><path d="M33 13q27 8 54 0v6q-27 9-54 0z" fill="#6b5433" /><path d="M60-10v22" stroke="#a98c5b" strokeWidth="2" /></>,
}

interface Props { visual?: Visual; humor?: Humor; className?: string; /** `rosto` mostra só a cabeça, para ícones */ corte?: 'inteiro' | 'rosto'; titulo?: string }
export function Passaro({ visual = VISUAL, humor = 'feliz', className = '', corte = 'inteiro', titulo }: Props) {
  const id = useId(), d = DESENHOS[visual.ave]
  return (
    <svg className={`passaro ${className}`} data-ave={visual.ave} viewBox={corte === 'rosto' ? '12 -18 96 96' : '0 -22 120 150'} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <clipPath id={id}><circle cx="60" cy="42" r="31" /></clipPath>
      <path d="M84 92l24 20-9 5-25-14z" fill={d.asa} />
      <path d="M50 113v9m-6 0h10M70 113v9m-4 0h10" stroke={d.pe ?? PRETO} strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="80" rx="37" ry="36" fill={d.corpo} />
      <ellipse cx="60" cy="86" rx="28" ry="30" fill={d.barriga} />
      {d.peito}
      <path d="M25 72c-7 14-4 28 8 35 5-10 6-23 2-34zM95 72c7 14 4 28-8 35-5-10-6-23-2-34z" fill={d.asa} />
      {!visual.cabeca && d.topete}
      <circle cx="60" cy="42" r="31" fill={d.cabeca} />
      <g clipPath={`url(#${id})`}>{d.rosto}</g>
      <circle cx="60" cy="42" r="30.200" fill="none" stroke={PRETO} strokeWidth="2" strokeOpacity={visual.ave === 'bento' ? 1 : 0.35} />
      {visual.pescoco && PESCOCO[visual.pescoco]}
      <circle cx="46" cy="42" r="6.500" fill={d.olho ?? '#fff'} /><circle cx="74" cy="42" r="6.500" fill={d.olho ?? '#fff'} />
      <circle cx="47.500" cy="42" r="3.600" fill={PRETO} /><circle cx="72.500" cy="42" r="3.600" fill={PRETO} />
      <circle cx="48.800" cy="40.600" r="1.200" fill="#fff" /><circle cx="73.800" cy="40.600" r="1.200" fill="#fff" />
      <Bico d={d} humor={humor} />
      {visual.rosto && ROSTO[visual.rosto]}
      {visual.cabeca && CABECA[visual.cabeca]}
      {humor === 'canta' && corte === 'inteiro' && <g transform="translate(6 4)"><path d="M98 30V14l11-3v15" stroke="#23804a" strokeWidth="3.500" fill="none" strokeLinejoin="round" /><circle cx="95" cy="31" r="4" fill="#23804a" /><circle cx="106" cy="27" r="4" fill="#23804a" /></g>}
    </svg>
  )
}
