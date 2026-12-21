import { useEffect, useRef, type ReactNode } from 'react'

const TRACOS = {
  aprender: 'M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10M10 19.5V14h4v5.5',
  colecao: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Zm0 0v13',
  missoes: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Zm0-4.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-4.4v-.2',
  banda: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5c.4-3.500 2.900-5.500 6.500-5.500s6.100 2 6.500 5.500M16 5a3.300 3.300 0 0 1 0 6.300M18 14.500c2 .7 3.200 2.400 3.500 5',
  perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20c.5-3.800 3.400-6 7.500-6s7 2.200 7.500 6',
  cadeado: 'M6.500 11h11v8.500h-11zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  certo: 'm5 12.500 4.700 4.700L19 7.500',
  fechar: 'M6 6l12 12M18 6 6 18',
  baixo: 'm6 9.500 6 6 6-6',
  trofeu: 'M8 4.500h8V10a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.200 4.700 3.700 5M16 6h3.500c0 3-1.200 4.700-3.700 5M12 14v3.500M8.500 20h7',
  gelo: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500',
  nota: 'M9 17.500V5.500l10-2v12M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0Z',
  intervalo: 'M7.500 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM21.500 6a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM9 15.500l6-6.500',
  acorde: 'M15 6a3 2.300 0 1 1-6 0 3 2.300 0 0 1 6 0ZM15 12a3 2.300 0 1 1-6 0 3 2.300 0 0 1 6 0ZM15 18a3 2.300 0 1 1-6 0 3 2.300 0 0 1 6 0Z',
  escala: 'M3 19.500h4.500V15H12v-4.500h4.500V6H21',
  partitura: 'M3 5h18M3 9.700h18M3 14.400h18M3 19h18M14 14.400a2.500 2.300 0 1 1-5 0 2.500 2.300 0 0 1 5 0ZM14 14V6',
  ritmo: 'M8.500 4h7l3.500 16H5zM12 15l5.500-9.500M6.500 15h11',
  treino: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  revisar: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4',
} as const
const CHEIOS = {
  chama: 'M12.500 2c.5 3.500 5.800 6.200 5.800 12A6.300 6.300 0 0 1 12 21.500 6.300 6.300 0 0 1 5.700 15c0-2.800 1.500-4.800 2.900-6.200.2 1.600.8 2.600 1.700 3.100C10 8 10.500 4.500 12.500 2Z',
  palheta: 'M12 21.500C9.500 21.500 3.500 12.500 3.500 7.500 3.500 4 8 2.800 12 2.800S20.500 4 20.500 7.500C20.500 12.500 14.500 21.500 12 21.500Z',
  raio: 'M13.500 2 5 13.500h5.500L9.500 22 19 10h-6z',
} as const
export type NomeIcone = keyof typeof TRACOS | keyof typeof CHEIOS
export function Icone({ nome }: { nome: NomeIcone }) {
  return nome in CHEIOS
    ? <svg className={`icone ${nome}`} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d={CHEIOS[nome as keyof typeof CHEIOS]} /></svg>
    : <svg className="icone" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d={TRACOS[nome as keyof typeof TRACOS]} /></svg>
}

/** Painel que sobe da base da tela. */
export function Folha({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className="folha" aria-label={titulo} onCancel={(e) => { e.preventDefault(); aoFechar() }}
      onClick={(e) => { if (e.target === ref.current) aoFechar() }}>
      <div className="folha-corpo">
        <div className="folha-topo"><h2>{titulo}</h2><button className="so-icone" onClick={aoFechar} aria-label="Fechar"><Icone nome="fechar" /></button></div>
        {children}
      </div>
    </dialog>
  )
}

export function Barra({ valor, meta, rotulo }: { valor: number; meta: number; rotulo: string }) {
  return <progress value={valor} max={meta} aria-label={rotulo} />
}
const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 0 })
/** 12480 vira "12 mil", para caber no topo */
export const curto = (n: number) => (n < 10000 ? String(n) : compacto.format(n))
export const plural = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`
