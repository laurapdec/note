import { useEffect, useMemo, useRef, useState } from 'react'
import { rankingTabs, type Cartao } from '../amigos'
import { guarda, leBiblioteca, novoIdMusica, tira, type Guardada, type Video } from '../biblioteca'
import { folhasDaCifra, folhasDaPeca } from '../folha'
import { textoDoPdf } from '../lePdf'
import { alvoEm, linhaDaCifra, linhaDaTab, type Alvo, type Linha } from '../leitor'
import { abreOuvido, confere, Juiz, type Ouvido } from '../ouvido'
import { novaPeca, pecaParaTab, tabParaPeca } from '../peca'
import { baixa, nomeDeArquivo, pdfDasFolhas } from '../pdf'
import { Folha, Icone, plural } from '../pecas'
import { meuCartao, type Progresso } from '../progresso'
import { contexto, palco, para } from '../som'
import { carregaYT, lerLink, mostraTempo, type Player } from '../youtube'
import { Editor } from './Editor'
import { Podio } from './Rankings'
import { EXEMPLO, leTablatura, nomesDa, notaEscrita, tituloDoArquivo, type Tablatura as Tab } from '../tablatura'
import { GLIFOS } from '../glifos'
import { CLAVES, type Nota } from '../musica'

const COLUNAS_POR_SEG = 8
const VELOCIDADES = [0.5, 0.75, 1, 1.25]
const PX = 18 // largura de uma coluna da tablatura na tela
const AGORA = 56 // onde fica a linha do agora
const ALTURA = 42 // altura de cada corda

/** A tab que se toca a partir do que foi guardado. */
const tabDe = (g: Guardada): Tab | null => (g.peca ? pecaParaTab(g.peca) : leTablatura(g.texto ?? '', g.titulo))
const tipoDe = (g: Guardada, t: Tab | null) => (g.peca ? 'Feita no editor' : t?.notas.length ? (t.cifra.length ? 'Tab e cifra' : 'Tablatura') : 'Cifra')

function Abrir({ lista, abre, cria, apaga, aoSair, textoInicial }: { lista: Guardada[]; abre: (g: Guardada) => void; cria: () => void; apaga: (id: string) => void; aoSair: () => void; textoInicial?: Guardada }) {
  const [colado, setColado] = useState(textoInicial?.texto ?? '')
  const [erro, setErro] = useState('')
  const [lendo, setLendo] = useState(false)
  const [apagar, setApagar] = useState<Guardada | null>(null)
  const usa = (texto: string, titulo: string, id = novoIdMusica()) => {
    const g: Guardada = { ...(textoInicial?.id === id ? textoInicial : {}), id, titulo, texto, em: Date.now() }
    if (!tabDe(g)) return setErro('Não achei tablatura nem cifra aqui. A tablatura precisa de linhas como E|---3---|, uma para cada corda; a cifra, de linhas só com acordes, como Am  G  F.')
    abre(g)
  }
  const arquivo = async (f: File | undefined) => {
    if (!f) return
    setErro(''); setLendo(true)
    try { usa(/\.pdf$/i.test(f.name) || f.type === 'application/pdf' ? await textoDoPdf(f) : await f.text(), tituloDoArquivo(f.name)) }
    catch { setErro('Não consegui ler este arquivo. Tente um PDF com texto (não uma foto) ou cole a tablatura abaixo.') }
    setLendo(false)
  }
  return (
    <main className="licao tab-abrir">
      <div className="licao-topo"><button className="so-icone" onClick={aoSair} aria-label="Sair da tablatura"><Icone nome="fechar" /></button><h1>Tablatura e partitura</h1></div>
      <p>Abra uma tablatura ou cifra, como as do Cifra Club, ou crie a sua. O app toca sozinho, toca junto com o vídeo do YouTube ou espera você tocar cada nota.</p>
      <button className="principal" onClick={cria}>Criar tablatura e partitura</button>
      {lista.length > 0 && (
        <section className="biblioteca">
          <h2>Suas músicas</h2>
          <ul>{lista.map((g) => (
            <li key={g.id}>
              <button className="revisar claro" onClick={() => abre(g)}><Icone nome={g.peca ? 'partitura' : 'nota'} /><span><strong>{g.titulo}</strong>{tipoDe(g, g.peca ? null : tabDe(g))}{g.video ? ' · com vídeo' : ''}</span></button>
              <button className="so-icone" onClick={() => setApagar(g)} aria-label={`Apagar ${g.titulo}`}><Icone nome="fechar" /></button>
            </li>
          ))}</ul>
        </section>
      )}
      <label className={`secundario arquivo${lendo ? ' lendo' : ''}`}>
        {lendo ? 'Lendo...' : 'Abrir arquivo (PDF ou texto)'}
        <input type="file" accept=".pdf,.txt,application/pdf,text/plain" disabled={lendo} onChange={(e) => { void arquivo(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      <label className="campo">{textoInicial ? `Editando ${textoInicial.titulo}` : 'Ou cole a tablatura ou a cifra aqui'}
        <textarea rows={textoInicial ? 14 : 7} value={colado} spellCheck={false} placeholder={'E|-------------|\nB|-------------|\nG|-------------|\nD|-----2h3-----|\nA|---3-----5---|\nE|-0-----------|'} onChange={(e) => setColado(e.target.value)} />
      </label>
      <button className="secundario" disabled={!colado.trim()} onClick={() => usa(colado, textoInicial?.titulo ?? 'Música colada', textoInicial?.id)}>{textoInicial ? 'Salvar e tocar' : 'Tocar o texto colado'}</button>
      {erro && <p className="aviso" role="alert">{erro}</p>}
      <button className="texto" onClick={() => usa(EXEMPLO, 'Brilha, brilha, estrelinha')}>Experimentar com um exemplo</button>
      <p className="apoio">Tudo fica só neste aparelho: nada é enviado.</p>
      {apagar && (
        <Folha titulo={`Apagar ${apagar.titulo}?`} aoFechar={() => setApagar(null)}>
          <p>Ela sai da sua lista neste aparelho. Se quiser guardar, exporte o PDF ou o texto antes.</p>
          <button className="secundario perigo" onClick={() => { apaga(apagar.id); setApagar(null) }}>Apagar</button>
          <button className="principal" onClick={() => setApagar(null)}>Manter</button>
        </Folha>
      )}
    </main>
  )
}

const S = 1.3, PASSO = 5 * S // a pauta um pouco maior que nas lições
const Glifo = ({ d, x, y }: { d: string; x: number; y: number }) => <path d={d} transform={`translate(${x} ${y}) scale(${S})`} fill="currentColor" />

/** Pauta que anda junto com a pista: cada nota na mesma coluna da bolinha. Violão e baixo se escrevem uma oitava acima do som. */
function PautaCorrida({ tab, escritas, pos, perto }: { tab: Tab; escritas: Nota[]; pos: number; perto: (t: number) => boolean }) {
  const clave = tab.cordas <= 5 ? 'fa' : 'sol', fundo = CLAVES[clave]
  const passos = escritas.map((n) => n.passo)
  const alto = Math.max(fundo + 8, ...passos) + 3, baixo = Math.min(fundo, ...passos) - 3
  const y = (p: number) => (alto - p) * PASSO
  return (
    <svg className="pauta-corrida" width="100%" height={(alto - baixo) * PASSO} aria-hidden="true">
      {[0, 2, 4, 6, 8].map((d) => <path key={d} d={`M0 ${y(fundo + d)}H2000`} stroke="currentColor" strokeWidth="1.300" opacity=".7" />)}
      {tab.notas.map((n, i) => {
        if (n.t < pos - 4 || n.t > pos + 40) return null
        const x = AGORA + (n.t - pos) * PX, { passo, alter } = escritas[i], yn = y(passo)
        const extras: number[] = []
        for (let p = fundo - 2; p >= passo; p -= 2) extras.push(p)
        for (let p = fundo + 10; p <= passo; p += 2) extras.push(p)
        return (
          <g key={`${n.t}-${n.corda}`} className={perto(n.t) ? 'agora' : n.t < pos - 1 ? 'passou' : undefined}>
            {extras.map((p) => <path key={p} d={`M${x - 13} ${y(p)}h26`} stroke="currentColor" strokeWidth="1.600" />)}
            {alter !== 0 && <Glifo d={alter > 0 ? GLIFOS.sustenido : GLIFOS.bemol} x={x - 23} y={alter > 0 ? yn + 5.2 * S : yn + 4 * S} />}
            <ellipse cx={x} cy={yn} rx={6.6 * S} ry={4.7 * S} transform={`rotate(-18 ${x} ${yn})`} />
          </g>
        )
      })}
      <rect x="0" y="0" width={AGORA - 14} height="100%" className="fundo-clave" />
      <Glifo d={GLIFOS[clave]} x={4} y={clave === 'sol' ? y(fundo) : y(fundo) - 4.2 * S} />
      <text x={clave === 'sol' ? 17 : 14} y={y(fundo) + (clave === 'sol' ? 32 : 16)} fontSize="11" fontWeight="800" textAnchor="middle" fill="currentColor">8</text>
      <path d={`M${AGORA} 0V2000`} className="linha-agora-pauta" />
    </svg>
  )
}


/** Desenho do acorde no braço: cordas na vertical, da mais grave à esquerda. */
function Diagrama({ casas, nome }: { casas: number[]; nome: string }) {
  const presas = casas.filter((c) => c > 0), n = casas.length
  const base = presas.length && Math.max(...presas) > 4 ? Math.min(...presas) : 1
  const X = (i: number) => 12 + i * (52 / Math.max(1, n - 1)), Y = (k: number) => 18 + k * 13
  return (
    <figure className="diagrama">
      <svg viewBox="0 0 76 88" role="img" aria-label={`${nome}: ${casas.map((c) => (c < 0 ? 'x' : c)).join(' ')}`}>
        <path d={`M${X(0)} ${Y(0)}H${X(n - 1)}`} strokeWidth={base === 1 ? 3 : 1} />
        {[1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${X(0)} ${Y(k)}H${X(n - 1)}`} />)}
        {casas.map((_, i) => <path key={i} d={`M${X(i)} ${Y(0)}V${Y(5)}`} />)}
        {casas.map((c, i) => c < 0 ? <text key={i} x={X(i)} y={11} className="abafa">×</text>
          : c === 0 ? <circle key={i} cx={X(i)} cy={8} r={3} className="solta" />
          : <circle key={i} cx={X(i)} cy={Y(c - base) + 6.5} r={4.6} className="dedo" />)}
        {base > 1 && <text x={X(n - 1) + 6} y={Y(0) + 10} className="casa-base">{base}</text>}
      </svg>
      <figcaption>{nome}</figcaption>
    </figure>
  )
}

/** O acorde ou a nota da vez, e o que vem depois. */
function Agora({ alvo, prox, tab }: { alvo?: Alvo; prox?: Alvo; tab: Tab }) {
  if (!alvo) return null
  const notas = alvo.nome ?? [...new Set(alvo.midis.map((m) => nomesDa(notaEscrita(m + 12, tab.bemois))[0]))].join(' + ')
  return (
    <div className="agora-acorde">
      {alvo.desenho && alvo.nome ? <Diagrama casas={alvo.desenho} nome={alvo.nome} />
        : alvo.desenho ? <span className="onde-tocar">{alvo.desenho.map((c, i) => c >= 0 && <span key={i}>Corda <b>{tab.afinacao[i]}</b>, casa <b>{c}</b></span>)}</span>
        : <strong className="nota-grande">{notas}</strong>}
      <div><small>Agora</small><strong>{notas}</strong>{prox && <><small>Depois</small><span>{prox.nome ?? [...new Set(prox.midis.map((m) => nomesDa(notaEscrita(m + 12, tab.bemois))[0]))].join(' + ')}</span></>}</div>
    </div>
  )
}

/** Letra com os acordes por cima, como na cifra impressa. O acorde da vez fica marcado. */
function Cifra({ tab, linha, atual, vai }: { tab: Tab; linha: Linha; atual: number; vai: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const alvo = linha.alvos[atual]
  useEffect(() => { ref.current?.querySelector('.linha-cifra.atual')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [alvo?.linha])
  let i = 0
  return (
    <div className="cifra" ref={ref}>
      {tab.cifra.map((l, li) => (
        <div key={li} className={`linha-cifra${alvo?.linha === li ? ' atual' : ''}`}>
          {l.secao && <p className="secao-cifra">{l.secao}</p>}
          <div className="acordes-cifra" style={{ width: `${Math.max(l.letra.length, ...l.acordes.map((a) => a.col + a.nome.length)) + 1}ch` }}>
            {l.acordes.map((a, k) => {
              const n = linha.alvos[i]?.linha === li && linha.alvos[i]?.k === k ? i++ : -1
              return <button key={k} type="button" style={{ left: `${a.col}ch` }} className={n === atual ? 'atual' : n >= 0 && n < atual ? 'passou' : ''} onClick={() => n >= 0 && vai(n)}>{a.nome}</button>
            })}
          </div>
          {l.letra && <p className="letra">{l.letra}</p>}
        </div>
      ))}
    </div>
  )
}

type Modo = 'acompanha' | 'espera'
type Mic = 'desligado' | 'pedindo' | 'ligado' | 'negado'
interface Resumo { certas: number; vistas: number; xp: number; palhetas: number }

/** Vídeo do YouTube que acompanha a música: link e onde ela começa no vídeo. */
function useVideo(guardada: Guardada, muda: (g: Guardada) => void) {
  const [video, setVideo] = useState<Video | undefined>(guardada.video)
  const [estado, setEstado] = useState<'sem' | 'carrega' | 'pronto' | 'erro'>(guardada.video ? 'carrega' : 'sem')
  const yt = useRef<Player | null>(null), caixa = useRef<HTMLDivElement>(null), inicio = useRef(0), primeiro = useRef(true)
  inicio.current = video?.inicio ?? 0
  useEffect(() => {
    if (primeiro.current) { primeiro.current = false; return }
    const { video: _, ...resto } = guardada
    muda(video ? { ...resto, video } : resto)
  }, [video])
  useEffect(() => {
    const id = video ? lerLink(video.link)?.video : undefined
    if (!id || !caixa.current) { setEstado(video ? 'erro' : 'sem'); return }
    let vivo = true, pl: Player | null = null
    const el = document.createElement('div')
    caixa.current.append(el)
    setEstado('carrega')
    carregaYT().then((YT) => {
      if (!vivo) return
      pl = new YT.Player(el, {
        width: '100%', height: '100%', videoId: id, playerVars: { playsinline: 1, rel: 0 },
        events: { onReady: (e) => { yt.current = e.target; setEstado('pronto') }, onError: () => setEstado('erro') },
      })
    }, () => { if (vivo) setEstado('erro') })
    return () => { vivo = false; yt.current = null; try { pl?.destroy() } catch { /* já foi */ } el.remove() }
  }, [video?.link])
  return { video, setVideo, estado, yt, caixa, inicio }
}

interface PropsLeitor {
  tab: Tab; guardada: Guardada; muda: (g: Guardada) => void; editar: () => void; trocar: () => void; aoSair: () => void
  p: Progresso; hoje: number; amigos: Cartao[]; aoTocar: (certas: number) => { xp: number; palhetas: number }
}
function Leitor({ tab, guardada, muda, editar, trocar, aoSair, p, hoje, amigos, aoTocar }: PropsLeitor) {
  const temTab = tab.notas.length > 0, temCifra = tab.cifra.length > 0
  const [vista, setVista] = useState<'tab' | 'cifra'>(temTab ? 'tab' : 'cifra')
  const [modo, setModo] = useState<Modo>('acompanha')
  const linha = useMemo(() => (vista === 'tab' ? linhaDaTab(tab) : linhaDaCifra(tab)), [vista, tab])
  const [pos, setPos] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [vel, setVel] = useState(2)
  const [bpm, setBpm] = useState(80)
  const [metronomo, setMetronomo] = useState(false)
  const [somApp, setSomApp] = useState(true)
  const [mic, setMic] = useState<Mic>('desligado')
  const [alvoEspera, setAlvo] = useState(0)
  const alvoRef = useRef(0)
  const setAlvoEspera = (i: number) => { alvoRef.current = i; setAlvo(i) }
  const [placar, setPlacar] = useState({ certas: 0, vistas: 0 })
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const roda = useRef<{ quadro: number; fecha: () => void } | null>(null)
  const posAtual = useRef(0), ouvido = useRef<Ouvido | null>(null), pendente = useRef(0), contagem = useRef({ certas: 0, vistas: 0 })
  const avisa = useRef(aoTocar)
  avisa.current = aoTocar
  const [escritas] = useState(() => tab.notas.map((n) => notaEscrita(n.midi + 12, tab.bemois)))
  const porSeg = vista === 'tab' ? (tab.colunasPorSeg ?? COLUNAS_POR_SEG) * VELOCIDADES[vel] : bpm / 60
  // Com vídeo, o relógio é o do vídeo: `baseSeg` é quantas colunas (ou tempos) passam por segundo de vídeo
  const vd = useVideo(guardada, muda)
  const usaVideo = vd.estado === 'pronto' && !!vd.video
  const baseSeg = vista === 'tab' ? tab.colunasPorSeg ?? COLUNAS_POR_SEG : bpm / 60
  const tempoDe = (t: number) => vd.inicio.current + t / baseSeg
  const unidadeDe = (seg: number) => (seg - vd.inicio.current) * baseSeg
  const [link, setLink] = useState('')
  const [erroLink, setErroLink] = useState(false)
  const [fazendoPdf, setFazendoPdf] = useState(false)

  const conta = (certa: boolean) => {
    const c = contagem.current
    contagem.current = { certas: c.certas + (certa ? 1 : 0), vistas: c.vistas + 1 }
    if (certa) pendente.current++
    setPlacar(contagem.current)
  }
  /** Guarda as notas certas que ainda não foram somadas no progresso. */
  const guarda = () => {
    const n = pendente.current
    pendente.current = 0
    return n > 0 ? avisa.current(n) : { xp: 0, palhetas: 0 }
  }
  const terminou = () => {
    const { certas, vistas } = contagem.current
    if (vistas) setResumo({ certas, vistas, ...guarda() })
    contagem.current = { certas: 0, vistas: 0 }
    setPlacar(contagem.current)
  }

  const pausa = () => {
    if (!roda.current) return
    cancelAnimationFrame(roda.current.quadro); roda.current.fecha(); roda.current = null
    setTocando(false)
  }
  const vai = (x: number) => { posAtual.current = x; setPos(x) }

  /** Modo acompanhar: o app toca no tempo; com microfone, confere o que você toca junto. */
  const toca = (de: number, op = { porSeg, metronomo, somApp }) => {
    pausa(); para()
    if (de >= linha.fim) de = 0
    const v = usaVideo ? vd.yt.current : null
    const c = contexto(), saida = v ? null : palco(), ps = op.porSeg
    if (v) { v.setPlaybackRate(ps / baseSeg); v.seekTo(tempoDe(de), true); v.playVideo() }
    posAtual.current = de
    const t0 = c.currentTime + 0.15, timbre = tab.cordas <= 5 ? 'baixo' as const : 'corda' as const
    let s = linha.sons.findIndex((x) => x.t >= de), b = linha.batidas.findIndex((x) => x.t >= de - 0.01), j = linha.alvos.findIndex((a) => a.t >= de)
    if (s < 0) s = linha.sons.length
    if (b < 0) b = linha.batidas.length
    if (j < 0) j = linha.alvos.length
    const quadros = new Map<number, number>(), certos = new Set<number>()
    const quando = (t: number) => t0 + (t - de) / ps
    const fimDe = (k: number) => (vista === 'cifra' ? linha.alvos[k + 1]?.t ?? linha.fim : linha.alvos[k].t + 0.35 * ps)
    const quadro = () => {
      const agora = c.currentTime
      // Agenda o próximo meio segundo (com vídeo, o som é o dele)
      while (saida && s < linha.sons.length && quando(linha.sons[s].t) < agora + 0.5) {
        const x = linha.sons[s++]
        if (op.somApp) saida.toca(quando(x.t) + (x.atraso ?? 0), { midi: x.midi, em: 0, dura: Math.min(Math.max(x.dura / ps, 0.15), 2.4), timbre, forca: x.forca })
      }
      while (saida && b < linha.batidas.length && quando(linha.batidas[b].t) < agora + 0.5) {
        const x = linha.batidas[b++]
        if (op.metronomo) saida.toca(quando(x.t), { midi: x.forte ? 96 : 91, em: 0, dura: 0.05, timbre: 'clique', forca: x.forte ? 0.9 : 0.5 })
      }
      const pos = v ? (v.getPlayerState() === 1 ? Math.max(0, unidadeDe(v.getCurrentTime())) : posAtual.current) : de + Math.max(0, agora - (c.outputLatency || 0) - t0) * ps
      // Confere o que soou na janela de cada alvo
      const o = ouvido.current?.le()
      if (o) {
        while (j < linha.alvos.length && pos > fimDe(j)) conta(certos.has(j++))
        for (let k = j; k < linha.alvos.length && linha.alvos[k].t - pos < 0.12 * ps; k++) {
          if (certos.has(k)) continue
          if (o.forca > o.piso && confere(o.croma, linha.alvos[k].midis)) {
            quadros.set(k, (quadros.get(k) ?? 0) + 1)
            if (quadros.get(k)! >= 2) certos.add(k)
          }
        }
      }
      posAtual.current = pos; setPos(pos)
      if (pos > linha.fim + 2 || v?.getPlayerState() === 0) {
        pausa(); vai(linha.fim)
        if (o) { while (j < linha.alvos.length) conta(certos.has(j++)) }
        terminou()
        return
      }
      roda.current!.quadro = requestAnimationFrame(quadro)
    }
    roda.current = { quadro: requestAnimationFrame(quadro), fecha: () => { saida?.fecha(); try { v?.pauseVideo() } catch { /* saiu */ } } }
    setTocando(true)
  }

  /** Modo esperar: fica parado no alvo até o microfone ouvir; aí anda. */
  useEffect(() => {
    if (modo !== 'espera' || mic !== 'ligado') return
    const juiz = new Juiz()
    let quadro = 0
    const passo = () => {
      quadro = requestAnimationFrame(passo)
      const i = alvoRef.current, a = linha.alvos[i]
      if (!a || !ouvido.current) return
      // Com vídeo: ele toca até a próxima nota e para lá. Enquanto toca, não ouve (ouviria o vídeo, não você)
      const v = comVideo.current ? vd.yt.current : null
      if (v?.getPlayerState() === 1) {
        if (v.getCurrentTime() >= tempoDe(a.t) - 0.04) v.pauseVideo()
        posAtual.current = Math.max(0, unidadeDe(v.getCurrentTime())); setPos(posAtual.current)
        return
      }
      const o = ouvido.current.le()
      if (juiz.quadro(o.croma, o.forca, a.midis, o.piso)) {
        conta(true)
        setAlvoEspera(i + 1)
        if (i + 1 >= linha.alvos.length) { terminou(); return }
        v?.playVideo()
      }
      // A pista desliza até o alvo
      const meta = linha.alvos[alvoRef.current].t
      posAtual.current += (meta - posAtual.current) * 0.25
      setPos(posAtual.current)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [modo, mic, linha, baseSeg])
  const comVideo = useRef(false)
  comVideo.current = usaVideo
  /** Com vídeo no modo esperar, deixa o vídeo parado na nota da vez. */
  const videoNa = (i: number) => {
    const v = usaVideo ? vd.yt.current : null, a = linha.alvos[i]
    if (v && a) { v.setPlaybackRate(1); v.seekTo(tempoDe(a.t), true); v.pauseVideo() }
  }

  const ligaMic = async () => {
    setMic('pedindo')
    try {
      ouvido.current = await abreOuvido(tab.cordas <= 5)
      setMic('ligado')
      // Tocando junto, o som do app atrapalharia ouvir você (a não ser com fone)
      if (modo === 'acompanha') { setSomApp(false); if (roda.current) toca(posAtual.current, { porSeg, metronomo, somApp: false }) }
    } catch { setMic('negado') }
  }
  const desligaMic = () => { ouvido.current?.fecha(); ouvido.current = null; setMic('desligado') }

  const trocaModo = (m: Modo) => {
    if (m === modo) return
    pausa(); para(); terminou(); setResumo(null)
    setModo(m)
    const i = Math.max(0, alvoEm(linha.alvos, posAtual.current))
    setAlvoEspera(i); vai(linha.alvos[i]?.t ?? 0)
    if (m === 'espera') videoNa(i)
    if (m === 'espera' && mic === 'desligado') void ligaMic()
  }
  const trocaVista = (v: 'tab' | 'cifra') => { pausa(); para(); terminou(); setResumo(null); setVista(v); vai(0); setAlvoEspera(0) }
  const pulaPara = (i: number) => { setAlvoEspera(i); vai(linha.alvos[i]?.t ?? 0); videoNa(i) }
  const usaLink = (e: React.FormEvent) => {
    e.preventDefault()
    if (!lerLink(link)) return setErroLink(true)
    pausa(); vd.setVideo({ link: link.trim(), inicio: 0 }); setLink(''); setErroLink(false); setSomApp(false); setMetronomo(false)
  }
  /** O que está no vídeo agora é a primeira nota. */
  const marcaAqui = () => {
    const v = vd.yt.current
    if (!v || !vd.video) return
    vd.setVideo({ ...vd.video, inicio: Math.max(0, Math.round((v.getCurrentTime() - (linha.alvos[0]?.t ?? 0) / baseSeg) * 10) / 10) })
  }
  const ajustaInicio = (d: number) => vd.video && vd.setVideo({ ...vd.video, inicio: Math.max(0, Math.round((vd.video.inicio + d) * 10) / 10) })
  const pdf = async () => {
    setFazendoPdf(true)
    try {
      const folhas = [...(tab.notas.length ? folhasDaPeca(guardada.peca ?? tabParaPeca(tab)) : []), ...(tab.cifra.length ? folhasDaCifra(tab) : [])]
      baixa(await pdfDasFolhas(folhas, tab.titulo), nomeDeArquivo(tab.titulo, 'pdf'))
    } catch { /* o botão volta; o navegador não deixou */ }
    setFazendoPdf(false)
  }

  useEffect(() => {
    const some = () => { if (document.hidden) pausa() }
    document.addEventListener('visibilitychange', some)
    return () => { document.removeEventListener('visibilitychange', some); pausa(); ouvido.current?.fecha(); guarda() }
  }, [])

  const ouveAlvo = (a?: Alvo) => {
    if (!a) return
    const c = contexto(), saida = palco(), t = c.currentTime + 0.05
    a.midis.forEach((midi, k) => saida.toca(t + k * 0.03, { midi, em: 0, dura: 1.4, timbre: tab.cordas <= 5 ? 'baixo' : 'corda', forca: 0.8 }))
  }

  const espera = modo === 'espera'
  const atual = espera ? alvoEspera : alvoEm(linha.alvos, pos)
  const alvo = linha.alvos[Math.max(0, atual)], prox = linha.alvos[Math.max(0, atual) + 1]
  const secao = vista === 'tab' ? tab.secoes.findLast((s) => s.de <= pos + 0.5)?.nome : tab.cifra.slice(0, (alvo?.linha ?? 0) + 1).findLast((l) => l.secao)?.secao
  const visiveis = vista === 'tab' ? tab.notas.filter((n) => n.t > pos - 4 && n.t < pos + 40) : []
  const perto = (t: number) => (espera ? alvo?.t === t : Math.abs(t - pos) < 1)
  const fim = !espera && pos >= linha.fim
  const unicos = [...new Map(linha.alvos.filter((a) => a.nome && a.desenho).map((a) => [a.nome, a])).values()]
  const ranking = rankingTabs([meuCartao(p, hoje), ...amigos], hoje).map((c) => ({ id: c.id, nome: c.nome, valor: c.tabs ?? 0 }))

  return (
    <main className="tab-leitor">
      <div className="licao-topo">
        <button className="so-icone" onClick={aoSair} aria-label="Sair da tablatura"><Icone nome="fechar" /></button>
        <div className="tab-titulo"><h1>{tab.titulo}</h1><p aria-live="polite">{secao}</p></div>
      </div>
      <div className="tab-acoes">
        <button type="button" className="secundario" onClick={() => { pausa(); editar() }}>Editar</button>
        <button type="button" className="secundario" disabled={fazendoPdf} onClick={() => void pdf()}>{fazendoPdf ? 'Fazendo PDF…' : 'Baixar PDF'}</button>
      </div>

      <div className="alternar" role="group" aria-label="Modo">
        <button type="button" aria-pressed={!espera} onClick={() => trocaModo('acompanha')}>Acompanhar<small>A música anda sozinha</small></button>
        <button type="button" aria-pressed={espera} onClick={() => trocaModo('espera')}>Esperar por mim<small>Só anda quando você toca</small></button>
      </div>
      {temTab && temCifra && (
        <div className="tab-secoes" role="group" aria-label="Ver">
          <button type="button" aria-pressed={vista === 'tab'} onClick={() => trocaVista('tab')}>Tablatura</button>
          <button type="button" aria-pressed={vista === 'cifra'} onClick={() => trocaVista('cifra')}>Cifra</button>
        </div>
      )}

      {vista === 'tab' ? <>
        <div className="nomes-tab" aria-hidden="true">
          {linha.alvos.map((a, i) => a.nome && a.t > pos - 4 && a.t < pos + 40 && (
            <span key={i} className={perto(a.t) ? 'agora' : a.t < pos - 1 ? 'passou' : ''} style={{ transform: `translateX(${AGORA + (a.t - pos) * PX}px)` }}>{a.nome}</span>
          ))}
        </div>
        <div className="estrada" style={{ height: tab.cordas * ALTURA }} aria-hidden="true">
          {tab.afinacao.map((l, c) => (
            <div key={c} className={`corda-tab c${c}`} style={{ top: (tab.cordas - 1 - c) * ALTURA, height: ALTURA }}><b>{l}</b></div>
          ))}
          <div className="linha-agora" style={{ left: AGORA }} />
          {visiveis.map((n) => {
            const agora = perto(n.t)
            return (
              <span key={`${n.t}-${n.corda}`} className={`nota-tab c${n.corda}${agora ? ' agora' : ''}${n.t < pos - 1 ? ' passou' : ''}`}
                style={{ transform: `translate(${AGORA + (n.t - pos) * PX}px, ${(tab.cordas - 1 - n.corda) * ALTURA + ALTURA / 2}px)${agora ? ' scale(1.3)' : ''}` }}>{n.casa}</span>
            )
          })}
        </div>
      </> : <Cifra tab={tab} linha={linha} atual={atual} vai={(i) => (espera ? pulaPara(i) : (vai(linha.alvos[i].t), roda.current && toca(linha.alvos[i].t)))} />}

      {(atual >= 0 || espera) && <Agora alvo={alvo} prox={prox} tab={tab} />}
      {vista === 'tab' && <PautaCorrida tab={tab} escritas={escritas} pos={pos} perto={perto} />}

      {espera ? <>
        {mic === 'ligado' && alvoEspera < linha.alvos.length && <p className="ouvindo" aria-live="polite"><span className="ponto-vivo" />Ouvindo… toque {alvo?.nome ?? 'a nota'} no seu instrumento</p>}
        {mic === 'pedindo' && <p className="apoio">Pedindo o microfone…</p>}
        {mic === 'negado' && <p className="aviso" role="alert">Sem o microfone o app não ouve você. Libere o microfone para este site nas configurações do navegador, ou use Pular para andar.</p>}
        {mic === 'desligado' && <button className="principal" onClick={() => void ligaMic()}>Ligar o microfone</button>}
        <div className="controles-espera">
          <button className="secundario" onClick={() => pulaPara(Math.max(0, alvoEspera - 1))} disabled={alvoEspera === 0}>Voltar</button>
          <button className="secundario" onClick={() => ouveAlvo(alvo)}>Ouvir</button>
          <button className="secundario" onClick={() => { conta(false); const i = alvoEspera + 1; if (i >= linha.alvos.length) { setAlvoEspera(i); terminou() } else pulaPara(i) }}>Pular</button>
        </div>
      </> : <>
        {vista === 'tab' && <input type="range" className="tab-tempo" min={0} max={tab.fim} step={1} value={Math.min(pos, tab.fim)} aria-label="Ponto da música" onChange={(e) => { const x = Number(e.target.value); vai(x); if (roda.current) toca(x) }} />}
        {vista === 'tab' && tab.secoes.length > 1 && (
          <div className="tab-secoes" role="group" aria-label="Ir para a parte">
            {tab.secoes.map((s, i) => <button key={i} type="button" aria-pressed={s.nome === secao} onClick={() => { vai(s.de); if (roda.current) toca(s.de) }}>{s.nome}</button>)}
          </div>
        )}
        <button className="principal" onClick={() => (tocando ? pausa() : toca(fim ? 0 : posAtual.current))}>{tocando ? 'Pausar' : fim ? 'Tocar de novo' : pos > 0 ? 'Continuar' : 'Tocar'}</button>
        {vista === 'tab' ? (
          <div className="alternar quatro" role="group" aria-label="Velocidade">
            {VELOCIDADES.map((v, i) => <button key={v} type="button" aria-pressed={vel === i} onClick={() => { setVel(i); if (tocando) toca(posAtual.current, { porSeg: (tab.colunasPorSeg ?? COLUNAS_POR_SEG) * v, metronomo, somApp }) }}>{v * 100}%</button>)}
          </div>
        ) : (
          <div className="andamento" role="group" aria-label="Andamento">
            <button type="button" className="passo-bpm" aria-label="Mais devagar" onClick={() => { const b = Math.max(40, bpm - 10); setBpm(b); if (tocando) toca(posAtual.current, { porSeg: b / 60, metronomo, somApp }) }}>−</button>
            <span><strong>{bpm}</strong> batidas por minuto</span>
            <button type="button" className="passo-bpm" aria-label="Mais rápido" onClick={() => { const b = Math.min(180, bpm + 10); setBpm(b); if (tocando) toca(posAtual.current, { porSeg: b / 60, metronomo, somApp }) }}>+</button>
          </div>
        )}
        {!usaVideo && <><label className="chave"><span>Metrônomo</span><input type="checkbox" role="switch" checked={metronomo} onChange={(e) => { setMetronomo(e.target.checked); if (tocando) toca(posAtual.current, { porSeg, metronomo: e.target.checked, somApp }) }} /></label>
        <label className="chave"><span>Som da música</span><input type="checkbox" role="switch" checked={somApp} onChange={(e) => { setSomApp(e.target.checked); if (tocando) toca(posAtual.current, { porSeg, metronomo, somApp: e.target.checked }) }} /></label></>}
        <label className="chave"><span>Ouvir meu instrumento<small>Conta as notas certas para o ranking</small></span><input type="checkbox" role="switch" checked={mic === 'ligado'} disabled={mic === 'pedindo'} onChange={(e) => (e.target.checked ? void ligaMic() : desligaMic())} /></label>
        {mic === 'ligado' && (somApp || usaVideo) && <p className="apoio">Com o som da música ligado, use fone: senão o microfone ouve o app em vez de você.</p>}
        {mic === 'negado' && <p className="aviso" role="alert">Não consegui usar o microfone. Libere para este site nas configurações do navegador.</p>}
      </>}

      <details className="video-yt" open={!!vd.video}>
        <summary>{vd.video ? 'Vídeo do YouTube' : 'Tocar junto com um vídeo do YouTube'}</summary>
        {!vd.video ? <>
          <form className="link-yt" onSubmit={usaLink}>
            <input type="url" inputMode="url" placeholder="Cole o link do vídeo" value={link} aria-label="Link do YouTube" aria-invalid={erroLink} onChange={(e) => { setLink(e.target.value); setErroLink(false) }} />
            <button className="secundario">Usar</button>
          </form>
          {erroLink && <p className="aviso" role="alert">Esse link não é de um vídeo do YouTube.</p>}
          <p className="apoio">O vídeo toca pelo próprio YouTube (o app não baixa o áudio). A tab anda junto com ele.</p>
        </> : <>
          <div className="tocador-video" ref={vd.caixa} />
          {vd.estado === 'erro' && <p className="aviso" role="alert">Esse vídeo não toca aqui: pode ter saído do ar ou só tocar no próprio YouTube.</p>}
          <div className="ajuste-inicio">
            <p>A primeira nota está em <strong>{mostraTempo(vd.video.inicio + (linha.alvos[0]?.t ?? 0) / baseSeg)}</strong> do vídeo</p>
            <div role="group" aria-label="Ajustar o começo">
              {[-1, -0.1, 0.1, 1].map((d) => <button key={d} type="button" onClick={() => ajustaInicio(d)}>{d > 0 ? '+' : '−'}{Math.abs(d).toLocaleString('pt-BR')}s</button>)}
            </div>
            <button type="button" className="secundario" disabled={vd.estado !== 'pronto'} onClick={marcaAqui}>A primeira nota é agora</button>
          </div>
          <p className="apoio">Toque o vídeo até a primeira nota, pause e aperte o botão. No Acompanhar, a tab anda com o vídeo{vista === 'tab' && !tab.colunasPorSeg ? ' (tab de texto não tem ritmo exato: o vídeo pode se adiantar; ajuste a velocidade)' : ''}. No Esperar, o vídeo para em cada nota até você tocar.</p>
          <button type="button" className="texto" onClick={() => { pausa(); vd.setVideo(undefined) }}>Tirar o vídeo</button>
        </>}
      </details>

      {(placar.vistas > 0 || (mic === 'ligado')) && <p className="placar-tab" aria-live="polite"><Icone nome="certo" />{plural(placar.certas, 'certa', 'certas')} de {placar.vistas}</p>}

      {unicos.length > 0 && (
        <details className="acordes-musica" open={vista === 'cifra'}>
          <summary>Acordes {vista === 'tab' ? 'da tablatura' : 'da música'} ({unicos.length})</summary>
          <div>{unicos.map((a) => <button key={a.nome} type="button" onClick={() => ouveAlvo(a)} aria-label={`Ouvir ${a.nome}`}><Diagrama casas={a.desenho!} nome={a.nome!} /></button>)}</div>
        </details>
      )}
      <p className="apoio">{vista === 'tab'
        ? 'Cada número é a casa para apertar naquela corda; 0 é a corda solta. Embaixo, a mesma nota na partitura: o 8 na clave quer dizer que o instrumento soa uma oitava abaixo do escrito. A tablatura não diz o ritmo exato: o app segue o espaço entre os números.'
        : 'Cada acorde dura um compasso de quatro tempos. Os desenhos mostram onde apertar: × é corda que não toca, bolinha vazia é corda solta.'}</p>
      <button className="texto" onClick={() => { pausa(); trocar() }}>Abrir outra tablatura</button>

      {resumo && (
        <Folha titulo={resumo.certas ? 'Mandou bem!' : 'Fim da música'} aoFechar={() => setResumo(null)}>
          <ul className="numeros">
            <li><Icone nome="certo" /><strong>{resumo.certas}/{resumo.vistas}</strong>certas</li>
            <li><Icone nome="raio" /><strong>+{resumo.xp}</strong>XP</li>
            {resumo.palhetas > 0 && <li><Icone nome="palheta" /><strong>+{resumo.palhetas}</strong>palhetas</li>}
          </ul>
          {!resumo.certas && <p>Para valer pontos, deixe o microfone ligado e toque junto.</p>}
          <Podio eu={p.id} unidade="notas" lista={ranking} />
          <button className="principal" onClick={() => { setResumo(null); if (espera) pulaPara(0); else toca(0) }}>Tocar de novo</button>
          <button className="secundario" onClick={() => setResumo(null)}>Fechar</button>
        </Folha>
      )}
    </main>
  )
}

interface Props { p: Progresso; hoje: number; amigos: Cartao[]; aoTocar: (certas: number) => { xp: number; palhetas: number }; aoSair: () => void }
type Tela = { tipo: 'abrir'; texto?: Guardada } | { tipo: 'ler'; g: Guardada } | { tipo: 'editar'; g: Guardada }
export function Tablatura({ aoSair, ...resto }: Props) {
  const [lista, setLista] = useState(leBiblioteca)
  const [tela, setTela] = useState<Tela>({ tipo: 'abrir' })
  const [vez, setVez] = useState(0)
  const tab = useMemo(() => (tela.tipo === 'ler' ? tabDe(tela.g) : null), [tela])
  const salva = (g: Guardada) => setLista(guarda(g))
  const abre = (g: Guardada) => { salva(g); setTela({ tipo: 'ler', g }); setVez((n) => n + 1); scrollTo(0, 0) }
  const novo = (titulo: string, extra: Partial<Guardada>): Guardada => ({ id: novoIdMusica(), titulo, peca: { ...novaPeca(), titulo }, em: Date.now(), ...extra })
  const edita = (g: Guardada) => {
    scrollTo(0, 0)
    if (g.peca) return setTela({ tipo: 'editar', g })
    const t = tabDe(g)
    // Tab de texto vira peça (cópia nova); cifra se edita como texto
    if (t?.notas.length) {
      const titulo = `${g.titulo} (editada)`, e = novo(titulo, { peca: { ...tabParaPeca(t), titulo }, ...(g.video ? { video: g.video } : {}) })
      salva(e); setTela({ tipo: 'editar', g: e })
    } else setTela({ tipo: 'abrir', texto: g })
  }
  if (tela.tipo === 'editar') return <Editor key={tela.g.id} inicial={tela.g} salva={salva} toca={abre} aoSair={() => setTela({ tipo: 'abrir' })} />
  if (tela.tipo === 'ler' && tab) return <Leitor key={vez} tab={tab} guardada={tela.g} muda={salva} editar={() => edita(tela.g)} trocar={() => setTela({ tipo: 'abrir' })} aoSair={aoSair} {...resto} />
  return <Abrir key={tela.tipo === 'abrir' ? tela.texto?.id ?? '' : ''} lista={lista} abre={abre} apaga={(id) => setLista(tira(id))} aoSair={aoSair} textoInicial={tela.tipo === 'abrir' ? tela.texto : undefined}
    cria={() => { const g = novo('Minha música', {}); salva(g); setTela({ tipo: 'editar', g }); scrollTo(0, 0) }} />
}
