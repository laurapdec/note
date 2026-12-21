import { useContext, useEffect, useRef, useState } from 'react'
import { modosDe, padrao, somDe, type Opcao } from './catalogo'
import { efeito } from './efeitos'
import { Figura, MeuInstrumento } from './figuras'
import { instrumentoDe } from './instrumentos'
import { montaLicao, type Exercicio, type Passo, type Tipo } from './licao'
import { tituloDe } from './nivel'
import { lugarNaPauta, type Clave } from './musica'
import { Ficha, Ondas, Tocar } from './ouvir'
import { Astro } from './astros'
import { Folha, Icone, plural } from './pecas'
import type { Ganhos, Progresso, Resultado } from './progresso'
import { para, toca, useSom } from './som'
import type { Aula } from './telas/Aprender'
import { Semana } from './telas/Missoes'
import { ehAstro, emUso, nomeDe, vitrine, type Peca } from './visual'

const O_QUE = { nota: 'Que nota veio depois do dó?', intervalo: 'Que intervalo é este?', acorde: 'Que acorde é este?', escala: 'Que escala é esta?' }
function pergunta({ tipo, alvo: { assunto: a } }: Exercicio, lugar: string): string {
  if (tipo === 'ouvir-nome') return O_QUE[a.grupo as keyof typeof O_QUE]
  if (tipo === 'ouvir-figura') return a.ritmo ? 'Qual ritmo você ouviu?' : a.grupo === 'nota' ? `Que ${lugar} tocou depois do dó?` : 'Qual pauta mostra o que tocou?'
  if (tipo === 'escolhe-som') return a.ritmo ? 'Qual som tem este ritmo?' : a.id === 100 ? 'Em qual som o dó se repete?' : a.grupo === 'nota' ? `Em qual som o ${a.nome.toLowerCase()} vem depois do dó?` : 'Qual é o som desta pauta?'
  if (tipo === 'nome-tecla') return `Que ${lugar} é o ${a.rotulo.toLowerCase()}?`
  if (tipo === 'nome-figura') return `Onde fica o ${a.rotulo.toLowerCase()} na clave de ${a.grupo === 'sol' ? 'sol' : 'fá'}?`
  return tipo === 'ver-nome' ? 'Que nota é esta?' : `Que ${lugar} é esta nota?`
}
const comFigura = (t: Tipo) => t === 'ouvir-figura' || t === 'nome-figura' || t === 'ver-tecla' || t === 'nome-tecla'
const deLeitura = (t: Tipo) => t === 'ver-nome' || t === 'nome-figura' || t === 'ver-tecla' || t === 'nome-tecla'
const noInstrumento = (t: Tipo) => t === 'ver-tecla' || t === 'nome-tecla'
interface Props { aula: Aula; p: Progresso; hoje: number; aoConcluir: (r: Resultado) => Ganhos; aoSair: () => void; veste: (x: Peca) => void }

export function TelaLicao({ aula, p, hoje, aoConcluir, aoSair, veste }: Props) {
  const [passos, setPassos] = useState<Passo[]>(() => montaLicao(aula.alvos, new Set(Object.keys(p.sabidos).map(Number)), aula.reforco, p.foco))
  const [i, setI] = useState(0)
  const [acertos, setAcertos] = useState(0)
  const [erradas, setErradas] = useState<ReadonlySet<number>>(new Set())
  const [seguidas, setSeguidas] = useState({ agora: 0, melhor: 0 })
  const [total] = useState(() => passos.filter((x) => x.tipo !== 'conhecer').length)
  const [primeiros] = useState(passos.length)
  const [ganhos, setGanhos] = useState<Ganhos | null>(null)
  const [saindo, setSaindo] = useState(false)
  const som = useSom()

  if (ganhos) return <Fim ganhos={ganhos} acertos={acertos} total={total} aula={aula} p={p} hoje={hoje} aoSair={aoSair} veste={veste} />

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
      setErradas((s) => new Set(s).add(passo.alvo.assunto.id))
    }
  }
  return (
    <main className="licao">
      <div className="licao-topo">
        <button className="so-icone" onClick={() => (i ? setSaindo(true) : aoSair())} aria-label="Sair da lição"><Icone nome="fechar" /></button>
        <progress value={i} max={passos.length} aria-label="Progresso da lição" />
      </div>
      {som.erro && <p className="aviso" role="alert">Não consegui tocar o som neste navegador.</p>}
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
  useEffect(() => toca(somDe(o)), [o])
  return (
    <>
      <p className="etiqueta">Novidade</p>
      <Titulo>{NOVO[o.assunto.grupo]}</Titulo>
      <Ficha o={o} />
      {modosDe(o.assunto).map(([modo, texto]) => <Tocar key={modo} o={{ ...o, modo }} texto={texto} />)}
      {o.assunto.grupo === 'nota' && <p className="apoio">Primeiro toca o dó, depois a nota nova. Compare as duas.</p>}
      {o.assunto.ritmo && <p className="apoio">Quatro cliques marcam a entrada. O ritmo começa logo depois.</p>}
      <div className="rodape"><button className="principal" onClick={avanca}>Continuar</button></div>
    </>
  )
}
const NOVO = { nota: 'Conheça esta nota', intervalo: 'Conheça este intervalo', acorde: 'Conheça este acorde', escala: 'Conheça esta escala', sol: 'Conheça esta nota na pauta', fa: 'Conheça esta nota na pauta', ritmo: 'Conheça este ritmo' }

function Pergunta({ p, repete, seguidas, responde, avanca }: { p: Exercicio; repete: boolean; seguidas: number; responde: (certo: boolean) => void; avanca: () => void }) {
  const [escolha, setEscolha] = useState<Opcao | null>(null)
  const [respondida, setRespondida] = useState(false)
  const resposta = useRef<HTMLElement>(null)
  const { id } = useSom()
  const { lugar } = instrumentoDe(useContext(MeuInstrumento))
  const { assunto } = p.alvo
  const certo = escolha?.assunto.id === assunto.id
  const ouve = p.tipo === 'ouvir-nome' || p.tipo === 'ouvir-figura'

  useEffect(() => { if (ouve) toca(somDe(p.alvo)) }, [p])
  useEffect(() => { if (respondida) { scrollTo(0, 0); resposta.current?.focus({ preventScroll: true }) } }, [respondida])

  if (respondida && escolha) {
    return (
      <section ref={resposta} tabIndex={-1} className={`resposta ${certo ? 'certa' : 'errada'}`} aria-label="Resposta">
        <Ficha o={p.alvo} />
        {certo ? <Tocar o={p.alvo} texto="Ouvir de novo" /> : (
          <div className="comparar">
            <p>Compare:</p>
            <Tocar o={p.alvo} texto={assunto.nome} />
            <div className="outro">
              <span className="quadro"><Figura o={escolha} /></span>
              <Tocar o={escolha} texto={`${escolha.assunto.nome} (sua escolha)`} />
            </div>
          </div>
        )}
        <div className="rodape veredito">
          <div className="veredito-texto">
            <span className="selo"><Icone nome={certo ? 'certo' : 'fechar'} /></span>
            <div>
              <h1>{certo ? (seguidas >= 3 ? `${seguidas} seguidas!` : 'Isso mesmo!') : `Era: ${assunto.nome}`}</h1>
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
      <Titulo>{pergunta(p, lugar)}</Titulo>
      {ouve && <Tocar grande o={p.alvo} texto="Ouvir de novo" />}
      {(p.tipo === 'ver-nome' || p.tipo === 'ver-tecla' || p.tipo === 'escolhe-som') && <div className="quadro-figura"><Figura o={p.alvo} titulo={p.tipo === 'escolhe-som' ? assunto.nome : `Clave de ${assunto.grupo === 'sol' ? 'sol' : 'fá'}, ${lugarNaPauta(assunto.grupo as Clave, assunto.passo!)}`} /></div>}
      <div className={`opcoes ${p.tipo}${assunto.grupo === 'escala' || assunto.grupo === 'ritmo' ? ' largas' : ''}`} role="group" aria-label="Opções">
        {p.opcoes.map((o, n) => (
          <button key={o.assunto.id} className={p.tipo === 'escolhe-som' && id === somDe(o).id ? 'tocando' : ''} aria-pressed={escolha === o}
            onClick={() => { setEscolha(o); if (p.tipo === 'escolhe-som') toca(somDe(o)) }}>
            {comFigura(p.tipo) ? <Figura o={o} tecla={noInstrumento(p.tipo)} oculta titulo={`Opção ${n + 1}`} />
              : p.tipo === 'escolhe-som' ? <><Ondas />Som {n + 1}</> : o.assunto.rotulo}
          </button>
        ))}
      </div>
      {p.tipo === 'escolhe-som' && <p className="apoio">Toque em cada som para ouvir.</p>}
      {deLeitura(p.tipo) && <p className="apoio">Sem som aqui: é só leitura. Você ouve a nota na resposta.</p>}
      <div className="rodape"><button className="principal" disabled={!escolha} onClick={verifica}>Verificar</button></div>
    </>
  )
}
/** Nível novo, astros e itens liberados. */
function TelaPremio({ nivel: n, pecas, p, veste, avanca, botao }: { nivel: number | null; pecas: Peca[]; p: Progresso; veste: (x: Peca) => void; avanca: () => void; botao: string }) {
  return (
    <main className="licao fim fim-nivel">
      <Astro visual={p.visual} canta />
      <Titulo>{n ? `Nível ${n}!` : 'Prêmio novo!'}</Titulo>
      {n && tituloDe(n) !== tituloDe(n - 1) && <p>Seu título agora é {tituloDe(n).toLowerCase()}.</p>}
      {pecas.length > 0 && <ul className="ganhou" aria-label="Você ganhou">
        {pecas.map((x) => (
          <li key={x}><Astro visual={vitrine(p.visual, x)} corte={ehAstro(x) ? 'rosto' : 'inteiro'} /><strong>{nomeDe(x)}</strong>
            <button className="secundario" disabled={emUso(p.visual, x)} onClick={() => veste(x)}>{emUso(p.visual, x) ? 'Em uso' : 'Usar'}</button></li>
        ))}
      </ul>}
      <div className="rodape"><button className="principal" onClick={avanca}>{botao}</button></div>
    </main>
  )
}

function Fim({ ganhos, acertos, total, aula, p, hoje, aoSair, veste }: { veste: (x: Peca) => void; ganhos: Ganhos; acertos: number; total: number; aula: Aula; p: Progresso; hoje: number; aoSair: () => void }) {
  const { nivel, pecas } = ganhos
  const telas = ['resultado', ...(nivel || pecas.length ? ['premio'] : []), ...(ganhos.primeiraDoDia ? ['sequencia'] : [])]
  const [i, setI] = useState(0)
  const tela = telas[i], ultima = i === telas.length - 1
  const avanca = () => { if (ultima) aoSair(); else { setI(i + 1); scrollTo(0, 0) } }
  const botao = ultima ? 'Voltar à trilha' : 'Continuar'
  if (tela === 'premio') return <TelaPremio key="premio" nivel={nivel} pecas={pecas} p={p} veste={veste} avanca={avanca} botao={botao} />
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
      <Astro visual={p.visual} canta />
      <Titulo>{acertos === total ? 'Perfeito!' : aula.tipo === 'desafio' ? 'Desafio vencido!' : aula.tipo === 'revisao' ? 'Revisão concluída!' : aula.tipo === 'treino' ? 'Treino concluído!' : 'Lição concluída!'}</Titulo>
      <ul className="numeros">
        <li><Icone nome="raio" /><strong>+{ganhos.xp}</strong>XP</li>
        <li><Icone nome="missoes" /><strong>{acertos}/{total}</strong>de primeira</li>
        <li><Icone nome="palheta" /><strong>+{ganhos.palhetas}</strong>palhetas</li>
      </ul>
      {ganhos.missoes.length > 0 && (
        <div className="missoes-novas"><h2>{plural(ganhos.missoes.length, 'missão cumprida', 'missões cumpridas')}</h2>
          {ganhos.missoes.map((m) => <p key={m}><Icone nome="certo" />{m}</p>)}</div>
      )}
      <ul className="previa">
        {aula.alvos.map((e) => <li key={e.id}><span className="quadro"><Figura o={padrao(e)} /></span><span>{e.nome}</span></li>)}
      </ul>
      <div className="rodape"><button className="principal" onClick={avanca}>{botao}</button></div>
    </main>
  )
}
