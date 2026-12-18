import { useEffect, useRef, useState } from 'react'
import { Credito, Ficha, Ondas, Tocar } from './canto'
import { efeito } from './efeitos'
import { montaLicao, type Especie, type Exercicio, type Opcao, type Passo } from './licao'
import { AVES, dadosItem, tituloDe, type Ave, type Item } from './nivel'
import { Passaro } from './passaros'
import { Folha, Icone, plural } from './pecas'
import type { Ganhos, Progresso, Resultado } from './progresso'
import { midia, para, toca, useSom } from './som'
import type { Aula } from './telas/Aprender'
import { Semana } from './telas/Missoes'

const PERGUNTA = {
  'ouvir-nome': 'Quem está cantando?',
  'ouvir-foto': 'Qual destes está cantando?',
  'foto-canto': 'Qual é o canto deste pássaro?',
}
interface Props { aula: Aula; regiao: Especie[]; p: Progresso; hoje: number; veste: (x: Ave | Item) => void; aoConcluir: (r: Resultado) => Ganhos; aoSair: () => void }

export function TelaLicao({ aula, regiao, p, hoje, veste, aoConcluir, aoSair }: Props) {
  const [passos, setPassos] = useState<Passo[]>(() => montaLicao(aula.alvos, regiao, new Set(Object.keys(p.aves).map(Number)), aula.reforco))
  const [i, setI] = useState(0)
  const [acertos, setAcertos] = useState(0)
  const [erradas, setErradas] = useState<ReadonlySet<number>>(new Set())
  const [seguidas, setSeguidas] = useState({ agora: 0, melhor: 0 })
  const [total] = useState(() => passos.filter((x) => x.tipo !== 'conhecer').length)
  const [primeiros] = useState(passos.length)
  const [ganhos, setGanhos] = useState<Ganhos | null>(null)
  const [saindo, setSaindo] = useState(false)
  const som = useSom()

  // Deixa as fotos prontas para a resposta aparecer na hora
  useEffect(() => {
    const fotos = new Set(passos.flatMap((x) => ('opcoes' in x ? x.opcoes : [x.alvo]).map((o) => o.especie.foto.arquivo)))
    fotos.forEach((f) => { new Image().src = midia(f) })
  }, [passos])

  if (ganhos) return <Fim ganhos={ganhos} acertos={acertos} total={total} aula={aula} p={p} hoje={hoje} veste={veste} aoSair={aoSair} />

  const passo = passos[i]
  const avanca = () => {
    para()
    scrollTo(0, 0)
    if (i + 1 < passos.length) return setI(i + 1)
    if (p.efeitos) efeito('fim')
    setGanhos(aoConcluir({ ids: [...aula.alvos, ...aula.reforco].map((e) => e.id), erradas, acertos, total, seguidas: seguidas.melhor, desafio: aula.desafio }))
  }
  const responde = (certo: boolean) => {
    if (p.efeitos) efeito(certo ? 'certo' : 'errado')
    setSeguidas((s) => ({ agora: certo ? s.agora + 1 : 0, melhor: Math.max(s.melhor, certo ? s.agora + 1 : 0) }))
    if (certo) { if (i < primeiros) setAcertos((n) => n + 1) }
    else {
      setPassos((ps) => [...ps, passo]) // volta no fim da lição
      setErradas((s) => new Set(s).add(passo.alvo.especie.id))
    }
  }
  return (
    <main className="licao">
      <div className="licao-topo">
        <button className="so-icone" onClick={() => (i ? setSaindo(true) : aoSair())} aria-label="Sair da lição"><Icone nome="fechar" /></button>
        <progress value={i} max={passos.length} aria-label="Progresso da lição" />
      </div>
      {som.erro && <p className="aviso" role="alert">Não consegui tocar este canto. Confira a conexão e tente de novo.</p>}
      {passo.tipo === 'conhecer'
        ? <Conhecer key={i} o={passo.alvo} avanca={avanca} />
        : <Pergunta key={i} p={passo} repete={i >= primeiros} seguidas={seguidas.agora} responde={responde} avanca={avanca} />}
      {saindo && (
        <Folha titulo="Sair da lição?" aoFechar={() => setSaindo(false)}>
          <p>Se sair agora, você perde o XP desta lição.</p>
          <button className="principal" onClick={() => setSaindo(false)}>Continuar jogando</button>
          <button className="secundario perigo" onClick={aoSair}>Sair</button>
        </Folha>
      )}
    </main>
  )
}

function Titulo({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>
}

function Conhecer({ o, avanca }: { o: Opcao; avanca: () => void }) {
  useEffect(() => toca(o.som.arquivo), [o])
  return (
    <>
      <p className="etiqueta">Pássaro novo</p>
      <Titulo>Conheça este canto</Titulo>
      <Ficha o={o} />
      <Tocar arquivo={o.som.arquivo} texto="Ouvir de novo" />
      <Credito o={o} />
      <div className="rodape"><button className="principal" onClick={avanca}>Continuar</button></div>
    </>
  )
}

function Pergunta({ p, repete, seguidas, responde, avanca }: { p: Exercicio; repete: boolean; seguidas: number; responde: (certo: boolean) => void; avanca: () => void }) {
  const [escolha, setEscolha] = useState<Opcao | null>(null)
  const [respondida, setRespondida] = useState(false)
  const resposta = useRef<HTMLElement>(null)
  const { arquivo } = useSom()
  const certo = escolha?.especie.id === p.alvo.especie.id

  useEffect(() => { if (p.tipo !== 'foto-canto') toca(p.alvo.som.arquivo) }, [p])
  useEffect(() => { if (respondida) { scrollTo(0, 0); resposta.current?.focus({ preventScroll: true }) } }, [respondida])

  if (respondida && escolha) {
    return (
      <section ref={resposta} tabIndex={-1} className={`resposta ${certo ? 'certa' : 'errada'}`} aria-label="Resposta">
        <Ficha o={p.alvo} />
        {certo ? <Tocar arquivo={p.alvo.som.arquivo} texto="Ouvir de novo" /> : (
          <div className="comparar">
            <p>Compare os dois cantos:</p>
            <Tocar arquivo={p.alvo.som.arquivo} texto={p.alvo.especie.nome} />
            <div className="outro">
              <img src={midia(escolha.especie.foto.arquivo)} alt={`Foto de ${escolha.especie.nome}`} />
              <Tocar arquivo={escolha.som.arquivo} texto={`${escolha.especie.nome} (sua escolha)`} />
            </div>
          </div>
        )}
        <Credito o={p.alvo} />
        <div className="rodape veredito">
          <div className="veredito-texto">
            <span className="selo"><Icone nome={certo ? 'certo' : 'fechar'} /></span>
            <div>
              <h1>{certo ? (seguidas >= 3 ? `${seguidas} seguidas!` : 'Isso mesmo!') : `Era ${p.alvo.especie.nome}`}</h1>
              <p>{certo ? (repete ? 'Agora foi.' : '+2 XP') : 'Esta pergunta volta no fim da lição.'}</p>
            </div>
          </div>
          <button className="principal" onClick={avanca}>Continuar</button>
        </div>
      </section>
    )
  }

  const verifica = () => { para(); setRespondida(true); responde(certo) }
  return (
    <>
      {repete && <p className="etiqueta">Mais uma chance</p>}
      <Titulo>{PERGUNTA[p.tipo]}</Titulo>
      {p.tipo === 'foto-canto' ? <Ficha o={p.alvo} /> : <Tocar grande arquivo={p.alvo.som.arquivo} texto="Ouvir o canto" />}
      <div className={`opcoes ${p.tipo}`} role="group" aria-label="Opções">
        {p.opcoes.map((o, n) => (
          <button key={o.especie.id} className={arquivo === o.som.arquivo && p.tipo === 'foto-canto' ? 'tocando' : ''} aria-pressed={escolha === o}
            onClick={() => { setEscolha(o); if (p.tipo === 'foto-canto') toca(o.som.arquivo) }}>
            {p.tipo === 'ouvir-nome' && o.especie.nome}
            {p.tipo === 'ouvir-foto' && <img src={midia(o.especie.foto.arquivo)} alt={`Pássaro ${n + 1}`} />}
            {p.tipo === 'foto-canto' && <><Ondas />Canto {n + 1}</>}
          </button>
        ))}
      </div>
      <div className="rodape"><button className="principal" disabled={!escolha} onClick={verifica}>Verificar</button></div>
    </>
  )
}

/** Subiu de nível ou liberou pássaros e acessórios. */
function TelaNovidades({ ganhos: { novidades: n }, p, veste, avanca, botao }: { ganhos: Ganhos; p: Progresso; veste: (x: Ave | Item) => void; avanca: () => void; botao: string }) {
  const ganhou = [...n.aves.map((x) => ({ x, nome: AVES[x].nome as string, usa: p.visual.ave === x, v: { ave: x, cabeca: '', rosto: '', pescoco: '' } as const })),
    ...n.itens.map((x) => ({ x, nome: dadosItem(x).nome, usa: p.visual[dadosItem(x).lugar] === x, v: { ave: p.visual.ave, cabeca: '', rosto: '', pescoco: '', [dadosItem(x).lugar]: x } as Progresso['visual'] }))]
  return (
    <main className="licao fim">
      <div className="palco grande"><Passaro visual={p.visual} humor="canta" /></div>
      <Titulo>{n.nivel ? `Nível ${n.nivel}!` : ganhou.length > 1 ? 'Novidades para você!' : n.aves.length ? 'Novo pássaro!' : 'Novo acessório!'}</Titulo>
      {n.nivel && tituloDe(n.nivel) !== tituloDe(n.nivel - 1) && <p>Você agora é {tituloDe(n.nivel).toLowerCase()}.</p>}
      {ganhou.length > 0 && (
        <ul className="ganhou">
          {ganhou.map(({ x, nome, usa, v }) => (
            <li key={x}><Passaro visual={v} corte={Object.hasOwn(AVES, x) ? 'rosto' : 'inteiro'} /><strong>{nome}</strong>
              <button className="secundario" disabled={usa} onClick={() => veste(x)}>{usa ? 'Em uso' : 'Usar'}</button></li>
          ))}
        </ul>
      )}
      <div className="rodape"><button className="principal" onClick={avanca}>{botao}</button></div>
    </main>
  )
}

function Fim({ ganhos, acertos, total, aula, p, hoje, veste, aoSair }: { ganhos: Ganhos; veste: (x: Ave | Item) => void; acertos: number; total: number; aula: Aula; p: Progresso; hoje: number; aoSair: () => void }) {
  const { nivel, aves, itens } = ganhos.novidades
  const telas = ['resultado', ...(nivel || aves.length || itens.length ? ['novidades'] : []), ...(ganhos.primeiraDoDia ? ['sequencia'] : [])]
  const [i, setI] = useState(0)
  const tela = telas[i], ultima = i === telas.length - 1
  const avanca = () => { if (ultima) aoSair(); else { setI(i + 1); scrollTo(0, 0) } }
  const botao = ultima ? 'Voltar à trilha' : 'Continuar'
  if (tela === 'novidades') return <TelaNovidades key="novidades" ganhos={ganhos} p={p} veste={veste} avanca={avanca} botao={botao} />
  if (tela === 'sequencia') {
    return (
      <main className="licao fim fim-sequencia" key="sequencia">
        <Icone nome="chama" />
        <strong className="numerao">{p.sequencia}</strong>
        <Titulo>{p.sequencia === 1 ? 'dia seguido!' : 'dias seguidos!'}</Titulo>
        <Semana p={p} hoje={hoje} />
        <p>{p.sequencia === 1 ? 'Sua sequência começou. Volte amanhã para ela crescer.' : 'Volte amanhã para ela continuar.'}</p>
        <div className="rodape"><button className="principal" onClick={avanca}>{botao}</button></div>
      </main>
    )
  }
  return (
    <main className="licao fim" key="resultado">
      <Passaro visual={p.visual} humor="canta" />
      <Titulo>{acertos === total ? 'Perfeito!' : aula.tipo === 'desafio' ? 'Desafio vencido!' : aula.tipo === 'revisao' ? 'Revisão concluída!' : 'Lição concluída!'}</Titulo>
      <ul className="numeros">
        <li><Icone nome="raio" /><strong>+{ganhos.xp}</strong>XP</li>
        <li><Icone nome="missoes" /><strong>{acertos}/{total}</strong>de primeira</li>
        <li><Icone nome="semente" /><strong>+{ganhos.sementes}</strong>sementes</li>
      </ul>
      {ganhos.missoes.length > 0 && (
        <div className="missoes-novas"><h2>{plural(ganhos.missoes.length, 'missão cumprida', 'missões cumpridas')}</h2>
          {ganhos.missoes.map((m) => <p key={m}><Icone nome="certo" />{m}</p>)}</div>
      )}
      <ul className="previa">
        {aula.alvos.map((e) => <li key={e.id}><img src={midia(e.foto.arquivo)} alt="" /><span>{e.nome}</span></li>)}
      </ul>
      <div className="rodape"><button className="principal" onClick={avanca}>{botao}</button></div>
    </main>
  )
}
