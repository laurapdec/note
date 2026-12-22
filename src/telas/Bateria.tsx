import { useEffect, useRef, useState } from 'react'
import { Astro } from '../astros'
import { acha, batidasDe, estrelasDe, julga, JANELA, METAS, MUSICAS, musicas, porcento, PREMIO_ESTRELA, tambores, TAMBORES, type MusicaId, type Placar, type Tambor } from '../bateria'
import { efeito } from '../efeitos'
import { Icone, plural } from '../pecas'
import type { Progresso } from '../progresso'
import { acompanha, bate, contexto, para } from '../som'
import { rankingBateria, type Cartao } from '../amigos'
import { meuCartao } from '../progresso'
import { Podio } from './Rankings'

const TECLAS: Record<string, Tambor> = { KeyF: 'chimbal', Space: 'caixa', KeyJ: 'bumbo' }
const NOME_TECLA: Record<Tambor, string> = { chimbal: 'F', caixa: 'espaço', bumbo: 'J' }
const QUEDA = 1.8 // segundos que a batida leva do alto até a linha
const AVISOS = { perfeito: 'Perfeito!', cedo: 'Um pouco cedo', tarde: 'Um pouco tarde', perdeu: 'Passou', sobra: 'Fora de hora' }
type Aviso = keyof typeof AVISOS

const Estrelas = ({ n }: { n: number }) => (
  <span className="estrelas" role="img" aria-label={`${n} de 3 estrelas`}>
    {METAS.map((m, i) => <svg key={m} viewBox="0 0 24 24" className={i < n ? 'cheia' : ''}><path d="m12 2.800 2.900 6 6.500.9-4.700 4.600 1.100 6.500L12 17.700l-5.800 3.100 1.100-6.500L2.600 9.700l6.500-.9z" /></svg>)}
  </span>
)

function Jogo({ id, aoFim, aoSair, aoFalhar }: { id: MusicaId; aoFim: (p: Placar) => void; aoSair: () => void; aoFalhar: (motivo: string) => void }) {
  const [batidas] = useState(() => batidasDe(MUSICAS[id]))
  const [conta, setConta] = useState('')
  const [combo, setCombo] = useState(0)
  const [aviso, setAviso] = useState<{ tipo: Aviso; n: number } | null>(null)
  const pista = useRef<HTMLDivElement>(null), barra = useRef<HTMLProgressElement>(null)
  const notas = useRef<(HTMLElement | null)[]>([]), botoes = useRef<Partial<Record<Tambor, HTMLButtonElement | null>>>({})
  const toca = useRef<(x: Tambor) => void>(() => {})
  const avisa = useRef({ aoFim, aoFalhar })
  avisa.current = { aoFim, aoFalhar }

  useEffect(() => {
    const c = contexto(), tocadas = new Set<number>(), perdidas = new Set<number>()
    const placar: Placar = { perfeitas: 0, boas: 0, sobras: 0, melhor: 0, total: batidas.length }
    const tempo = 60 / MUSICAS[id].bpm, fim = batidas.at(-1)!.t + tempo
    let quadro = 0, t0 = 0, seguidas = 0, n = 0, acabou = false, contagem = '', fundo: AudioNode | null = null
    // Tempo da música que se ouve agora, já descontado o atraso da caixa de som
    const agora = () => c.currentTime - t0 - (c.outputLatency || 0)
    const mostra = (tipo: Aviso) => { setAviso({ tipo, n: ++n }); setCombo(seguidas) }
    const encerra = (f: () => void) => { if (acabou) return; acabou = true; cancelAnimationFrame(quadro); fundo?.disconnect(); f() }

    const desenha = () => {
      const t = agora(), linha = pista.current!.clientHeight - 34
      batidas.forEach((b, i) => {
        const el = notas.current[i]
        if (!el) return
        const visivel = !tocadas.has(i) && b.t - t < QUEDA && t - b.t < 0.2
        el.style.visibility = visivel ? 'visible' : 'hidden'
        if (visivel) el.style.transform = `translateY(${linha * (1 - (b.t - t) / QUEDA)}px)`
        if (!tocadas.has(i) && !perdidas.has(i) && t - b.t > JANELA) { perdidas.add(i); seguidas = 0; mostra('perdeu') }
      })
      const falta = Math.ceil(-t / tempo), texto = falta > 0 && falta <= 4 ? String(falta) : ''
      if (texto !== contagem) setConta(contagem = texto)
      if (barra.current) barra.current.value = Math.max(0, t / fim)
      if (t > fim) return encerra(() => avisa.current.aoFim(placar))
      quadro = requestAnimationFrame(desenha)
    }
    toca.current = (x) => {
      if (acabou) return
      bate(x)
      botoes.current[x]?.animate([{ transform: 'scale(.93)', filter: 'brightness(1.25)' }, { transform: 'none', filter: 'none' }], 130)
      const t = agora()
      if (!t0 || t < -JANELA) return // na contagem dá para testar os tambores
      // Uma batida já contada como perdida não volta
      const i = acha(batidas, new Set([...tocadas, ...perdidas]), x, t)
      if (i < 0) { placar.sobras++; seguidas = 0; return mostra('sobra') }
      const nota = julga(t - batidas[i].t)!
      tocadas.add(i)
      if (nota === 'perfeito') placar.perfeitas++; else placar.boas++
      placar.melhor = Math.max(placar.melhor, ++seguidas)
      mostra(nota)
    }

    // Sem som não há jogo: espera o navegador liberar o áudio
    const prazo = setTimeout(() => encerra(() => avisa.current.aoFalhar('Não consegui tocar o som neste navegador. Tente de novo.')), 2500)
    void c.resume().then(() => {
      clearTimeout(prazo)
      if (acabou) return
      t0 = c.currentTime + 0.3 + 4 * tempo
      fundo = acompanha(t0, tempo, MUSICAS[id].compassos)
      quadro = requestAnimationFrame(desenha)
    }).catch(() => {})

    const tecla = (e: KeyboardEvent) => {
      const x = TECLAS[e.code]
      if (!x || e.ctrlKey || e.metaKey || e.altKey) return
      e.preventDefault()
      if (!e.repeat) toca.current(x)
    }
    // Longe do app os quadros param: melhor recomeçar do que voltar no meio
    const some = () => { if (document.hidden) encerra(() => avisa.current.aoFalhar('O jogo parou porque você saiu do app. É só começar de novo.')) }
    addEventListener('keydown', tecla)
    document.addEventListener('visibilitychange', some)
    return () => {
      clearTimeout(prazo)
      encerra(() => {})
      removeEventListener('keydown', tecla)
      document.removeEventListener('visibilitychange', some)
    }
  }, [id, batidas])

  return (
    <main className="bateria-jogo">
      <div className="licao-topo">
        <button className="so-icone" onClick={aoSair} aria-label="Parar a música"><Icone nome="fechar" /></button>
        <progress ref={barra} max={1} value={0} aria-label="Andamento da música" />
      </div>
      <div className="pistas" ref={pista}>
        {tambores.map((x) => (
          <div key={x} className={`coluna ${x}`}>{batidas.map((b, i) => b.tambor === x && <i key={i} ref={(el) => { notas.current[i] = el }} />)}</div>
        ))}
        <div className="linha-de-toque" />
        <div className="placar-vivo" aria-hidden="true">
          {conta ? <strong className="contagem" key={conta}>{conta}</strong> : <>
            {combo >= 5 && <strong>{combo} seguidas</strong>}
            {aviso && <span key={aviso.n} className={aviso.tipo}>{AVISOS[aviso.tipo]}</span>}
          </>}
        </div>
      </div>
      <div className="tambores">
        {tambores.map((x) => (
          <button key={x} className={x} ref={(el) => { botoes.current[x] = el }} onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => { e.preventDefault(); toca.current(x) }}>{TAMBORES[x]}<kbd>{NOME_TECLA[x]}</kbd></button>
        ))}
      </div>
    </main>
  )
}

interface Props { p: Progresso; hoje: number; amigos: Cartao[]; aoTocar: (m: MusicaId, pct: number) => { palhetas: number; xp: number }; aoSair: () => void }
export function Bateria({ p, hoje, amigos, aoTocar, aoSair }: Props) {
  const [musica, setMusica] = useState<MusicaId | null>(null)
  const [vez, setVez] = useState(0)
  const [fim, setFim] = useState<{ placar: Placar; pct: number; palhetas: number; xp: number; recorde: boolean } | null>(null)
  const [erro, setErro] = useState('')
  const baterista = { ...p.visual, mao: 'baquetas' as const }
  // Lugar no ranking da banda em cada música, quando há com quem comparar
  const posicao = (m: MusicaId) => {
    const r = rankingBateria([meuCartao(p, hoje), ...amigos], m), i = r.findIndex((c) => c.id === p.id)
    return amigos.length && i >= 0 && r.length > 1 ? ` · ${i + 1}º de ${r.length} na banda` : ''
  }
  // O toque no botão é o que libera o áudio no celular
  const comeca = (m: MusicaId) => { para(); try { contexto() } catch { return setErro('Não consegui tocar o som neste navegador.') } setErro(''); setFim(null); setVez((n) => n + 1); setMusica(m); scrollTo(0, 0) }

  if (musica && !fim) {
    return <Jogo key={vez} id={musica} aoSair={() => setMusica(null)} aoFalhar={(m) => { setErro(m); setMusica(null) }} aoFim={(placar) => {
      const pct = porcento(placar), recorde = pct > (p.bateria[musica] ?? 0)
      setFim({ placar, pct, recorde, ...aoTocar(musica, pct) })
      if (p.efeitos && estrelasDe(pct)) efeito('fim')
    }} />
  }
  if (musica && fim) {
    const n = estrelasDe(fim.pct), { placar } = fim
    return (
      <main className="licao fim bateria-fim">
        <Astro visual={baterista} canta={n > 0} />
        <h1>{['Quase! Tente de novo', 'Boa batida!', 'Mandou muito bem!', 'Show de bateria!'][n]}</h1>
        <div className="estrelas-fim"><Estrelas n={n} /></div>
        <p className="apoio">{MUSICAS[musica].nome}: {fim.pct}%{fim.recorde ? ', seu novo recorde' : ''}</p>
        <ul className="numeros">
          <li><Icone nome="certo" /><strong>{placar.perfeitas}/{placar.total}</strong>perfeitas</li>
          <li><Icone nome="chama" /><strong>{placar.melhor}</strong>seguidas</li>
          <li><Icone nome="raio" /><strong>+{fim.xp}</strong>XP</li>
          {fim.palhetas > 0 && <li><Icone nome="palheta" /><strong>+{fim.palhetas}</strong>palhetas</li>}
        </ul>
        <Podio eu={p.id} unidade="%" lista={rankingBateria([meuCartao(p, hoje), ...amigos], musica).map((c) => ({ id: c.id, nome: c.nome, valor: c.bateria![musica]! }))} />
        {n < 3 && <p>{`Com ${METAS[n]}% você ganha ${n ? 'mais uma estrela' : 'a primeira estrela'}.`}{placar.sobras > 3 ? ' Toque só quando a batida chegar na linha: toque a mais tira pontos.' : ''}</p>}
        <div className="rodape">
          <button className="principal" onClick={() => comeca(musica)}>Tocar de novo</button>
          <button className="secundario" onClick={() => { setMusica(null); setFim(null) }}>Escolher outra música</button>
        </div>
      </main>
    )
  }
  return (
    <main className="licao bateria-menu">
      <div className="licao-topo"><button className="so-icone" onClick={aoSair} aria-label="Sair da bateria"><Icone nome="fechar" /></button><h1>Bateria</h1></div>
      <div className="palco"><Astro visual={baterista} canta /></div>
      <p>Toque cada tambor quando a batida chegar na linha. Primeiro vêm quatro cliques para pegar o tempo.</p>
      <p className="apoio so-teclado">No teclado: F, espaço e J.</p>
      {erro && <p className="aviso" role="alert">{erro}</p>}
      <ul className="musicas">
        {musicas.map((m) => (
          <li key={m}><button className="secundario" onClick={() => comeca(m)}>
            <span><strong>{MUSICAS[m].nome}</strong><small>{MUSICAS[m].dica}{posicao(m)}</small></span><Estrelas n={estrelasDe(p.bateria[m] ?? 0)} />
          </button></li>
        ))}
      </ul>
      <p className="dica"><Icone nome="palheta" /><span>Cada estrela nova vale {plural(PREMIO_ESTRELA, 'palheta', 'palhetas')}. Cada vez que você toca ganha XP para o ranking da semana e mantém a sequência.</span></p>
    </main>
  )
}
