import type { CSSProperties } from 'react'
import { chegada } from '../amigos'
import { Astro } from '../astros'
import type { Visual } from '../visual'

export interface Corredor { id: string; nome: string; eu: boolean; xp: number; detalhe: string; visual: Visual }

/** Ranking da semana como corrida: cada um avança na sua raia conforme o XP. */
export function Corrida({ lista, abre }: { lista: Corredor[]; abre: (id: string) => void }) {
  const meta = chegada(Math.max(0, ...lista.map((c) => c.xp)))
  return (
    <div className="corrida">
      <p className="meta">Chegada: {meta} XP</p>
      <ol className="ranking">
        {lista.map((c, i) => {
          const raia = (
            <>
              <span className="placa"><b>{i + 1}º</b><span className="quem"><strong>{c.nome || 'Sem nome'}{c.eu && ' (você)'}</strong><small>{c.detalhe}</small></span><span className="valor">{c.xp} XP</span></span>
              <span className="pista">
                <span className="corredor" style={{ '--p': c.xp / meta } as CSSProperties}>
                  <Astro visual={c.visual} canta={i === 0} />
                </span>
              </span>
            </>
          )
          return <li key={c.id} className={c.eu ? 'eu' : ''}>{c.eu ? <div>{raia}</div> : <button onClick={() => abre(c.id)}>{raia}</button>}</li>
        })}
      </ol>
    </div>
  )
}
