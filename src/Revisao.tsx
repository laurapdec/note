import { useState } from 'react'
import rejeitados from '../scripts/rejeitados.json'
import type { Especie } from './licao'
import { midia, para, toca, useSom } from './som'

/** Tela de curadoria (#revisar): ouvir os clipes e marcar os ruins. */
export function Revisao({ catalogo }: { catalogo: Especie[] }) {
  const [ruins, setRuins] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('whistle-ruins') ?? '[]') } catch { return [] }
  })
  const { arquivo } = useSom()
  const alterna = (id: number) => {
    const n = ruins.includes(id) ? ruins.filter((x) => x !== id) : [...ruins, id]
    setRuins(n)
    localStorage.setItem('whistle-ruins', JSON.stringify(n))
  }
  return (
    <main className="revisao">
      <h1>Revisar áudios</h1>
      <p>Marque os clipes com voz, ruído ou outro pássaro por cima. Depois cole a lista em <code>scripts/rejeitados.json</code> e
        rode <code>npm run catalogo</code>: cada clipe ruim é trocado por outra gravação, se houver.</p>
      <textarea readOnly aria-label="Conteúdo de rejeitados.json" value={JSON.stringify([...new Set([...(rejeitados as number[]), ...ruins])])} />
      <ul>
        {catalogo.map((e) => (
          <li key={e.id}>
            <img src={midia(e.foto.arquivo)} alt="" loading="lazy" />
            <div>
              <strong>{e.nome}</strong> <em>{e.cientifico}</em>
              {e.sons.map((s) => (
                <p key={s.id}>
                  <button onClick={() => (arquivo === s.arquivo ? para() : toca(s.arquivo))}>{arquivo === s.arquivo ? 'Parar' : 'Ouvir'}</button>
                  <label><input type="checkbox" checked={ruins.includes(s.id)} onChange={() => alterna(s.id)} /> Ruim</label>
                  <a href={s.fonte} target="_blank" rel="noreferrer">origem</a>
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
