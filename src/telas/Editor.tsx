import { useEffect, useMemo, useState } from 'react'
import type { Guardada } from '../biblioteca'
import { folhasDaPeca } from '../folha'
import { GLIFOS } from '../glifos'
import { CLAVES, midiDe } from '../musica'
import { AFINACOES, FIGURAS, figuras, MAX_CASA, paraTexto, posicaoDe, type Evento, type Figura, type Peca } from '../peca'
import { baixa, nomeDeArquivo, pdfDasFolhas } from '../pdf'
import { Icone } from '../pecas'
import { contexto, palco } from '../som'
import { afina, nomesDa, notaEscrita, usaBemois } from '../tablatura'

/** Desenho da figura, igual ao da folha (a fonte do celular nem sempre tem esses símbolos). */
const DesenhoFigura = ({ f }: { f: Figura }) => (
  <svg viewBox="0 0 20 28" width="20" height="28" aria-hidden="true">
    <ellipse cx="8" cy="22" rx="5" ry="3.600" transform="rotate(-20 8 22)" fill={f <= 1 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.600" />
    {f < 4 && <path d="M12.600 21V3" stroke="currentColor" strokeWidth="1.500" />}
    {f <= 0.5 && <path d="M12.600 3c1 4 6 5 4 11" stroke="currentColor" strokeWidth="1.600" fill="none" />}
    {f <= 0.25 && <path d="M12.600 8c1 4 6 5 4 11" stroke="currentColor" strokeWidth="1.600" fill="none" />}
  </svg>
)
const FRACAO: Record<Figura, string> = { 4: '4 tempos', 2: '2 tempos', 1: '1 tempo', 0.5: '½ tempo', 0.25: '¼ tempo' }
const P = 10 // espaço da pauta de entrada

/** Pauta para tocar com o dedo: cada toque põe (ou tira) uma nota na altura tocada. */
function PautaEntrada({ ev, abertas, bemois, clave, toque }: { ev: Evento; abertas: number[]; bemois: boolean; clave: 'sol' | 'fa'; toque: (passo: number) => void }) {
  const fundo = CLAVES[clave], alto = fundo + 16, baixo = fundo - 8
  const y = (p: number) => (alto - p) * (P / 2) + 8
  const notas = ev.notas.map((n) => notaEscrita(abertas[n.corda] + n.casa + 12, bemois))
  return (
    <svg className="pauta-entrada" viewBox={`0 0 260 ${y(baixo) + 8}`} role="img" aria-label="Pauta: toque numa linha ou espaço para pôr uma nota"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect(), escala = (y(baixo) + 8) / r.height
        const passo = Math.round(alto - ((e.clientY - r.top) * escala - 8) / (P / 2))
        if (passo >= baixo && passo <= alto) toque(passo)
      }}>
      {[0, 2, 4, 6, 8].map((d) => <path key={d} d={`M6 ${y(fundo + d)}H254`} stroke="currentColor" strokeWidth="1" />)}
      <path d={GLIFOS[clave]} transform={`translate(8 ${clave === 'sol' ? y(fundo) : y(fundo) - 4.2}) scale(1)`} fill="currentColor" />
      {notas.map((n, i) => {
        const yn = y(n.passo), extras: number[] = []
        for (let p = fundo - 2; p >= n.passo; p -= 2) extras.push(p)
        for (let p = fundo + 10; p <= n.passo; p += 2) extras.push(p)
        return (
          <g key={i}>
            {extras.map((p) => <path key={p} d={`M118 ${y(p)}h24`} stroke="currentColor" strokeWidth="1.300" />)}
            {n.alter !== 0 && <path d={n.alter > 0 ? GLIFOS.sustenido : GLIFOS.bemol} transform={`translate(104 ${n.alter > 0 ? yn + 5.2 : yn + 4})`} fill="currentColor" />}
            <ellipse cx="130" cy={yn} rx="6.400" ry="4.500" transform={`rotate(-20 130 ${yn})`} fill="currentColor" />
          </g>
        )
      })}
    </svg>
  )
}

interface Props { inicial: Guardada; salva: (g: Guardada) => void; toca: (g: Guardada) => void; aoSair: () => void }
export function Editor({ inicial, salva, toca, aoSair }: Props) {
  const [peca, setPeca] = useState<Peca>(inicial.peca!)
  const [sel, setSel] = useState(0)
  const [alter, setAlter] = useState<-1 | 0 | 1>(0)
  const [aviso, setAviso] = useState('')
  const [fazendo, setFazendo] = useState(false)
  const guardada = { ...inicial, titulo: peca.titulo, peca }
  // Salva sozinho, um pouco depois da última mudança
  useEffect(() => { const t = setTimeout(() => salva(guardada), 400); return () => clearTimeout(t) }, [peca])

  const abertas = useMemo(() => afina(peca.afinacao), [peca.afinacao])
  const n = peca.afinacao.length, clave = n <= 5 ? 'fa' : 'sol'
  const bemois = peca.bemois ?? usaBemois(peca.eventos.flatMap((e) => e.notas.map((x) => ({ midi: abertas[x.corda] + x.casa }))))
  const ev = peca.eventos[Math.min(sel, peca.eventos.length - 1)]
  const folhas = useMemo(() => folhasDaPeca(peca, (i) => (i === sel ? 'sel' : ''), true), [peca, sel])

  const mexe = (f: (p: Peca) => Peca) => { setAviso(''); setPeca(f) }
  const mudaEv = (f: (e: Evento) => Evento) => mexe((p) => ({ ...p, eventos: p.eventos.map((e, i) => (i === sel ? f(e) : e)) }))
  const insere = (onde: number, novo: Evento) => { mexe((p) => ({ ...p, eventos: [...p.eventos.slice(0, onde), novo, ...p.eventos.slice(onde)] })); setSel(onde) }
  const apaga = () => {
    if (peca.eventos.length === 1) return mudaEv(() => ({ notas: [], dura: ev.dura }))
    mexe((p) => ({ ...p, eventos: p.eventos.filter((_, i) => i !== sel) })); setSel(Math.max(0, sel - 1))
  }
  const ouve = (e: Evento) => {
    if (!e.notas.length) return
    const c = contexto(), saida = palco(), t = c.currentTime + 0.05
    e.notas.forEach((x, k) => saida.toca(t + k * 0.02, { midi: abertas[x.corda] + x.casa, em: 0, dura: Math.max(0.4, (e.dura * 60) / peca.bpm), timbre: n <= 5 ? 'baixo' : 'corda', forca: 0.85 }))
  }
  const poeCasa = (corda: number, valor: string) => {
    const v = valor === '' ? null : Math.max(0, Math.min(MAX_CASA, Math.trunc(Number(valor))))
    if (v !== null && Number.isNaN(v)) return
    const novo = { ...ev, notas: [...ev.notas.filter((x) => x.corda !== corda), ...(v === null ? [] : [{ corda, casa: v }])] }
    mudaEv(() => novo)
    if (v !== null) ouve({ ...novo, notas: [{ corda, casa: v }] })
  }
  const poeNaPauta = (passo: number) => {
    const midi = midiDe({ passo, alter }) - 12 // violão e baixo soam uma oitava abaixo do escrito
    const ja = ev.notas.find((x) => abertas[x.corda] + x.casa === midi)
    if (ja) return mudaEv((e) => ({ ...e, notas: e.notas.filter((x) => x !== ja) }))
    const lugar = posicaoDe(midi, abertas, ev.notas.map((x) => x.corda))
    if (!lugar) return setAviso('Essa nota não cabe no instrumento (ou todas as cordas que dariam já estão em uso).')
    const novo = { ...ev, notas: [...ev.notas, lugar] }
    // Quem escolheu sustenido ou bemol decide como a peça se escreve
    if (alter) mexe((p) => ({ ...p, bemois: alter < 0, eventos: p.eventos.map((e, i) => (i === sel ? novo : e)) }))
    else mudaEv(() => novo)
    ouve({ ...novo, notas: [lugar] })
  }
  const trocaAfinacao = (cordas: readonly string[]) => mexe((p) => ({ ...p, afinacao: [...cordas], eventos: p.eventos.map((e) => ({ ...e, notas: e.notas.filter((x) => x.corda < cordas.length) })) }))
  const pdf = async () => {
    setFazendo(true)
    try { baixa(await pdfDasFolhas(folhasDaPeca(peca), peca.titulo), nomeDeArquivo(peca.titulo, 'pdf')) }
    catch { setAviso('Não consegui montar o PDF neste navegador.') }
    setFazendo(false)
  }
  const afinacaoAtual = (Object.entries(AFINACOES) as [keyof typeof AFINACOES, (typeof AFINACOES)[keyof typeof AFINACOES]][]).find(([, a]) => a.cordas.join() === peca.afinacao.join())?.[0] ?? 'violao'
  const nomeDasNotas = ev.notas.map((x) => nomesDa(notaEscrita(abertas[x.corda] + x.casa + 12, bemois))[0]).join(' + ')

  return (
    <main className="editor">
      <div className="licao-topo">
        <button className="so-icone" onClick={aoSair} aria-label="Sair do editor"><Icone nome="fechar" /></button>
        <input className="titulo-peca" value={peca.titulo} maxLength={80} aria-label="Nome da música" onChange={(e) => mexe((p) => ({ ...p, titulo: e.target.value }))} />
      </div>
      <div className="editor-ajustes">
        <label className="campo">Instrumento
          <select value={afinacaoAtual} onChange={(e) => trocaAfinacao(AFINACOES[e.target.value as keyof typeof AFINACOES].cordas)}>
            {Object.entries(AFINACOES).map(([k, a]) => <option key={k} value={k}>{a.nome}</option>)}
          </select>
        </label>
        <div className="campo"><span>Andamento</span>
          <div className="andamento">
            <button type="button" className="passo-bpm" aria-label="Mais devagar" onClick={() => mexe((p) => ({ ...p, bpm: Math.max(30, p.bpm - 5) }))}>−</button>
            <span><strong>{peca.bpm}</strong> bpm</span>
            <button type="button" className="passo-bpm" aria-label="Mais rápido" onClick={() => mexe((p) => ({ ...p, bpm: Math.min(260, p.bpm + 5) }))}>+</button>
          </div>
        </div>
      </div>

      {/* A folha como vai sair no PDF; tocar numa nota escolhe ela */}
      <div className="folhas" onClick={(e) => { const g = (e.target as Element).closest('[data-i]'); if (g) setSel(Number(g.getAttribute('data-i'))) }}
        dangerouslySetInnerHTML={{ __html: folhas.join('') }} />

      <section className="evento" aria-label="Nota escolhida">
        <div className="evento-topo">
          <button type="button" className="passo-bpm" aria-label="Nota anterior" disabled={sel === 0} onClick={() => setSel(sel - 1)}>←</button>
          <strong>{ev.notas.length ? nomeDasNotas : 'Pausa'}<small>{sel + 1} de {peca.eventos.length}</small></strong>
          <button type="button" className="passo-bpm" aria-label="Próxima nota" disabled={sel >= peca.eventos.length - 1} onClick={() => setSel(sel + 1)}>→</button>
        </div>

        <div className="figuras" role="group" aria-label="Duração">
          {figuras.map((f) => <button key={f} type="button" aria-pressed={ev.dura === f} onClick={() => mudaEv((e) => ({ ...e, dura: f }))} title={FIGURAS[f]} aria-label={`${FIGURAS[f]}, ${FRACAO[f]}`}><DesenhoFigura f={f} /><small>{FRACAO[f]}</small></button>)}
        </div>

        <h3>Na partitura</h3>
        <PautaEntrada ev={ev} abertas={abertas} bemois={bemois} clave={clave} toque={poeNaPauta} />
        <div className="alternar tres" role="group" aria-label="Acidente da próxima nota">
          {([[0, '♮ Natural'], [1, '♯ Sustenido'], [-1, '♭ Bemol']] as const).map(([a, nome]) => <button key={a} type="button" aria-pressed={alter === a} onClick={() => setAlter(a)}>{nome}</button>)}
        </div>
        <p className="apoio">Toque numa linha ou espaço para pôr a nota; toque de novo nela para tirar. O app escolhe a corda.</p>

        <h3>Na tablatura</h3>
        <div className="cordas-entrada">
          {Array.from({ length: n }, (_, i) => n - 1 - i).map((corda) => (
            <label key={corda} className={`c${corda}`}><b>{peca.afinacao[corda]}</b>
              <input type="number" inputMode="numeric" min={0} max={MAX_CASA} placeholder="–" value={ev.notas.find((x) => x.corda === corda)?.casa ?? ''}
                aria-label={`Casa na corda ${peca.afinacao[corda]}`} onChange={(e) => poeCasa(corda, e.target.value)} />
            </label>
          ))}
        </div>
        {aviso && <p className="aviso" role="alert">{aviso}</p>}

        <div className="editor-campos">
          <label className="campo">Nome do acorde<input value={ev.acorde ?? ''} maxLength={16} placeholder="automático" onChange={(e) => mudaEv((x) => ({ ...x, acorde: e.target.value.trim() || undefined }))} /></label>
          <label className="campo">Começa a parte<input value={ev.parte ?? ''} maxLength={40} placeholder="Refrão, Intro…" onChange={(e) => mudaEv((x) => ({ ...x, parte: e.target.value || undefined }))} /></label>
        </div>
        <div className="editor-acoes">
          <button type="button" className="secundario" onClick={() => ouve(ev)} disabled={!ev.notas.length}>Ouvir</button>
          <button type="button" className="secundario" onClick={() => mudaEv((e) => ({ ...e, notas: [] }))}>Virar pausa</button>
          <button type="button" className="secundario" onClick={() => insere(sel + 1, { ...ev, parte: undefined })}>Duplicar</button>
          <button type="button" className="secundario" onClick={() => insere(sel, { notas: [], dura: ev.dura })}>Inserir antes</button>
          <button type="button" className="secundario perigo" onClick={apaga}>Apagar</button>
        </div>
      </section>

      <div className="editor-rodape">
        <button type="button" className="principal" onClick={() => insere(sel + 1, { notas: [], dura: ev.dura })}>+ Nota</button>
        <button type="button" className="secundario" onClick={() => { salva(guardada); toca(guardada) }}>Tocar</button>
        <button type="button" className="secundario" disabled={fazendo} onClick={() => void pdf()}>{fazendo ? 'Fazendo…' : 'PDF'}</button>
        <button type="button" className="secundario" onClick={() => baixa(new Blob([paraTexto(peca)], { type: 'text/plain' }), nomeDeArquivo(peca.titulo, 'txt'))}>Texto</button>
      </div>
    </main>
  )
}
