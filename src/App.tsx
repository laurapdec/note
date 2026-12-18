import { useEffect, useRef, useState } from 'react'
import { decodifica, type Cartao } from './amigos'
import { Astro } from './astros'
import { TRILHAS, type Trilha } from './catalogo'
import { curto, Folha, Icone, plural, type NomeIcone } from './pecas'
import { useProgresso } from './progresso'
import { para, usaTimbre } from './som'
import { TelaLicao } from './TelaLicao'
import { MeuInstrumento } from './figuras'
import { instrumentoDe } from './instrumentos'
import { Banda } from './telas/Banda'
import { Aprender, type Aula } from './telas/Aprender'
import { Colecao } from './telas/Colecao'
import { Missoes } from './telas/Missoes'
import { Perfil } from './telas/Perfil'
import { vitrine, VISUAL, ITENS, listaItens, type Astro as NomeAstro, type Visual } from './visual'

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

/** O ícone da aba do navegador é o rosto do astro de quem joga. */
function IconeDaAba({ visual }: { visual: Visual }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const svg = ref.current?.querySelector('svg'), link = document.querySelector<HTMLLinkElement>('link[rel=icon]')
    if (svg && link) link.href = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`
  }, [visual])
  return <span ref={ref} hidden><Astro visual={visual} corte="rosto" /></span>
}

const ABERTURA: NomeAstro[] = ['princesa', 'rei', 'moicano', 'poeta', 'rebelde']

export function App() {
  const { p, hoje, muda, compra, salvaFicticio, veste, compraPeca, sorteia, adiciona, concluiLicao } = useProgresso()
  const [aba, setAba] = useState(leAba)
  const [aula, setAula] = useState<Aula | null>(null)
  const [trocaTrilha, setTrocaTrilha] = useState(false)
  const [convite, setConvite] = useState<Cartao | 'invalido' | null>(null)

  useEffect(() => {
    const f = () => {
      if (location.hash.startsWith('#amigo=')) {
        setConvite(decodifica(location.hash.slice(7)) ?? 'invalido')
        history.replaceState(null, '', '#banda')
      }
      setAba(leAba())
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
        <Trilhas atual={null} escolhe={(trilha) => muda({ trilha })} />
      </main>
    )
  }

  if (aula) {
    const sai = () => { para(); setAula(null); history.replaceState(null, '', '#aprender'); setAba('aprender'); scrollTo(0, 0) }
    return <MeuInstrumento value={mao}><TelaLicao aula={aula} p={p} hoje={hoje} aoSair={sai} aoConcluir={concluiLicao} veste={veste} /></MeuInstrumento>
  }
  const comeca = (a: Aula) => { history.pushState(null, '', '#licao'); setAula(a); scrollTo(0, 0) }

  return (
    <MeuInstrumento value={mao}>
      <IconeDaAba visual={p.visual} />
      <header className="topo">
        <button className="escolhida" onClick={() => setTrocaTrilha(true)} aria-label={`Trilha: ${TRILHAS[p.trilha].nome}. Trocar`}>{TRILHAS[p.trilha].nome}<Icone nome="baixo" /></button>
        <button className={`medida${p.ultimoDia === hoje ? '' : ' apagada'}`} onClick={() => vai('missoes')} aria-label={plural(p.sequencia, 'dia seguido', 'dias seguidos')}><Icone nome="chama" />{curto(p.sequencia)}</button>
        <button className="medida" onClick={() => vai('missoes')} aria-label={plural(p.palhetas, 'palheta', 'palhetas')}><Icone nome="palheta" />{curto(p.palhetas)}</button>
        <button className="medida" onClick={() => vai('perfil')} aria-label={`${p.xp} XP`}><Icone nome="raio" />{curto(p.xp)} XP</button>
      </header>
      <main>
        {aba === 'aprender' && <Aprender p={p} hoje={hoje} comeca={comeca} abrePerfil={() => vai('perfil')} />}
        {aba === 'colecao' && <Colecao p={p} />}
        {aba === 'missoes' && <Missoes p={p} hoje={hoje} compra={compra} />}
        {aba === 'banda' && <Banda p={p} hoje={hoje} muda={muda} veste={veste} salvaFicticio={salvaFicticio} />}
        {aba === 'perfil' && <Perfil p={p} muda={muda} veste={veste} compra={compraPeca} sorteia={sorteia} />}
      </main>
      <nav className="abas" aria-label="Páginas">
        {(Object.entries(ABAS) as [Aba, string][]).map(([a, nome]) => (
          <button key={a} aria-current={a === aba ? 'page' : undefined} onClick={() => vai(a)}><Icone nome={a} />{nome}</button>
        ))}
      </nav>

      {trocaTrilha && (
        <Folha titulo="O que você quer treinar?" aoFechar={() => setTrocaTrilha(false)}>
          <Trilhas atual={p.trilha} escolhe={(trilha) => { muda({ trilha }); setTrocaTrilha(false); vai('aprender') }} />
          <p className="apoio">O que você já aprendeu vale em todas as trilhas.</p>
        </Folha>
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
