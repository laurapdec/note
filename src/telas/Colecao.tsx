import { useState } from 'react'
import { daTrilha, modosDe, padrao, TRILHAS, type Assunto } from '../catalogo'
import { Figura } from '../figuras'
import { Ficha, Tocar } from '../ouvir'
import { Barra, Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { para } from '../som'

export function Colecao({ p }: { p: Progresso }) {
  const [aberto, setAberto] = useState<Assunto | null>(null)
  const assuntos = daTrilha(p.trilha!)
  const n = assuntos.filter((e) => p.sabidos[e.id]).length
  return (
    <div className="pagina">
      <h1>Coleção</h1>
      <p className="apoio">Trilha {TRILHAS[p.trilha!].nome}: {n} de {assuntos.length} sons e notas</p>
      <Barra valor={n} meta={assuntos.length} rotulo="O que você já aprendeu" />
      {TRILHAS[p.trilha!].unidades.map((u) => (
        <section key={u.titulo}>
          <h2>{u.titulo}</h2>
          <ul className="grade">
            {u.assuntos.map((e) => p.sabidos[e.id] ? (
              <li key={e.id}>
                <button onClick={() => setAberto(e)}>
                  <span className="quadro"><Figura o={padrao(e)} /></span><span>{e.nome}</span>
                  <span className="firmeza" role="img" aria-label={`Firmeza ${p.sabidos[e.id].caixa} de 5`}>{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= p.sabidos[e.id].caixa ? 'cheio' : ''} />)}</span>
                </button>
              </li>
            ) : <li key={e.id} className="oculta"><span className="quadro"><Icone nome="cadeado" /></span><span>{e.nome}</span></li>)}
          </ul>
        </section>
      ))}
      {aberto && (
        <Folha titulo={aberto.rotulo} aoFechar={() => { para(); setAberto(null) }}>
          <Ficha o={padrao(aberto)} />
          <div className="cantos">{modosDe(aberto).map(([modo, texto]) => <Tocar key={modo} o={{ ...padrao(aberto), modo }} texto={texto} />)}</div>
        </Folha>
      )}
    </div>
  )
}
