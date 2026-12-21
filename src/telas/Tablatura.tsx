import { useEffect, useRef, useState } from 'react'
import { textoDoPdf } from '../lePdf'
import { Icone } from '../pecas'
import { contexto, palco, para } from '../som'
import { EXEMPLO, leTablatura, tituloDoArquivo, type Tablatura as Tab } from '../tablatura'

const GUARDA = 'note-tablatura' // a última aberta, só neste aparelho
const COLUNAS_POR_SEG = 8
const VELOCIDADES = [0.5, 0.75, 1, 1.25]
const PX = 18 // largura de uma coluna da tablatura na tela
const AGORA = 56 // onde fica a linha do agora
const ALTURA = 42 // altura de cada corda

interface Guardada { titulo: string; texto: string }
const leGuardada = (): Guardada | null => { try { return JSON.parse(localStorage.getItem(GUARDA) ?? 'null') } catch { return null } }

function Abrir({ abre, aoSair }: { abre: (t: Tab) => void; aoSair: () => void }) {
  const [colado, setColado] = useState('')
  const [erro, setErro] = useState('')
  const [lendo, setLendo] = useState(false)
  const [guardada] = useState(leGuardada)
  const usa = (texto: string, titulo: string) => {
    const t = leTablatura(texto, titulo)
    if (!t) return setErro('Não achei tablatura aqui. Ela precisa ter linhas como E|---3---|, uma para cada corda.')
    try { localStorage.setItem(GUARDA, JSON.stringify({ titulo, texto })) } catch { /* modo privado */ }
    abre(t)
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
      <div className="licao-topo"><button className="so-icone" onClick={aoSair} aria-label="Sair da tablatura"><Icone nome="fechar" /></button><h1>Tablatura</h1></div>
      <p>Abra uma tablatura em PDF ou texto, como as do Cifra Club. O app toca sozinho e mostra cada nota chegando na corda certa.</p>
      {guardada && <button className="revisar claro" onClick={() => usa(guardada.texto, guardada.titulo)}><Icone nome="nota" /><span><strong>Continuar</strong>{guardada.titulo}</span></button>}
      <label className={`principal arquivo${lendo ? ' lendo' : ''}`}>
        {lendo ? 'Lendo...' : 'Abrir arquivo'}
        <input type="file" accept=".pdf,.txt,application/pdf,text/plain" disabled={lendo} onChange={(e) => { void arquivo(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      <label className="campo">Ou cole a tablatura aqui
        <textarea rows={7} value={colado} spellCheck={false} placeholder={'E|-------------|\nB|-------------|\nG|-------------|\nD|-----2h3-----|\nA|---3-----5---|\nE|-0-----------|'} onChange={(e) => setColado(e.target.value)} />
      </label>
      <button className="secundario" disabled={!colado.trim()} onClick={() => usa(colado, 'Tablatura colada')}>Tocar o texto colado</button>
      {erro && <p className="aviso" role="alert">{erro}</p>}
      <button className="texto" onClick={() => usa(EXEMPLO, 'Brilha, brilha, estrelinha')}>Experimentar com um exemplo</button>
      <p className="apoio">O arquivo é lido só neste aparelho: nada é enviado.</p>
    </main>
  )
}

function Leitor({ tab, trocar, aoSair }: { tab: Tab; trocar: () => void; aoSair: () => void }) {
  const [pos, setPos] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [vel, setVel] = useState(1)
  const roda = useRef<{ quadro: number; fecha: () => void } | null>(null)
  const posAtual = useRef(0)
  // Cada nota soa até a próxima da mesma corda
  const [duras] = useState(() => tab.notas.map((n, i) => {
    const prox = tab.notas.slice(i + 1).find((m) => m.corda === n.corda)
    return prox ? prox.t - n.t : 12
  }))

  const pausa = () => {
    if (!roda.current) return
    cancelAnimationFrame(roda.current.quadro); roda.current.fecha(); roda.current = null
    setTocando(false)
  }
  const toca = (de: number, v = vel) => {
    pausa(); para()
    if (de >= tab.fim) de = 0
    const c = contexto(), saida = palco(), cps = COLUNAS_POR_SEG * VELOCIDADES[v]
    const t0 = c.currentTime + 0.15, timbre = tab.cordas <= 5 ? 'baixo' as const : 'corda' as const
    let prox = tab.notas.findIndex((n) => n.t >= de)
    if (prox < 0) prox = tab.notas.length
    const quadro = () => {
      const agora = c.currentTime
      // Agenda o que vai soar no próximo meio segundo
      while (prox < tab.notas.length && t0 + (tab.notas[prox].t - de) / cps < agora + 0.5) {
        const n = tab.notas[prox]
        saida.toca(t0 + (n.t - de) / cps, { midi: n.midi, em: 0, dura: Math.min(Math.max(duras[prox] / cps, 0.15), 1.6), timbre, forca: n.liga ? 0.55 : 0.9 })
        prox++
      }
      const p = de + Math.max(0, agora - (c.outputLatency || 0) - t0) * cps
      posAtual.current = p; setPos(p)
      if (p > tab.fim + 2) { pausa(); posAtual.current = tab.fim; setPos(tab.fim); return }
      roda.current!.quadro = requestAnimationFrame(quadro)
    }
    roda.current = { quadro: requestAnimationFrame(quadro), fecha: saida.fecha }
    setTocando(true)
  }
  const vai = (p: number) => { posAtual.current = p; setPos(p); if (roda.current) toca(p) }

  useEffect(() => {
    const some = () => { if (document.hidden) pausa() }
    document.addEventListener('visibilitychange', some)
    return () => { document.removeEventListener('visibilitychange', some); pausa() }
  }, [])

  const secao = tab.secoes.findLast((s) => s.de <= pos + 0.5)
  const visiveis = tab.notas.filter((n) => n.t > pos - 4 && n.t < pos + 40)
  const fim = pos >= tab.fim
  return (
    <main className="tab-leitor">
      <div className="licao-topo">
        <button className="so-icone" onClick={aoSair} aria-label="Sair da tablatura"><Icone nome="fechar" /></button>
        <div className="tab-titulo"><h1>{tab.titulo}</h1><p aria-live="polite">{secao?.nome}</p></div>
      </div>
      <div className="estrada" style={{ height: tab.cordas * ALTURA }} aria-hidden="true">
        {tab.afinacao.map((l, c) => (
          <div key={c} className={`corda-tab c${c}`} style={{ top: (tab.cordas - 1 - c) * ALTURA, height: ALTURA }}><b>{l}</b></div>
        ))}
        <div className="linha-agora" style={{ left: AGORA }} />
        {visiveis.map((n) => {
          const perto = Math.abs(n.t - pos) < 1
          return (
            <span key={`${n.t}-${n.corda}`} className={`nota-tab c${n.corda}${perto ? ' agora' : ''}${n.t < pos - 1 ? ' passou' : ''}`}
              style={{ transform: `translate(${AGORA + (n.t - pos) * PX}px, ${(tab.cordas - 1 - n.corda) * ALTURA + ALTURA / 2}px)${perto ? ' scale(1.3)' : ''}` }}>{n.casa}</span>
          )
        })}
      </div>
      <input type="range" className="tab-tempo" min={0} max={tab.fim} step={1} value={Math.min(pos, tab.fim)} aria-label="Ponto da música" onChange={(e) => vai(Number(e.target.value))} />
      {tab.secoes.length > 1 && (
        <div className="tab-secoes" role="group" aria-label="Ir para a parte">
          {tab.secoes.map((s, i) => <button key={i} type="button" aria-pressed={s === secao} onClick={() => vai(s.de)}>{s.nome}</button>)}
        </div>
      )}
      <button className="principal" onClick={() => (tocando ? pausa() : toca(fim ? 0 : posAtual.current))}>{tocando ? 'Pausar' : fim ? 'Tocar de novo' : pos > 0 ? 'Continuar' : 'Tocar'}</button>
      <div className="alternar quatro" role="group" aria-label="Velocidade">
        {VELOCIDADES.map((v, i) => <button key={v} type="button" aria-pressed={vel === i} onClick={() => { setVel(i); if (tocando) toca(posAtual.current, i) }}>{v * 100}%</button>)}
      </div>
      <p className="apoio">Cada número é a casa para apertar naquela corda; 0 é a corda solta. A tablatura não diz o ritmo exato: o app segue o espaço entre os números.</p>
      <button className="texto" onClick={() => { pausa(); trocar() }}>Abrir outra tablatura</button>
    </main>
  )
}

export function Tablatura({ aoSair }: { aoSair: () => void }) {
  const [tab, setTab] = useState<Tab | null>(null)
  const [vez, setVez] = useState(0)
  if (!tab) return <Abrir aoSair={aoSair} abre={(t) => { setTab(t); setVez((n) => n + 1) }} />
  return <Leitor key={vez} tab={tab} trocar={() => setTab(null)} aoSair={aoSair} />
}
