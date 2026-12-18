import { useState } from 'react'
import { limpaNome } from '../amigos'
import { Astro } from '../astros'
import { Folha, Icone } from '../pecas'
import type { Ficticio } from '../progresso'
import { nomeDe, sorteiaVisual, troca } from '../visual'
import { GuardaRoupa } from './GuardaRoupa'

/** Monta alguém da banda fictícia: aqui tudo está liberado. */
export function EditaFicticio({ inicial, salva, tira, fecha }: { inicial: Ficticio; salva: (f: Ficticio) => void; tira?: () => void; fecha: () => void }) {
  const [f, setF] = useState(inicial)
  return (
    <Folha titulo="Personagem fictício" aoFechar={fecha}>
      <div className="palco">
        <Astro visual={f.visual} canta titulo={nomeDe(f.visual.astro)} />
        <button className="secundario" onClick={() => setF({ ...f, visual: sorteiaVisual() })}><Icone nome="revisar" />Sortear tudo</button>
      </div>
      <div className="campo">
        <label htmlFor="ficticio">Nome</label>
        <input id="ficticio" value={f.nome} maxLength={20} placeholder={nomeDe(f.visual.astro)} autoComplete="off" onChange={(e) => setF({ ...f, nome: e.target.value })} />
      </div>
      <GuardaRoupa visual={f.visual} escolhe={(x) => setF({ ...f, visual: troca(f.visual, x) })} />
      <div className="salvar">
        <button className="principal" onClick={() => salva({ ...f, nome: limpaNome(f.nome) })}>Salvar na banda</button>
        {tira && <button className="secundario perigo" onClick={tira}>Tirar da banda</button>}
      </div>
    </Folha>
  )
}
