import type { Visual } from './nivel'
import { Passaro } from './passaros'
import { MAX_GELOS } from './progresso'

/** O pássaro de quem joga dentro de um cubo de gelo; sem `visual`, um lugar vazio. */
export function Cubo({ visual }: { visual?: Visual }) {
  if (!visual) return <span className="cubo vago" aria-hidden="true" />
  return (
    <span className="cubo" aria-hidden="true">
      <Passaro visual={visual} />
      <svg viewBox="0 0 100 100">
        <rect x="3" y="3" width="94" height="94" rx="16" fill="#8fd0f0" fillOpacity=".2" stroke="#3f9cc9" strokeWidth="4" />
        <path d="M5 80q12-9 24-2t24 1 22-1 20 1v6q0 10-12 10H17Q5 95 5 85z" fill="#e9f8ff" fillOpacity=".7" />
        <path d="M14 34V22q0-8 8-8h14M14 46v5" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M72 12L50 46M86 16L68 44" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeOpacity=".4" />
      </svg>
    </span>
  )
}

/** Gelos guardados, com os lugares que ainda cabem. */
export function Estoque({ gelos, visual }: { gelos: number; visual: Visual }) {
  return (
    <div className="estoque" role="group" aria-label="Gelos guardados">
      <p><strong>{gelos ? `${gelos} de ${MAX_GELOS} gelos guardados` : 'Nenhum gelo guardado'}</strong>
        {gelos ? `Protege ${gelos === 1 ? '1 dia' : `${gelos} dias`} sem jogar.` : 'Compre na loja para proteger a sequência.'}</p>
      <div className="cubos">{Array.from({ length: MAX_GELOS }, (_, i) => <Cubo key={i} visual={i < gelos ? visual : undefined} />)}</div>
    </div>
  )
}
