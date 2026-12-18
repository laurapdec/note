import { useState } from 'react'
import { temNuvem, type Nuvem } from '../nuvem'
import type { Ave, Item } from '../nivel'
import { Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { CampoNome } from './Amigos'
import { Viveiro } from './Viveiro'

export function Perfil({ p, muda, nuvem, criaConta, veste, compraItem }: { p: Progresso; veste: (x: Ave | Item) => void; compraItem: (x: Ave | Item) => void; nuvem: Nuvem; criaConta: () => void; muda: (x: { nome?: string; efeitos?: boolean }) => void }) {
  const [edita, setEdita] = useState(false)
  const [apagando, setApagando] = useState<'' | 'pergunta' | 'indo' | 'erro'>('')
  const { conta, estado } = nuvem
  return (
    <div className="pagina">
      <div className="cabeca">
        <div><h1>{p.nome || 'Seu perfil'}</h1><button className="texto" onClick={() => setEdita(true)}>{p.nome ? 'Mudar nome' : 'Escolher nome'}</button></div>
      </div>
      <Viveiro p={p} veste={veste} compra={compraItem} />
      <h2>Números</h2>
      <ul className="numeros">
        <li><Icone nome="raio" /><strong>{p.xp}</strong>XP total</li>
        <li><Icone nome="chama" /><strong>{p.sequencia}</strong>{p.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
        <li><Icone nome="trofeu" /><strong>{p.recorde}</strong>recorde de dias</li>
        <li><Icone nome="colecao" /><strong>{Object.keys(p.aves).length}</strong>pássaros conhecidos</li>
      </ul>
      {temNuvem && <>
        <h2>Conta</h2>
        {conta ? <>
          <p>{conta.email}<br /><span className="apoio" role="status">{{ salvo: 'Progresso salvo na conta.', salvando: 'Salvando...', erro: 'Sem conexão. Salvo só neste aparelho por enquanto.' }[estado]}</span></p>
          <button className="secundario" onClick={nuvem.sai}>Sair da conta</button>
          <button className="texto vermelho" onClick={() => setApagando('pergunta')}>Apagar conta</button>
        </> : <>
          <p className="apoio">Crie uma conta para guardar seu progresso e jogar com amigos.</p>
          <button className="principal" onClick={criaConta}>Criar conta ou entrar</button>
        </>}
      </>}
      <h2>Ajustes</h2>
      <label className="chave"><span>Sons de acerto e erro</span><input type="checkbox" role="switch" checked={p.efeitos} onChange={(e) => muda({ efeitos: e.target.checked })} /></label>
      {!conta && <p className="apoio">Seu progresso fica guardado só neste navegador. Se você limpar os dados dele ou trocar de aparelho, começa de novo.</p>}
      <p className="apoio">Cantos, fotos e nomes vêm da comunidade do iNaturalist, sob licenças Creative Commons. O crédito de cada um aparece junto da resposta.</p>
      {apagando && (
        <Folha titulo="Apagar sua conta?" aoFechar={() => setApagando('')}>
          <p>Seu progresso na conta e suas amizades somem para sempre. O que está neste aparelho continua aqui.</p>
          {apagando === 'erro' && <p className="aviso" role="alert">Não consegui apagar agora. Tente de novo.</p>}
          <button className="principal" onClick={() => setApagando('')}>Manter conta</button>
          <button className="secundario perigo" disabled={apagando === 'indo'} onClick={async () => {
            setApagando('indo')
            try { await nuvem.apaga(); setApagando('') } catch { setApagando('erro') }
          }}>Apagar para sempre</button>
        </Folha>
      )}
      {edita && <Folha titulo="Seu nome" aoFechar={() => setEdita(false)}><CampoNome nome={p.nome} botao="Salvar" salva={(nome) => { muda({ nome }); setEdita(false) }} /></Folha>}
    </div>
  )
}
