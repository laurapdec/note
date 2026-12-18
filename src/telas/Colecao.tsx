import { useState } from 'react'
import { Credito, Ficha, Tocar } from '../canto'
import { REGIOES, type Especie } from '../licao'
import { Barra, Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { midia, para } from '../som'

export function Colecao({ p, especies }: { p: Progresso; especies: Especie[] }) {
  const [aberta, setAberta] = useState<Especie | null>(null)
  const n = especies.filter((e) => p.aves[e.id]).length
  return (
    <div className="pagina">
      <h1>Coleção</h1>
      <p className="apoio">{REGIOES[p.regiao!]}: {n} de {especies.length} pássaros</p>
      <Barra valor={n} meta={especies.length} rotulo="Pássaros conhecidos" />
      <ul className="grade">
        {especies.map((e) => p.aves[e.id] ? (
          <li key={e.id}>
            <button onClick={() => setAberta(e)}>
              <img src={midia(e.foto.arquivo)} alt="" loading="lazy" /><span>{e.nome}</span>
              <span className="firmeza" role="img" aria-label={`Nível ${p.aves[e.id].caixa} de 5`}>{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= p.aves[e.id].caixa ? 'cheio' : ''} />)}</span>
            </button>
          </li>
        ) : <li key={e.id} className="oculta"><span className="quadro"><Icone nome="cadeado" /></span><span>{e.nome}</span></li>)}
      </ul>
      {aberta && (
        <Folha titulo={aberta.nome} aoFechar={() => { para(); setAberta(null) }}>
          <Ficha o={{ especie: aberta }} />
          <div className="cantos">{aberta.sons.map((s, i) => <Tocar key={s.id} arquivo={s.arquivo} texto={`Canto ${i + 1}`} />)}</div>
          {aberta.sons.map((s, i) => <Credito key={s.id} o={{ especie: aberta, som: s }} numero={i + 1} />)}
        </Folha>
      )}
    </div>
  )
}
