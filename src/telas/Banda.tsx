import { useState } from 'react'
import type { Papel } from '../instrumentos'
import { codifica, limpaNome, ranking, type Cartao } from '../amigos'
import { Astro } from '../astros'
import { Nevasca } from '../neve'
import { removeAmigo, temNuvem, useBanda, type Nuvem } from '../nuvem'
import { Folha, Icone, plural } from '../pecas'
import { meuCartao, novoId, type Ficticio, type Progresso } from '../progresso'
import { leCodigoVisual, nomeDe, sorteiaVisual, VISUAL, type Item } from '../visual'
import { CartaoBateria, CartaoTab } from './Aprender'
import { FormConta } from './Conta'
import { Corrida } from './Corrida'
import { EditaFicticio } from './EditaFicticio'
import { Garagem } from './Garagem'

export function CampoNome({ nome, salva, botao }: { nome: string; salva: (n: string) => void; botao: string }) {
  const [texto, setTexto] = useState(nome)
  return (
    <form className="campo" onSubmit={(e) => { e.preventDefault(); const n = limpaNome(texto); if (n) salva(n) }}>
      <label htmlFor="nome">Seu nome na banda</label>
      <input id="nome" value={texto} maxLength={20} autoComplete="nickname" onChange={(e) => setTexto(e.target.value)} />
      <button className="principal" disabled={!limpaNome(texto)}>{botao}</button>
    </form>
  )
}

/** Abre o compartilhar do celular; no computador, copia. Devolve o aviso para mostrar. */
async function compartilha(nome: string, url: string): Promise<string> {
  const text = `${nome} te chamou para a banda no Note!`
  try {
    if (navigator.share) { await navigator.share({ title: 'Note', text, url }); return '' }
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'Link copiado. Cole na conversa com quem vai entrar na banda.'
  } catch (e) {
    return (e as Error).name === 'AbortError' ? '' : `Não consegui compartilhar. Copie o link: ${url}`
  }
}
const pagina = () => new URL('.', location.href.split('#')[0]).href

const Numeros = ({ xp, sequencia, sabidos }: { xp: number; sequencia: number; sabidos: number }) => (
  <ul className="numeros">
    <li><Icone nome="raio" /><strong>{xp}</strong>XP total</li>
    <li><Icone nome="chama" /><strong>{sequencia}</strong>{sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
    <li><Icone nome="colecao" /><strong>{sabidos}</strong>sons e notas</li>
  </ul>
)

const visualDe = (c: Cartao) => leCodigoVisual(c.visual ?? '') ?? VISUAL

interface Props { p: Progresso; hoje: number; nuvem: Nuvem; /** Chegou por um convite e ainda não tem conta */ convidado: boolean; ajusta: (x: { amigos?: Cartao[]; neve?: boolean }) => void; muda: (x: { nome?: string; ficticios?: Ficticio[] }) => void; veste: (x: Item) => void; salvaFicticio: (f: Ficticio) => void; abreBateria: () => void; abreTab: () => void }
export function Banda({ p, hoje, nuvem, convidado, ajusta, muda, veste, salvaFicticio, abreBateria, abreTab }: Props) {
  const [aviso, setAviso] = useState('')
  const [aberto, setAberto] = useState<Cartao | null>(null)
  const [vaga, setVaga] = useState<Papel | null>(null)
  const [edita, setEdita] = useState<Ficticio | null>(null)
  const [criaConta, setCriaConta] = useState(convidado)
  const { conta, codigo } = nuvem
  const viva = useBanda(conta, nuvem.estado)
  const eu = meuCartao(p, hoje)
  // Com conta, a banda vem do servidor; sem conta, dos placares recebidos por link
  const amigos = conta ? viva.lista ?? [] : p.amigos
  const convida = async () => setAviso(await compartilha(p.nome || 'Alguém', `${pagina()}#${conta ? `convite=${codigo}` : `amigo=${codifica(eu)}`}`))
  const tira = async (a: Cartao) => {
    setAberto(null)
    if (!conta) return ajusta({ amigos: p.amigos.filter((x) => x.id !== a.id) })
    try { await removeAmigo(a.id) } catch { setAviso('Não consegui tirar agora. Tente de novo.') }
    void viva.busca()
  }
  const semServidor = conta && (viva.erro || nuvem.estado === 'erro') && (
    <p className="aviso" role="alert">Não consegui falar com o servidor. Seu jogo está guardado neste aparelho. <button className="texto" onClick={() => { void nuvem.sincroniza(); void viva.busca() }}>Tentar de novo</button></p>
  )
  const conviteConta = temNuvem && conta === null && <>
    <button className={convidado ? 'principal' : 'secundario'} onClick={() => setCriaConta(true)}>{convidado ? 'Entrar para aceitar o convite' : 'Criar conta ou entrar'}</button>
    <p className="apoio">Com uma conta, a banda se atualiza sozinha e seu progresso vale em qualquer aparelho.</p>
    {criaConta && <Folha titulo={convidado ? 'Te chamaram para a banda!' : 'Sua conta'} aoFechar={() => setCriaConta(false)}><FormConta nome={p.nome} salvaNome={(nome) => muda({ nome })} /></Folha>}
  </>
  const garagem = <>
    {p.neve && <Nevasca />}
    <Garagem neva={p.neve} vaga={setVaga} membros={[
      ...[eu, ...amigos].map((c) => ({ id: c.id, nome: c.nome, eu: c.id === p.id, visual: visualDe(c) })),
      ...p.ficticios.map((f) => ({ ...f, nome: f.nome || nomeDe(f.visual.astro), eu: false, ficticio: true })),
    ]} abre={(m) => {
      if (m.eu) location.hash = 'perfil'
      else if (m.ficticio) setEdita(p.ficticios.find((f) => f.id === m.id) ?? null)
      else setAberto(amigos.find((a) => a.id === m.id) ?? null)
    }} />
    <CartaoBateria abre={abreBateria} />
    <CartaoTab abre={abreTab} />
    <label className="chave"><span>Neve caindo</span><input type="checkbox" role="switch" checked={p.neve} onChange={(e) => ajusta({ neve: e.target.checked })} /></label>
    <button className="secundario" onClick={() => setEdita({ id: novoId(), nome: '', visual: sorteiaVisual() })}>Criar personagem fictício</button>
    {edita && <EditaFicticio key={edita.id} inicial={edita} fecha={() => setEdita(null)} salva={(f) => { salvaFicticio(f); setEdita(null) }}
      tira={p.ficticios.some((f) => f.id === edita.id) ? () => { muda({ ficticios: p.ficticios.filter((f) => f.id !== edita.id) }); setEdita(null) } : undefined} />}
    {vaga && (
      <Folha titulo={`Falta ${vaga.nome.toLowerCase()}`} aoFechar={() => setVaga(null)}>
        <p>Ninguém da banda toca isso ainda. Invente alguém do seu jeito, chame um amigo ou toque você.</p>
        <button className="principal" onClick={() => { setEdita({ id: novoId(), nome: '', visual: vaga.fantasma }); setVaga(null) }}>Personalizar</button>
        {p.nome && <button className="secundario" onClick={() => { setVaga(null); void convida() }}>Chamar um amigo</button>}
        <button className="secundario" onClick={() => { veste(vaga.itens[0]); setVaga(null) }}>Eu toco</button>
      </Folha>
    )}
  </>

  if (!p.nome) {
    return (
      <div className="pagina">
        <h1>Sua banda</h1>
        {garagem}
        <p>Escolha um nome para chamar gente para a banda.</p>
        <CampoNome nome="" salva={(nome) => muda({ nome })} botao="Entrar na banda" />
        {semServidor}
        {conviteConta}
      </div>
    )
  }
  return (
    <div className="pagina">
      <h1>Sua banda</h1>
      {garagem}
      {semServidor}
      <button className="principal" disabled={!!conta && !codigo} onClick={convida}>{!conta && amigos.length ? 'Enviar meu placar' : 'Chamar para a banda'}</button>
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
      {conviteConta}
      <h2>Ranking da semana</h2>
      <p className="apoio">Começa de novo toda segunda.</p>
      <Corrida abre={(id) => setAberto(amigos.find((a) => a.id === id) ?? null)} lista={ranking(eu, amigos, hoje).map((c) => {
        const sou = c.id === p.id, idade = hoje - c.dia
        return {
          id: c.id, nome: c.nome, eu: sou, xp: c.xpSemana, visual: visualDe(c),
          detalhe: sou || idade <= 0 ? plural(c.sequencia, 'dia seguido', 'dias seguidos') : `placar de ${plural(idade, 'dia', 'dias')} atrás`,
        }
      })} />
      <p className="apoio">{conta ? 'Quem abrir seu link e aceitar entra na sua banda, e você na dela.' : 'O link leva seu nome, seu visual, seu instrumento e seu placar de hoje. Para atualizar, mande de novo. Peça o link dos outros também: é assim que eles aparecem na sua garagem.'}</p>

      {aberto && (
        <Folha titulo={aberto.nome} aoFechar={() => setAberto(null)}>
          <div className="palco"><Astro visual={visualDe(aberto)} canta /></div>
          <Numeros xp={aberto.xp} sequencia={aberto.sequencia} sabidos={aberto.sabidos} />
          <button className="secundario perigo" onClick={() => void tira(aberto)}>Tirar da banda</button>
        </Folha>
      )}
    </div>
  )
}
