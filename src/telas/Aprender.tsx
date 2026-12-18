import { useEffect, useRef, useState } from 'react'
import { nosDaUnidade, unidades, type Especie, type No } from '../licao'
import { AVES, ganhaNaLicao, listaAves, VISUAL } from '../nivel'
import { Cubo } from '../Gelo'
import { Passaro } from '../passaros'
import { Bento, Folha, Icone, plural } from '../pecas'
import { noFeito, paraRevisar, proximaRevisao, type Progresso } from '../progresso'
import { midia } from '../som'
import { BarraNivel } from './Viveiro'

export interface Aula { tipo: 'licao' | 'desafio' | 'revisao'; titulo: string; alvos: Especie[]; reforco: Especie[]; desafio?: string }
interface Props { p: Progresso; hoje: number; especies: Especie[]; comeca: (a: Aula) => void; abrePerfil: () => void }

const CURVA = [0, 62, 84, 40, -30, -78, -66, -14]

export function Aprender({ p, hoje, especies, comeca, abrePerfil }: Props) {
  const us = unidades(especies).map((u) => ({ especies: u, nos: nosDaUnidade(u) }))
  const atual = us.flatMap((u) => u.nos).find((n) => !noFeito(p, n))?.chave
  const pendentes = paraRevisar(p, especies, hoje)
  const [aberto, setAberto] = useState<{ no: No; unidade: number; numero: number } | null>(null)
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (atual && atual !== us[0]?.nos[0].chave) ref.current?.scrollIntoView({ block: 'center' }) }, [p.regiao])

  const gelou = p.congelados.includes(hoje - 1) && p.ultimoDia === hoje - 1
  let passo = 0
  const titulo = (no: No, n: number) => (no.tipo === 'desafio' ? 'Desafio da unidade' : `Lição ${n}`)

  return (
    <div className="aprender">
      <button className="cartao-nivel" onClick={abrePerfil} aria-label="Ver meu pássaro e acessórios">
        <Passaro visual={p.visual} corte="rosto" />
        <BarraNivel xp={p.xp} />
      </button>
      {gelou && <p className="faixa-gelo"><Cubo visual={p.visual} />O gelo protegeu sua sequência ontem. Jogue hoje para continuar!</p>}
      {pendentes.length > 0 && (
        <button className="revisar" onClick={() => comeca({ tipo: 'revisao', titulo: 'Revisão', alvos: proximaRevisao(pendentes), reforco: [] })}>
          <Icone nome="revisar" />
          <span><strong>Revisar</strong>{plural(pendentes.length, 'pássaro para ouvir de novo', 'pássaros para ouvir de novo')}</span>
        </button>
      )}
      {us.map((u, i) => (
        <section key={u.nos[0].chave} aria-label={`Unidade ${i + 1}`}>
          <header className="unidade">
            <h2>Unidade {i + 1}</h2>
            <p>{u.especies.map((e) => e.nome).join(', ')}</p>
            <div className="desenhos">{listaAves.filter((a) => ganhaNaLicao(a) && u.especies.some((e) => e.id === AVES[a].especie)).map((a) => <Passaro key={a} visual={{ ...VISUAL, ave: a }} corte="rosto" />)}</div>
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
                      : livre ? <img src={midia(no.alvos[0].foto.arquivo)} alt="" /> : <Icone nome="cadeado" />}
                    {feito && <span className="selo"><Icone nome="certo" /></span>}
                  </button>
                  {ehAtual && <Passaro visual={p.visual} humor="canta" className={x > 0 ? 'esquerda' : 'direita'} />}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {!atual && <div className="vazio"><Bento humor="canta" /><p>Você terminou a trilha desta região! Escolha outra lá em cima.</p></div>}

      {aberto && (
        <Folha titulo={titulo(aberto.no, aberto.numero)} aoFechar={() => setAberto(null)}>
          <ul className="previa">
            {aberto.no.alvos.map((e) => <li key={e.id}><img src={midia(e.foto.arquivo)} alt="" /><span>{e.nome}</span></li>)}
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
