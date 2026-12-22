import { useEffect, useState } from 'react'
import { decodifica, type Cartao } from './amigos'
import { Astro } from './astros'
import { TRILHAS, type Trilha } from './catalogo'
import { aceitaConvite, useBanda, useNuvem, verConvite, type Convite } from './nuvem'
import { curto, Folha, Icone, plural, type NomeIcone } from './pecas'
import { useProgresso } from './progresso'
import { para, usaTimbre } from './som'
import { TelaLicao } from './TelaLicao'
import { MeuInstrumento } from './figuras'
import { instrumentoDe } from './instrumentos'
import { Banda } from './telas/Banda'
import { Bateria } from './telas/Bateria'
import { Tablatura } from './telas/Tablatura'
import { Aprender, type Aula } from './telas/Aprender'
import { Colecao } from './telas/Colecao'
import { Missoes } from './telas/Missoes'
import { Perfil } from './telas/Perfil'
import { EscolheFoco } from './telas/Treino'
import { leCodigoVisual, vitrine, VISUAL, ITENS, listaItens, type Astro as NomeAstro } from './visual'

const trilhas = Object.entries(TRILHAS) as [Trilha, (typeof TRILHAS)[Trilha]][]
const ABAS = { aprender: 'Aprender', colecao: 'Coleção', missoes: 'Missões', banda: 'Banda', perfil: 'Perfil' } satisfies Partial<Record<NomeIcone, string>>
type Aba = keyof typeof ABAS
const leAba = (): Aba => { const h = location.hash.slice(1); return Object.hasOwn(ABAS, h) ? (h as Aba) : 'aprender' }

function Trilhas({ atual, escolhe }: { atual: Trilha | null; escolhe: (t: Trilha) => void }) {
  return (
    <div className="trilhas">
      {trilhas.map(([t, { nome, resumo }]) => (
        <button key={t} aria-pressed={atual === t} onClick={() => escolhe(t)}>{nome}<small>{resumo}</small></button>
      ))}
    </div>
  )
}

// O convite espera a pessoa escolher a trilha e entrar na conta, mesmo se ela recarregar a página
const CONVITE = 'note-convite'
const leConvite = () => { try { return localStorage.getItem(CONVITE) ?? '' } catch { return '' } }
const guardaConvite = (c: string) => { try { if (c) localStorage.setItem(CONVITE, c); else localStorage.removeItem(CONVITE) } catch { /* modo privado */ } }

/** Convite recebido por quem já está com a conta aberta. */
function Aceitar({ codigo, fecha }: { codigo: string; fecha: (aceitou: boolean) => void }) {
  const [c, setC] = useState<Convite | null | 'carregando' | 'erro'>('carregando')
  const busca = () => { setC('carregando'); verConvite(codigo).then(setC, () => setC('erro')) }
  useEffect(busca, [codigo])
  if (c === 'carregando') return null
  const visual = c && c !== 'erro' && !c.sou_eu ? leCodigoVisual(c.visual) : null
  const [titulo, texto] = c === 'erro' ? ['Sem conexão', 'Não consegui abrir o convite. Confira a internet e tente de novo.']
    : !c ? ['Convite com problema', 'Este link não vale mais. Peça para mandarem de novo.']
    : c.sou_eu ? ['Este link é seu', 'Mande para alguém: quem aceitar entra na sua banda, e você na dela.']
    : c.ja_amigo ? ['Vocês já tocam juntos', `${c.nome || 'Essa pessoa'} já está na sua banda.`]
    : [`Tocar com ${c.nome || 'essa pessoa'}?`, 'Vocês vão aparecer na garagem e no ranking um do outro.']
  return (
    <Folha titulo={titulo} aoFechar={() => fecha(false)}>
      {visual && <div className="palco"><Astro visual={visual} canta /></div>}
      <p>{texto}</p>
      {c === 'erro' ? <button className="principal" onClick={busca}>Tentar de novo</button>
        : c && !c.sou_eu && !c.ja_amigo ? <button className="principal" onClick={() => aceitaConvite(codigo).then((ok) => (ok ? fecha(true) : setC(null)), () => setC('erro'))}>Entrar na banda</button>
        : <button className="principal" onClick={() => fecha(false)}>Entendi</button>}
    </Folha>
  )
}

const ABERTURA: NomeAstro[] = ['princesa', 'rei', 'moicano', 'poeta', 'rebelde']

export function App() {
  const { p, hoje, muda, compra, salvaFicticio, veste, compraPeca, sorteia, adiciona, concluiLicao, tocaBateria, tocaTab, ajusta, aplica } = useProgresso()
  const nuvem = useNuvem(p, aplica)
  const viva = useBanda(nuvem.conta, nuvem.estado)
  // Com conta, a banda vem do servidor; sem conta, dos placares recebidos por link
  const amigos = nuvem.conta ? viva.lista ?? [] : p.amigos
  const [codigo, setCodigo] = useState(leConvite)
  const [versaoBanda, setVersaoBanda] = useState(0)
  const [aba, setAba] = useState(leAba)
  const [aula, setAula] = useState<Aula | null>(null)
  const [bateria, setBateria] = useState(false)
  const [tablatura, setTablatura] = useState(false)
  const [trocaTrilha, setTrocaTrilha] = useState(false)
  const [convite, setConvite] = useState<Cartao | 'invalido' | null>(null)

  useEffect(() => {
    const f = () => {
      if (location.hash.startsWith('#amigo=')) {
        setConvite(decodifica(location.hash.slice(7)) ?? 'invalido')
        history.replaceState(null, '', '#banda')
      }
      if (location.hash.startsWith('#convite=')) {
        const c = location.hash.slice(9)
        guardaConvite(c); setCodigo(c)
        history.replaceState(null, '', '#banda')
      }
      setBateria(location.hash === '#bateria')
      setTablatura(location.hash === '#tab')
      if (location.hash !== '#bateria' && location.hash !== '#tab') setAba(leAba())
      // O botão voltar do celular sai da lição
      if (location.hash !== '#licao') { para(); setAula(null) }
    }
    f()
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [])

  const { mao } = p.visual
  useEffect(() => usaTimbre(instrumentoDe(mao).timbre), [mao])

  const vai = (a: Aba) => { if (a !== aba) history.pushState(null, '', `#${a}`); setAba(a); scrollTo(0, 0) }

  if (!p.trilha) {
    return (
      <main className="boas-vindas">
        <div className="abertura">{ABERTURA.map((a, i) => <Astro key={a} visual={a === VISUAL.astro ? VISUAL : vitrine(VISUAL, a)} canta={i % 2 === 0} />)}</div>
        <h1>Que nota é essa?</h1>
        <p>Treine o ouvido e aprenda a ler partitura, em lições de poucos minutos.</p>
        <h2>O que você toca?</h2>
        <div className="instrumentos" role="group" aria-label="Instrumento">
          {listaItens.filter((i) => ITENS[i].lugar === 'mao').map((i) => <button key={i} aria-pressed={mao === i} onClick={() => veste(i)}><Astro visual={vitrine(p.visual, i)} />{ITENS[i].nome}</button>)}
        </div>
        <h2>O que você quer treinar?</h2>
        <Trilhas atual={null} escolhe={(trilha) => ajusta({ trilha })} />
      </main>
    )
  }

  if (aula) {
    const sai = () => { para(); setAula(null); history.replaceState(null, '', '#aprender'); setAba('aprender'); scrollTo(0, 0) }
    return <MeuInstrumento value={mao}><TelaLicao aula={aula} p={p} hoje={hoje} aoSair={sai} aoConcluir={concluiLicao} veste={veste} /></MeuInstrumento>
  }
  if (bateria) return <Bateria p={p} hoje={hoje} amigos={amigos} aoTocar={tocaBateria} aoSair={() => { setBateria(false); history.replaceState(null, '', `#${aba}`); scrollTo(0, 0) }} />
  if (tablatura) return <Tablatura p={p} hoje={hoje} amigos={amigos} aoTocar={tocaTab} aoSair={() => { para(); setTablatura(false); history.replaceState(null, '', `#${aba}`); scrollTo(0, 0) }} />
  const abreBateria = () => { para(); history.pushState(null, '', '#bateria'); setBateria(true); scrollTo(0, 0) }
  const abreTab = () => { para(); history.pushState(null, '', '#tab'); setTablatura(true); scrollTo(0, 0) }
  const comeca = (a: Aula) => { history.pushState(null, '', '#licao'); setAula(a); scrollTo(0, 0) }

  return (
    <MeuInstrumento value={mao}>
      <header className="topo">
        <button className="escolhida" onClick={() => setTrocaTrilha(true)} aria-label={`Trilha: ${TRILHAS[p.trilha].nome}. Trocar`}>{TRILHAS[p.trilha].nome}<Icone nome="baixo" /></button>
        <button className={`medida${p.ultimoDia === hoje ? '' : ' apagada'}`} onClick={() => vai('missoes')} aria-label={plural(p.sequencia, 'dia seguido', 'dias seguidos')}><Icone nome="chama" />{curto(p.sequencia)}</button>
        <button className="medida" onClick={() => vai('missoes')} aria-label={plural(p.palhetas, 'palheta', 'palhetas')}><Icone nome="palheta" />{curto(p.palhetas)}</button>
        <button className="medida" onClick={() => vai('perfil')} aria-label={`${p.xp} XP`}><Icone nome="raio" />{curto(p.xp)} XP</button>
      </header>
      <main>
        {aba === 'aprender' && <Aprender p={p} hoje={hoje} comeca={comeca} abrePerfil={() => vai('perfil')} abreBateria={abreBateria} abreTab={abreTab} escolheFoco={(foco) => ajusta({ foco })} />}
        {aba === 'colecao' && <Colecao p={p} />}
        {aba === 'missoes' && <Missoes p={p} hoje={hoje} compra={compra} />}
        {aba === 'banda' && <Banda key={versaoBanda} viva={viva} p={p} hoje={hoje} nuvem={nuvem} convidado={!!codigo} ajusta={ajusta} muda={muda} veste={veste} salvaFicticio={salvaFicticio} abreBateria={abreBateria} abreTab={abreTab} />}
        {aba === 'perfil' && <Perfil p={p} muda={muda} ajusta={ajusta} nuvem={nuvem} abreConta={() => vai('banda')} veste={veste} compra={compraPeca} sorteia={sorteia} />}
      </main>
      <nav className="abas" aria-label="Páginas">
        {(Object.entries(ABAS) as [Aba, string][]).map(([a, nome]) => (
          <button key={a} aria-current={a === aba ? 'page' : undefined} onClick={() => vai(a)}><Icone nome={a} />{nome}</button>
        ))}
      </nav>

      {trocaTrilha && (
        <Folha titulo="O que você quer treinar?" aoFechar={() => setTrocaTrilha(false)}>
          <Trilhas atual={p.trilha} escolhe={(trilha) => { ajusta({ trilha }); setTrocaTrilha(false); vai('aprender') }} />
          <p className="apoio">O que você já aprendeu vale em todas as trilhas.</p>
          <EscolheFoco foco={p.foco} escolhe={(foco) => ajusta({ foco })} />
        </Folha>
      )}
      {codigo && nuvem.conta && nuvem.codigo && (
        <Aceitar codigo={codigo} fecha={(aceitou) => {
          guardaConvite(''); setCodigo('')
          if (aceitou) { setVersaoBanda((n) => n + 1); vai('banda') }
        }} />
      )}
      {convite && (
        <Folha titulo={convite === 'invalido' ? 'Convite com problema' : convite.id === p.id ? 'Este link é seu' : `${convite.nome} na sua banda?`} aoFechar={() => setConvite(null)}>
          {convite === 'invalido' ? <p>Este link está incompleto. Peça para mandarem de novo.</p>
            : convite.id === p.id ? <p>Mande para alguém: quem abrir te coloca na própria banda.</p>
            : <p>{convite.nome} fez {convite.xpSemana} XP nesta semana e já aprendeu {plural(convite.sabidos, 'som ou nota', 'sons e notas')}.</p>}
          {convite !== 'invalido' && convite.id !== p.id
            ? <button className="principal" onClick={() => { adiciona(convite); setConvite(null); vai('banda') }}>Colocar na banda</button>
            : <button className="principal" onClick={() => setConvite(null)}>Entendi</button>}
        </Folha>
      )}
    </MeuInstrumento>
  )
}
