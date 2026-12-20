import { useEffect, useRef, useState } from 'react'
import { daTrilha, padrao, TRILHAS, type Assunto, type Grupo, type Unidade } from '../catalogo'
import { Figura } from '../figuras'
import { nosDaUnidade, type No } from '../licao'
import { Cubo } from '../Gelo'
import { Astro } from '../astros'
import { Folha, Icone, plural, type NomeIcone } from '../pecas'
import { noFeito, paraRevisar, proximaRevisao, type Progresso } from '../progresso'
import { BarraNivel } from './Nivel'

export interface Aula { tipo: 'licao' | 'desafio' | 'revisao'; titulo: string; alvos: Assunto[]; reforco: Assunto[]; desafio?: string }
interface Props { p: Progresso; hoje: number; comeca: (a: Aula) => void; abrePerfil: () => void; abreBateria: () => void }

const ICONES: Record<Grupo, NomeIcone> = { nota: 'nota', intervalo: 'intervalo', acorde: 'acorde', escala: 'escala', sol: 'partitura', fa: 'partitura', ritmo: 'ritmo' }
const CURVA = [0, 62, 84, 40, -30, -78, -66, -14]

/** Entrada do minigame. Aqui só para quem toca percussão; na banda, para todos. */
export const CartaoBateria = ({ abre }: { abre: () => void }) => (
  <button className="revisar" onClick={abre}><Icone nome="ritmo" /><span><strong>Jogar bateria</strong>Toque no ritmo e ganhe estrelas</span></button>
)

export function Aprender({ p, hoje, comeca, abrePerfil, abreBateria }: Props) {
  const us = TRILHAS[p.trilha!].unidades.map((u: Unidade) => ({ ...u, nos: nosDaUnidade(u) }))
  const atual = us.flatMap((u) => u.nos).find((n) => !noFeito(p, n))?.chave
  const pendentes = paraRevisar(p, daTrilha(p.trilha!), hoje)
  const [aberto, setAberto] = useState<{ no: No; unidade: number; numero: number } | null>(null)
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (atual && atual !== us[0]?.nos[0].chave) ref.current?.scrollIntoView({ block: 'center' }) }, [p.trilha])

  const gelou = p.congelados.includes(hoje - 1) && p.ultimoDia === hoje - 1
  let passo = 0
  const titulo = (no: No, n: number) => (no.tipo === 'desafio' ? 'Desafio da unidade' : `Lição ${n}`)

  return (
    <div className="aprender">
      <button className="cartao-nivel" onClick={abrePerfil} aria-label="Ver meu perfil">
        <Astro visual={p.visual} corte="rosto" />
        <BarraNivel xp={p.xp} />
      </button>
      {gelou && <p className="faixa-gelo"><Cubo visual={p.visual} />O gelo protegeu sua sequência ontem. Jogue hoje para continuar!</p>}
      {pendentes.length > 0 && (
        <button className="revisar" onClick={() => comeca({ tipo: 'revisao', titulo: 'Revisão', alvos: proximaRevisao(pendentes), reforco: [] })}>
          <Icone nome="revisar" />
          <span><strong>Revisar</strong>{plural(pendentes.length, 'item para treinar de novo', 'itens para treinar de novo')}</span>
        </button>
      )}
      {(p.visual.mao === 'baquetas' || p.visual.mao === 'pandeiro') && <CartaoBateria abre={abreBateria} />}
      {us.map((u, i) => (
        <section key={u.nos[0].chave} aria-label={`Unidade ${i + 1}`}>
          <header className="unidade">
            <h2>{i + 1}. {u.titulo}</h2>
            <p>{u.assuntos.map((e) => e.rotulo).join(', ')}</p>
          </header>
          <ol className="caminho">
            {u.nos.map((no, j) => {
              const feito = noFeito(p, no), ehAtual = no.chave === atual, livre = feito || ehAtual
              const x = CURVA[passo++ % CURVA.length]
              const estado = feito ? 'feita' : ehAtual ? 'atual' : 'bloqueada'
              return (
                <li key={no.chave} className={ehAtual ? 'com-balao' : undefined} style={{ '--x': `${x}px` } as React.CSSProperties}>
                  {ehAtual && <span className="balao" aria-hidden="true">Começar</span>}
                  <button ref={ehAtual ? ref : undefined} className={`no ${estado}`} disabled={!livre}
                    aria-label={`Unidade ${i + 1}, ${titulo(no, j + 1)}, ${estado}`} onClick={() => setAberto({ no, unidade: i + 1, numero: j + 1 })}>
                    {no.tipo === 'desafio' ? <Icone nome={livre ? 'trofeu' : 'cadeado'} />
                      : livre ? <Icone nome={ICONES[no.alvos[0].grupo]} /> : <Icone nome="cadeado" />}
                    {feito && <span className="selo"><Icone nome="certo" /></span>}
                  </button>
                  {ehAtual && <Astro visual={p.visual} canta className={x > 0 ? 'esquerda' : 'direita'} />}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {!atual && <div className="vazio"><Astro visual={p.visual} canta /><p>Você terminou esta trilha! Escolha outra lá em cima.</p></div>}

      {aberto && (
        <Folha titulo={titulo(aberto.no, aberto.numero)} aoFechar={() => setAberto(null)}>
          <ul className="previa">
            {aberto.no.alvos.map((e) => <li key={e.id}><span className="quadro"><Figura o={padrao(e)} /></span><span>{e.nome}</span></li>)}
          </ul>
          <button className="principal" onClick={() => {
            const { no, numero } = aberto
            setAberto(null)
            comeca({ tipo: no.tipo, titulo: titulo(no, numero), alvos: no.alvos, reforco: no.reforco, desafio: no.tipo === 'desafio' ? no.chave : undefined })
          }}>{noFeito(p, aberto.no) ? 'Jogar de novo' : 'Começar'}</button>
        </Folha>
      )}
    </div>
  )
}
