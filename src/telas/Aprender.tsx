import { useEffect, useRef, useState } from 'react'
import { daTrilha, padrao, TRILHAS, type Assunto, type Grupo, type Unidade } from '../catalogo'
import { Figura } from '../figuras'
import { nosDaUnidade, type No } from '../licao'
import { Cubo } from '../Gelo'
import { Astro } from '../astros'
import { Folha, Icone, plural, type NomeIcone } from '../pecas'
import { noFeito, paraRevisar, pontosFracos, proximaRevisao, type Progresso } from '../progresso'
import { catalogo } from '../catalogo'
import type { Foco } from '../licao'
import { Treino } from './Treino'
import { instrumentoDe } from '../instrumentos'
import { estrelasDe, musicas } from '../bateria'
import { semanaDe } from '../amigos'
import { BarraNivel } from './Nivel'

export interface Aula { tipo: 'licao' | 'desafio' | 'revisao' | 'treino'; titulo: string; alvos: Assunto[]; reforco: Assunto[]; desafio?: string }
interface Props { p: Progresso; hoje: number; comeca: (a: Aula) => void; abrePerfil: () => void; abreBateria: () => void; abreTab: () => void; escolheFoco: (f: Foco) => void }

const ICONES: Record<Grupo, NomeIcone> = { nota: 'nota', intervalo: 'intervalo', acorde: 'acorde', escala: 'escala', sol: 'partitura', fa: 'partitura', ritmo: 'ritmo' }
const CURVA = [0, 62, 84, 40, -30, -78, -66, -14]

/** Entrada do minigame de bateria, com as estrelas já ganhas. */
export const CartaoBateria = ({ abre, p }: { abre: () => void; p?: Progresso }) => {
  const estrelas = p ? musicas.reduce((n, m) => n + estrelasDe(p.bateria[m] ?? 0), 0) : 0
  return <button className="revisar claro" onClick={abre}><Icone nome="ritmo" /><span><strong>Jogar bateria</strong>{p && estrelas ? `${estrelas} de ${musicas.length * 3} estrelas · ` : ''}Toque no ritmo e ganhe XP</span></button>
}

/** Leitor de tablatura e cifra, com as notas certas da semana. */
export const CartaoTab = ({ abre, p, hoje }: { abre: () => void; p?: Progresso; hoje?: number }) => {
  const notas = p && hoje !== undefined && p.tabs.semana === semanaDe(hoje) ? p.tabs.notas : 0
  return <button className="revisar claro" onClick={abre}><Icone nome="partitura" /><span><strong>Tablatura e partitura</strong>{notas ? `${plural(notas, 'nota certa', 'notas certas')} nesta semana · ` : ''}Toque com o YouTube, crie a sua e baixe em PDF</span></button>
}

export function Aprender({ p, hoje, comeca, abrePerfil, abreBateria, abreTab, escolheFoco }: Props) {
  const us = TRILHAS[p.trilha!].unidades.map((u: Unidade) => ({ ...u, nos: nosDaUnidade(u) }))
  const atual = us.flatMap((u) => u.nos).find((n) => !noFeito(p, n))?.chave
  const pendentes = paraRevisar(p, daTrilha(p.trilha!), hoje)
  const fracos = pontosFracos(p, catalogo).slice(0, 5)
  const [treino, setTreino] = useState(false)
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
      {fracos.length > 0 && (
        <button className="revisar claro" onClick={() => comeca({ tipo: 'treino', titulo: 'Pontos fracos', alvos: fracos, reforco: [] })}>
          <Icone nome="missoes" />
          <span><strong>Pontos fracos</strong>O que você mais erra: {fracos.slice(0, 3).map((e) => e.rotulo).join(', ')}{fracos.length > 3 ? '…' : ''}</span>
        </button>
      )}
      <button className="revisar claro" onClick={() => setTreino(true)}>
        <Icone nome="treino" />
        <span><strong>Treino livre</strong>Escolha o assunto e o foco</span>
      </button>
      {treino && <Treino p={p} aoFechar={() => setTreino(false)} comeca={comeca} escolheFoco={escolheFoco} />}
      <section className="tocar-junto" aria-label="Tocar">
        <h2>Tocar</h2>
        {/* O que combina com o instrumento vem primeiro */}
        {p.visual.mao === 'baquetas' || p.visual.mao === 'pandeiro' || instrumentoDe(p.visual.mao).vista !== 'braco'
          ? <><CartaoBateria abre={abreBateria} p={p} /><CartaoTab abre={abreTab} p={p} hoje={hoje} /></>
          : <><CartaoTab abre={abreTab} p={p} hoje={hoje} /><CartaoBateria abre={abreBateria} p={p} /></>}
      </section>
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
