import { Astro } from '../astros'
import { formaBanda, type Papel } from '../instrumentos'
import type { Visual } from '../visual'

export interface Membro { id: string; nome: string; eu: boolean; visual: Visual; ficticio?: boolean }

const Cenario = () => (
  <svg className="cenario" viewBox="0 0 360 380" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <path d="M-300 0h960v205h-960z" fill="#ffe9d2" />
    <path d={[46, 86, 126, 166].map((y) => `M-300 ${y}h960`).join('')} stroke="#fbdabb" strokeWidth="3" />
    <path d="M66 40h228v165H66z" fill="#cfeaf3" /><path d="M66 73h228M66 106h228M66 139h228M66 172h228" stroke="#aed7e5" strokeWidth="3" /><path d="M66 205V40h228v165" stroke="#fff" strokeWidth="8" fill="none" />
    <path d="M-300 0L0 12q45 26 90 4t90 4 90-2 90-4L660 0" stroke="#8a6f5c" strokeWidth="1.800" fill="none" />
    {[[22, 21], [60, 26], [100, 14], [140, 17], [180, 22], [222, 23], [262, 18], [302, 17], [340, 16]].map(([x, y]) => <g key={x}><circle cx={x} cy={y + 6} r="11" fill="#ffd24a" opacity=".28" /><circle cx={x} cy={y + 6} r="5" fill="#ffc933" /></g>)}
    <g transform="rotate(-4 30 87)"><rect x="10" y="60" width="40" height="54" rx="3" fill="#ff8a5c" /><path d="M24 98V74l16-4v22" stroke="#fff" strokeWidth="3.500" fill="none" /><circle cx="20" cy="98" r="4.500" fill="#fff" /><circle cx="36" cy="93" r="4.500" fill="#fff" /></g>
    <g transform="rotate(4 330 87)"><rect x="310" y="60" width="40" height="54" rx="3" fill="#b9a7ff" /><path d="M333 66l-13 22h9l-4 19 15-25h-9z" fill="#fff" /></g>
    <path d="M-300 205h960v175h-960z" fill="#f2c491" /><path d={[240, 275, 310, 345].map((y) => `M-300 ${y}h960`).join('')} stroke="#e6b27a" strokeWidth="2.500" /><path d="M-300 205h960" stroke="#fff" strokeWidth="7" />
    <ellipse cx="180" cy="308" rx="168" ry="60" fill="#8fd3c4" /><ellipse cx="180" cy="308" rx="150" ry="50" fill="#fff6e3" /><ellipse cx="180" cy="308" rx="132" ry="40" fill="#8fd3c4" />
    {[4, 310].map((x) => <g key={x}><rect x={x} y="156" width="46" height="54" rx="6" fill="#e0745a" /><rect x={x + 5} y="170" width="36" height="35" rx="4" fill="#fff1dc" /><circle cx={x + 23} cy="187" r="12" fill="#e9c9a3" /><circle cx={x + 23} cy="187" r="4.500" fill="#a8684a" /><path d={`M${x + 9} 163h28`} stroke="#fff1dc" strokeWidth="3" strokeDasharray="3 4" /></g>)}
  </svg>
)
const Bateria = () => (
  <svg className="bateria" viewBox="0 0 120 62" aria-hidden="true">
    <path d="M14 14v42M106 14v42" stroke="#4a4458" strokeWidth="2.500" /><ellipse cx="14" cy="13" rx="14" ry="3.500" fill="#f3c433" /><ellipse cx="106" cy="13" rx="14" ry="3.500" fill="#f3c433" />
    <rect x="18" y="28" width="24" height="18" rx="4" fill="#5b3fd6" /><rect x="78" y="28" width="24" height="18" rx="4" fill="#5b3fd6" /><path d="M18 30h24M78 30h24" stroke="#fff" strokeWidth="4" />
    <circle cx="60" cy="39" r="21" fill="#fff" stroke="#5b3fd6" strokeWidth="5" /><path d="M63 25l-11 16h8l-3 12 11-17h-8z" fill="#ff8a5c" />
  </svg>
)

/** A banda na garagem. Instrumento sem ninguém, nem inventado, mostra um fantasma. */
export function Garagem({ membros, abre, vaga }: { membros: Membro[]; abre: (m: Membro) => void; vaga: (p: Papel) => void }) {
  return (
    <div className="garagem">
      <Cenario />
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
    </div>
  )
}
