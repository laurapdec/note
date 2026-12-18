import { useState } from 'react'
import { codifica, limpaNome, ranking, type Cartao } from '../amigos'
import { removeAmigo, useRanking, type Jogador, type Nuvem } from '../nuvem'
import { codigoVisual, nivelDe, tituloDe, type Visual } from '../nivel'
import { Passaro } from '../passaros'
import { Bento, Folha, Icone, plural } from '../pecas'
import { meuCartao, type Progresso } from '../progresso'
import { FormConta } from './Conta'
import { Corrida } from './Corrida'

export function CampoNome({ nome, salva, botao }: { nome: string; salva: (n: string) => void; botao: string }) {
  const [texto, setTexto] = useState(nome)
  return (
    <form className="campo" onSubmit={(e) => { e.preventDefault(); const n = limpaNome(texto); if (n) salva(n) }}>
      <label htmlFor="nome">Como seus amigos te chamam?</label>
      <input id="nome" value={texto} maxLength={20} autoComplete="nickname" onChange={(e) => setTexto(e.target.value)} />
      <button className="principal" disabled={!limpaNome(texto)}>{botao}</button>
    </form>
  )
}

/** Abre o compartilhar do celular; no computador, copia. Devolve o aviso para mostrar. */
async function compartilha(nome: string, url: string): Promise<string> {
  const text = `${nome} te chamou para aprender cantos de pássaros no Whistle!`
  try {
    if (navigator.share) { await navigator.share({ title: 'Whistle', text, url }); return '' }
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'Link copiado. Cole na conversa com seu amigo.'
  } catch (e) {
    return (e as Error).name === 'AbortError' ? '' : `Não consegui compartilhar. Copie o link: ${url}`
  }
}
const pagina = () => new URL('.', location.href.split('#')[0]).href

/** Com conta: ranking que atualiza sozinho. */
export function AmigosAoVivo({ p, nuvem, convidado, deQuem }: { p: Progresso; nuvem: Nuvem; convidado: boolean; deQuem: Visual | null }) {
  const { lista, erro, busca } = useRanking(nuvem.conta, nuvem.estado)
  const [aviso, setAviso] = useState('')
  const [aberto, setAberto] = useState<Jogador | null>(null)

  if (nuvem.conta === undefined) return <div className="pagina"><h1>Amigos</h1><p className="apoio">Carregando...</p></div>
  if (!nuvem.conta) {
    return (
      <div className="pagina">
        <h1>Amigos</h1>
        <div className="vazio">{deQuem ? <Passaro visual={deQuem} humor="canta" className="bento" /> : <Bento humor="canta" />}<p>{convidado ? 'Um amigo te chamou! Crie sua conta para entrar no ranking com ele.' : 'Com uma conta, você disputa a semana com seus amigos e não perde o progresso se trocar de celular.'}</p></div>
        <FormConta nome={p.nome} />
      </div>
    )
  }
  return (
    <div className="pagina">
      <h1>Ranking da semana</h1>
      {(erro || nuvem.estado === 'erro') && <p className="aviso" role="alert">Sem conexão com o servidor. Seu jogo está guardado no aparelho. <button className="texto" onClick={() => { void nuvem.sincroniza(); void busca() }}>Tentar de novo</button></p>}
      {!lista ? !erro && <p className="apoio">Carregando...</p> : (
        <Corrida abre={(id) => setAberto(lista.find((j) => j.id === id) ?? null)} lista={lista.map((j) => ({
          id: j.id, nome: j.nome, eu: j.eu, xp: j.xp_semana, detalhe: plural(j.sequencia, 'dia seguido', 'dias seguidos'), visual: j.eu ? p.visual : j.visual,
        }))} />
      )}
      {lista?.length === 1 && <p className="apoio">Só você por aqui</p>}
      <div className="previa-convite"><Passaro visual={p.visual} humor="canta" /><p><strong>Seu convite vai com a sua cara</strong>O link mostra seu pássaro. Para mudar, vista outro no Perfil.</p></div>
      <button className="principal" disabled={!nuvem.codigo} onClick={async () => setAviso(await compartilha(p.nome || 'Um amigo', `${pagina()}c/${codigoVisual(p.visual)}.html#convite=${nuvem.codigo}`))}>Convidar amigos</button>
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
      <p className="apoio">Quem abrir seu link e aceitar vira seu amigo no jogo.</p>
      {aberto && (
        <Folha titulo={aberto.nome || 'Sem nome'} aoFechar={() => setAberto(null)}>
          {aberto.visual && <div className="palco"><Passaro visual={aberto.visual} humor="canta" /></div>}
          <p className="apoio">Nível {nivelDe(aberto.xp)}, {tituloDe(nivelDe(aberto.xp)).toLowerCase()}</p>
          <Numeros xp={aberto.xp} sequencia={aberto.sequencia} aves={aberto.aves} />
          <button className="secundario perigo" onClick={async () => {
            const { id } = aberto
            setAberto(null)
            try { await removeAmigo(id) } catch { setAviso('Não consegui remover agora. Tente de novo.') }
            void busca()
          }}>Desfazer amizade</button>
        </Folha>
      )}
    </div>
  )
}

const Numeros = ({ xp, sequencia, aves }: { xp: number; sequencia: number; aves: number }) => (
  <ul className="numeros">
    <li><Icone nome="raio" /><strong>{xp}</strong>XP total</li>
    <li><Icone nome="chama" /><strong>{sequencia}</strong>{sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
    <li><Icone nome="colecao" /><strong>{aves}</strong>{aves === 1 ? 'pássaro' : 'pássaros'}</li>
  </ul>
)

interface Props { p: Progresso; hoje: number; muda: (x: { nome?: string; amigos?: Cartao[] }) => void }
export function Amigos({ p, hoje, muda }: Props) {
  const [aviso, setAviso] = useState('')
  const [aberto, setAberto] = useState<Cartao | null>(null)
  const eu = meuCartao(p, hoje)

  if (!p.nome) {
    return (
      <div className="pagina">
        <h1>Amigos</h1>
        <div className="vazio"><Bento humor="canta" /><p>Escolha um nome para entrar no ranking da semana com seus amigos.</p></div>
        <CampoNome nome="" salva={(nome) => muda({ nome })} botao="Entrar no ranking" />
      </div>
    )
  }
  return (
    <div className="pagina">
      <h1>Ranking da semana</h1>
      <p className="apoio">Começa de novo toda segunda.</p>
      <Corrida abre={(id) => setAberto(p.amigos.find((a) => a.id === id) ?? null)} lista={ranking(eu, p.amigos, hoje).map((c) => {
        const sou = c.id === p.id, idade = hoje - c.dia
        return {
          id: c.id, nome: c.nome, eu: sou, xp: c.xpSemana, visual: sou ? p.visual : null,
          detalhe: sou || idade <= 0 ? plural(c.sequencia, 'dia seguido', 'dias seguidos') : `placar de ${plural(idade, 'dia', 'dias')} atrás`,
        }
      })} />
      {!p.amigos.length && <p className="apoio">Só você por aqui</p>}
      <button className="principal" onClick={async () => setAviso(await compartilha(p.nome, `${pagina()}#amigo=${codifica(eu)}`))}>{p.amigos.length ? 'Enviar meu placar' : 'Convidar amigos'}</button>
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
      <p className="apoio">O link leva seu nome e seu placar de hoje. Para atualizar o ranking de um amigo, mande o link de novo. Peça o dele também, para ele aparecer aqui.</p>

      {aberto && (
        <Folha titulo={aberto.nome} aoFechar={() => setAberto(null)}>
          <Numeros xp={aberto.xp} sequencia={aberto.sequencia} aves={aberto.aves} />
          <button className="secundario perigo" onClick={() => { muda({ amigos: p.amigos.filter((a) => a.id !== aberto.id) }); setAberto(null) }}>Remover do ranking</button>
        </Folha>
      )}
    </div>
  )
}
