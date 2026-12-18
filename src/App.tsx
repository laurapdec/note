import { useEffect, useState } from 'react'
import { decodifica, type Cartao } from './amigos'
import dados from './catalogo.json'
import { daRegiao, REGIOES, type Especie, type Regiao } from './licao'
import { codigoVisual, leCodigoVisual, VISUAL, type Visual } from './nivel'
import { Passaro } from './passaros'
import { aceitaConvite, temNuvem, useNuvem, verConvite, type Convite } from './nuvem'
import { Bento, curto, Folha, Icone, plural, type NomeIcone } from './pecas'
import { useProgresso } from './progresso'
import { Revisao } from './Revisao'
import { para } from './som'
import { TelaLicao } from './TelaLicao'
import { Amigos, AmigosAoVivo } from './telas/Amigos'
import { Aprender, type Aula } from './telas/Aprender'
import { Colecao } from './telas/Colecao'
import { Missoes } from './telas/Missoes'
import { Perfil } from './telas/Perfil'

const catalogo = dados as Especie[]
const regioes = Object.entries(REGIOES) as [Regiao, string][]
const ABAS = { aprender: 'Aprender', colecao: 'Coleção', missoes: 'Missões', amigos: 'Amigos', perfil: 'Perfil' } satisfies Partial<Record<NomeIcone, string>>
type Aba = keyof typeof ABAS
const leAba = (): Aba => { const h = location.hash.slice(1); return Object.hasOwn(ABAS, h) ? (h as Aba) : 'aprender' }

// O convite espera a pessoa escolher a região e criar a conta, mesmo se ela recarregar a página
const CONVITE = 'whistle-convite'
const leConvite = () => { try { return localStorage.getItem(CONVITE) ?? '' } catch { return '' } }
const guardaConvite = (c: string) => { try { if (c) localStorage.setItem(CONVITE, c); else localStorage.removeItem(CONVITE) } catch { /* modo privado */ } }

/** Convite recebido por quem já está com a conta aberta. */
function Aceitar({ codigo, visual, fecha }: { codigo: string; visual: Visual | null; fecha: (aceitou: boolean) => void }) {
  const [c, setC] = useState<Convite | null | 'carregando' | 'erro'>('carregando')
  const busca = () => { setC('carregando'); verConvite(codigo).then(setC, () => setC('erro')) }
  useEffect(busca, [codigo])
  if (c === 'carregando') return null
  const [titulo, texto] = c === 'erro' ? ['Sem conexão', 'Não consegui abrir o convite. Confira a internet e tente de novo.']
    : !c ? ['Convite com problema', 'Este link não vale mais. Peça para seu amigo mandar de novo.']
    : c.sou_eu ? ['Este link é seu', 'Mande para um amigo: quando ele aceitar, vocês aparecem no ranking um do outro.']
    : c.ja_amigo ? ['Vocês já são amigos', `${c.nome || 'Seu amigo'} já está no seu ranking.`]
    : [`Jogar com ${c.nome || 'seu amigo'}?`, 'Vocês vão aparecer no ranking da semana um do outro.']
  return (
    <Folha titulo={titulo} aoFechar={() => fecha(false)}>
      {visual && c && c !== 'erro' && !c.sou_eu && <div className="palco"><Passaro visual={visual} humor="canta" /></div>}
      <p>{texto}</p>
      {c === 'erro' ? <button className="principal" onClick={busca}>Tentar de novo</button>
        : c && !c.sou_eu && !c.ja_amigo ? <button className="principal" onClick={() => aceitaConvite(codigo).then((ok) => (ok ? fecha(true) : setC(null)), () => setC('erro'))}>Aceitar</button>
        : <button className="principal" onClick={() => fecha(false)}>Entendi</button>}
    </Folha>
  )
}

function Regioes({ atual, escolhe }: { atual: Regiao | null; escolhe: (r: Regiao) => void }) {
  return (
    <div className="regioes">
      {regioes.map(([r, nome]) => (
        <button key={r} aria-pressed={atual === r} onClick={() => escolhe(r)}>{nome}<small>{daRegiao(catalogo, r).length} pássaros</small></button>
      ))}
    </div>
  )
}

export function App() {
  const { p, hoje, muda, compra, adiciona, concluiLicao, aplica, veste, compraItem } = useProgresso()
  const nuvem = useNuvem(p, aplica)
  const [aba, setAba] = useState(leAba)
  const [curadoria, setCuradoria] = useState(location.hash === '#revisar')
  const [aula, setAula] = useState<Aula | null>(null)
  const [versaoAmigos, setVersaoAmigos] = useState(0)
  const [trocaRegiao, setTrocaRegiao] = useState(false)
  const [convite, setConvite] = useState<Cartao | 'invalido' | null>(null)
  const [codigo, setCodigo] = useState(leConvite)

  useEffect(() => {
    const f = () => {
      if (location.hash.startsWith('#amigo=')) {
        setConvite((!temNuvem && decodifica(location.hash.slice(7))) || 'invalido')
        history.replaceState(null, '', '#amigos')
      }
      if (location.hash.startsWith('#convite=') && temNuvem) {
        const c = location.hash.slice(9)
        guardaConvite(c); setCodigo(c)
        history.replaceState(null, '', '#amigos')
      }
      setCuradoria(location.hash === '#revisar')
      setAba(leAba())
      // O botão voltar do celular sai da lição
      if (location.hash !== '#licao') { para(); setAula(null) }
    }
    f()
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [])

  // O celular lê estes links ao adicionar à tela inicial. Sem conta, vale o ícone padrão (a arara de public/);
  // com conta, o pássaro da pessoa, em um arquivo que scripts/previas.mjs gera no build
  const icone = nuvem.conta ? codigoVisual(p.visual) : ''
  useEffect(() => {
    if (!import.meta.env.PROD) return
    document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', icone ? `./i/${icone}.png` : './icone-192.png')
    document.querySelector('link[rel="manifest"]')?.setAttribute('href', icone ? `./i/${icone}.webmanifest` : './manifest.webmanifest')
  }, [icone])

  const vai = (a: Aba) => { if (a !== aba) history.pushState(null, '', `#${a}`); setAba(a); scrollTo(0, 0) }
  if (curadoria) return <Revisao catalogo={catalogo} />

  if (!p.regiao) {
    return (
      <main className="boas-vindas">
        <div className="trio"><Passaro visual={{ ...VISUAL, ave: 'tucano' }} /><Bento humor="canta" /><Passaro visual={{ ...VISUAL, ave: 'arara' }} /></div>
        <h1>Que pássaro é esse?</h1>
        <p>Aprenda a reconhecer as aves do Brasil pelo canto, em lições de poucos minutos.</p>
        <h2>De onde são os pássaros?</h2>
        <Regioes atual={null} escolhe={(regiao) => muda({ regiao })} />
      </main>
    )
  }

  const especies = daRegiao(catalogo, p.regiao)
  if (aula) {
    const sai = () => { para(); setAula(null); history.replaceState(null, '', '#aprender'); setAba('aprender'); scrollTo(0, 0) }
    return <TelaLicao aula={aula} regiao={especies} p={p} hoje={hoje} veste={veste} aoSair={sai} aoConcluir={concluiLicao} />
  }
  const comeca = (a: Aula) => { history.pushState(null, '', '#licao'); setAula(a); scrollTo(0, 0) }

  return (
    <>
      <header className="topo">
        <button className="regiao" onClick={() => setTrocaRegiao(true)} aria-label={`Região: ${REGIOES[p.regiao]}. Trocar`}>{REGIOES[p.regiao]}<Icone nome="baixo" /></button>
        <button className={`medida${p.ultimoDia === hoje ? '' : ' apagada'}`} onClick={() => vai('missoes')} aria-label={plural(p.sequencia, 'dia seguido', 'dias seguidos')}><Icone nome="chama" />{curto(p.sequencia)}</button>
        <button className="medida" onClick={() => vai('missoes')} aria-label={plural(p.sementes, 'semente', 'sementes')}><Icone nome="semente" />{curto(p.sementes)}</button>
        <button className="medida" onClick={() => vai('perfil')} aria-label={`${p.xp} XP`}><Icone nome="raio" />{curto(p.xp)} XP</button>
      </header>
      <main>
        {aba === 'aprender' && <Aprender p={p} hoje={hoje} especies={especies} comeca={comeca} abrePerfil={() => vai('perfil')} />}
        {aba === 'colecao' && <Colecao p={p} especies={especies} />}
        {aba === 'missoes' && <Missoes p={p} hoje={hoje} compra={compra} />}
        {aba === 'amigos' && (temNuvem ? <AmigosAoVivo key={versaoAmigos} p={p} nuvem={nuvem} convidado={!!codigo} deQuem={leCodigoVisual(codigo.split('~')[1])} /> : <Amigos p={p} hoje={hoje} muda={muda} />)}
        {aba === 'perfil' && <Perfil p={p} muda={muda} nuvem={nuvem} veste={veste} compraItem={compraItem} criaConta={() => vai('amigos')} />}
      </main>
      <nav className="abas" aria-label="Páginas">
        {(Object.entries(ABAS) as [Aba, string][]).map(([a, nome]) => (
          <button key={a} aria-current={a === aba ? 'page' : undefined} onClick={() => vai(a)}><Icone nome={a} />{nome}</button>
        ))}
      </nav>

      {trocaRegiao && (
        <Folha titulo="De onde são os pássaros?" aoFechar={() => setTrocaRegiao(false)}>
          <Regioes atual={p.regiao} escolhe={(regiao) => { muda({ regiao }); setTrocaRegiao(false); vai('aprender') }} />
          <p className="apoio">O que você já aprendeu vale em todas as regiões.</p>
        </Folha>
      )}
      {codigo && nuvem.conta && nuvem.codigo && (
        <Aceitar codigo={codigo.split('~')[0]} visual={leCodigoVisual(codigo.split('~')[1])} fecha={(aceitou) => {
          guardaConvite(''); setCodigo('')
          if (aceitou) { setVersaoAmigos((n) => n + 1); vai('amigos') }
        }} />
      )}
      {convite && (
        <Folha titulo={convite === 'invalido' ? 'Convite com problema' : convite.id === p.id ? 'Este link é seu' : `Adicionar ${convite.nome}?`} aoFechar={() => setConvite(null)}>
          {convite === 'invalido' ? <p>{temNuvem ? 'Este link é da versão antiga. Peça para seu amigo mandar um convite novo.' : 'Este link está incompleto. Peça para seu amigo mandar de novo.'}</p>
            : convite.id === p.id ? <p>Mande para um amigo: ao abrir, ele te adiciona no ranking dele.</p>
            : <p>{convite.nome} fez {convite.xpSemana} XP nesta semana e conhece {plural(convite.aves, 'pássaro', 'pássaros')}.</p>}
          {convite !== 'invalido' && convite.id !== p.id
            ? <button className="principal" onClick={() => { adiciona(convite); setConvite(null); vai('amigos') }}>Adicionar ao ranking</button>
            : <button className="principal" onClick={() => setConvite(null)}>Entendi</button>}
        </Folha>
      )}
    </>
  )
}
