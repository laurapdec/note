import { useState } from 'react'
import { ranking, rankingBateria, rankingTabs, type Cartao } from '../amigos'
import { estrelasDe, MUSICAS, musicas, type MusicaId } from '../bateria'
import { plural } from '../pecas'
import { meuCartao, type Progresso } from '../progresso'
import { leCodigoVisual, VISUAL } from '../visual'
import { Corrida } from './Corrida'

export type QualRanking = 'semana' | 'bateria' | 'tabs'
const NOMES: Record<QualRanking, string> = { semana: 'Semana', bateria: 'Bateria', tabs: 'Tablatura' }
const visualDe = (c: Cartao) => leCodigoVisual(c.visual ?? '') ?? VISUAL

interface Props { p: Progresso; hoje: number; amigos: Cartao[]; abre: (id: string) => void; /** O servidor ainda não manda os placares dos minigames */ semPlacar?: boolean }

/** Os três rankings da banda: XP da semana, recorde em cada música da bateria e notas certas na tablatura. */
export function Rankings({ p, hoje, amigos, abre, semPlacar }: Props) {
  const [qual, setQual] = useState<QualRanking>('semana')
  const [musica, setMusica] = useState<MusicaId>(() => musicas.find((m) => p.bateria[m]) ?? 'rock')
  const eu = meuCartao(p, hoje), todos = [eu, ...amigos]
  const base = (c: Cartao) => ({ id: c.id, nome: c.nome, eu: c.id === p.id, visual: visualDe(c) })
  return (
    <section className="rankings">
      <h2>Ranking da banda</h2>
      <div className="alternar tres" role="group" aria-label="Qual ranking">
        {(Object.keys(NOMES) as QualRanking[]).map((k) => <button key={k} type="button" aria-pressed={qual === k} onClick={() => setQual(k)}>{NOMES[k]}</button>)}
      </div>
      {qual === 'semana' && <>
        <p className="apoio">XP de lições, bateria e tablatura. Começa de novo toda segunda.</p>
        <Corrida abre={abre} lista={ranking(eu, amigos, hoje).map((c) => {
          const idade = hoje - c.dia
          return { ...base(c), xp: c.xpSemana, detalhe: c.id === p.id || idade <= 0 ? plural(c.sequencia, 'dia seguido', 'dias seguidos') : `placar de ${plural(idade, 'dia', 'dias')} atrás` }
        })} />
      </>}
      {qual === 'bateria' && <>
        <div className="tab-secoes" role="group" aria-label="Música">
          {musicas.map((m) => <button key={m} type="button" aria-pressed={musica === m} onClick={() => setMusica(m)}>{MUSICAS[m].nome}</button>)}
        </div>
        {rankingBateria(todos, musica).length
          ? <Corrida abre={abre} unidade="%" fim={100} lista={rankingBateria(todos, musica).map((c) => ({ ...base(c), xp: c.bateria![musica]!, detalhe: plural(estrelasDe(c.bateria![musica]!), 'estrela', 'estrelas') }))} />
          : <p className="vazio-curto">Ninguém tocou {MUSICAS[musica].nome} ainda. Seja a primeira pessoa!</p>}
        <p className="apoio">Vale o recorde de cada um.</p>
      </>}
      {qual === 'tabs' && <>
        <p className="apoio">Notas e acordes certos tocando junto, com o microfone ligado. Começa de novo toda segunda.</p>
        <Corrida abre={abre} unidade="notas" lista={rankingTabs(todos, hoje).map((c) => ({ ...base(c), xp: c.tabs ?? 0, detalhe: c.id === p.id ? `${p.tabs.total} no total` : 'nesta semana' }))} />
      </>}
      {semPlacar && qual !== 'semana' && <p className="aviso">Os placares da sua banda aparecem aqui quando o servidor for atualizado. O seu já está guardado.</p>}
    </section>
  )
}

/** Posição em uma lista curta, para a tela de fim de jogo. */
export function Podio({ lista, eu, unidade }: { lista: { id: string; nome: string; valor: number }[]; eu: string; unidade: string }) {
  if (lista.length < 2) return null
  const i = lista.findIndex((c) => c.id === eu)
  return (
    <div className="podio">
      <p><strong>{i + 1}º na banda</strong>{i > 0 ? ` · faltam ${lista[i - 1].valor - lista[i].valor + 1} ${unidade} para passar ${lista[i - 1].nome}` : ''}</p>
      <ol>{lista.slice(0, 5).map((c, k) => <li key={c.id} className={c.id === eu ? 'eu' : ''}><b>{k + 1}º</b><span>{c.nome || 'Sem nome'}</span><span>{c.valor}{unidade === '%' ? '%' : ` ${unidade}`}</span></li>)}</ol>
    </div>
  )
}
