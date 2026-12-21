import { useState } from 'react'
import { catalogo, daTrilha, type Assunto, type Grupo } from '../catalogo'
import { escolheTreino, TAMANHOS, type Foco } from '../licao'
import { Folha } from '../pecas'
import type { Progresso } from '../progresso'
import type { Aula } from './Aprender'

export const GRUPOS: [Grupo, string][] = [['nota', 'Notas'], ['intervalo', 'Intervalos'], ['acorde', 'Acordes'], ['escala', 'Escalas'], ['sol', 'Clave de sol'], ['fa', 'Clave de fá'], ['ritmo', 'Ritmo']]
const doGrupo = (g: Grupo) => catalogo.filter((a) => a.grupo === g)

const FOCOS: [Foco, string, string][] = [
  ['teoria', 'Teoria', 'Mais perguntas sobre nomes e pauta.'],
  ['tudo', 'Os dois', 'Mistura nomes, pauta e o seu instrumento.'],
  ['instrumento', 'Instrumento', 'Mais perguntas sobre onde a nota fica no seu instrumento.'],
]

/** Escolha do foco das lições. Muda as perguntas de notas e de partitura. */
export function EscolheFoco({ foco, escolhe }: { foco: Foco; escolhe: (f: Foco) => void }) {
  return (
    <div className="foco">
      <h3>Foco das perguntas</h3>
      <div className="alternar tres" role="group" aria-label="Foco das perguntas">
        {FOCOS.map(([f, nome]) => <button key={f} type="button" aria-pressed={foco === f} onClick={() => escolhe(f)}>{nome}</button>)}
      </div>
      <p className="apoio">{FOCOS.find(([f]) => f === foco)![2]} Vale para notas e partitura; intervalos, acordes, escalas e ritmo não mudam.</p>
    </div>
  )
}

interface Props { p: Progresso; aoFechar: () => void; comeca: (a: Aula) => void; escolheFoco: (f: Foco) => void }

/** Treino fora da trilha: a pessoa escolhe o assunto e o tamanho. */
export function Treino({ p, aoFechar, comeca, escolheFoco }: Props) {
  const [ids, setIds] = useState<ReadonlySet<number>>(() => {
    const sabidos = catalogo.filter((a) => p.sabidos[a.id])
    return new Set((sabidos.length ? sabidos : daTrilha(p.trilha ?? 'completa').slice(0, 3)).map((a) => a.id))
  })
  const [tamanho, setTamanho] = useState(TAMANHOS[1])
  const troca = (lista: Assunto[], liga: boolean) => setIds((s) => {
    const n = new Set(s)
    for (const a of lista) if (liga) n.add(a.id); else n.delete(a.id)
    return n
  })
  const escolhidos = catalogo.filter((a) => ids.has(a.id))
  const peso = (a: Assunto) => 2 * (p.erros[a.id] ?? 0) + (p.sabidos[a.id] ? 0 : -1)

  return (
    <Folha titulo="Treino livre" aoFechar={aoFechar}>
      <p className="apoio">Escolha o que treinar. O que você mais erra vem primeiro.</p>
      <div className="trilhas" role="group" aria-label="Assuntos">
        {GRUPOS.map(([g, nome]) => {
          const todos = doGrupo(g), marcados = todos.filter((a) => ids.has(a.id)).length
          const cheio = marcados === todos.length
          return (
            <button key={g} type="button" aria-pressed={cheio ? true : marcados ? 'mixed' : false} onClick={() => troca(todos, !cheio)}>
              {nome}<small>{marcados ? `${marcados} de ${todos.length}` : 'Nenhum'}</small>
            </button>
          )
        })}
      </div>
      <details className="um-por-um">
        <summary>Escolher um por um</summary>
        {GRUPOS.map(([g, nome]) => (
          <fieldset key={g}>
            <legend>{nome}</legend>
            {doGrupo(g).map((a) => (
              <label key={a.id}><input type="checkbox" checked={ids.has(a.id)} onChange={(e) => troca([a], e.target.checked)} />{a.passo === undefined ? a.rotulo : a.nome}</label>
            ))}
          </fieldset>
        ))}
      </details>
      <h3>Tamanho</h3>
      <div className="alternar tres" role="group" aria-label="Tamanho">
        {TAMANHOS.map((n, i) => <button key={n} type="button" aria-pressed={tamanho === n} onClick={() => setTamanho(n)}>{['Curto', 'Médio', 'Longo'][i]}<small>{2 * Math.min(n, escolhidos.length || n)} perguntas</small></button>)}
      </div>
      <EscolheFoco foco={p.foco} escolhe={escolheFoco} />
      <button className="principal" disabled={!escolhidos.length} onClick={() => {
        aoFechar()
        comeca({ tipo: 'treino', titulo: 'Treino livre', alvos: escolheTreino(escolhidos, tamanho, peso), reforco: [] })
      }}>{escolhidos.length ? 'Começar treino' : 'Escolha pelo menos um assunto'}</button>
    </Folha>
  )
}
