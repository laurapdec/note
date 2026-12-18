import { useState } from 'react'
import { temNuvem, type Nuvem } from '../nuvem'
import { Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { CampoNome } from './Banda'
import type { Peca } from '../visual'
import { Camarim } from './Camarim'

export function Perfil({ p, muda, ajusta, nuvem, abreConta, veste, compra, sorteia }: { p: Progresso; veste: (x: Peca) => void; compra: (x: Peca) => void; sorteia: () => void; nuvem: Nuvem; abreConta: () => void; muda: (x: { nome: string }) => void; ajusta: (x: { efeitos: boolean }) => void }) {
  const [edita, setEdita] = useState(false)
  const [apagando, setApagando] = useState<'' | 'pergunta' | 'indo' | 'erro'>('')
  const { conta, estado } = nuvem
  return (
    <div className="pagina">
      <div className="cabeca">
        <div><h1>{p.nome || 'Seu perfil'}</h1><button className="texto" onClick={() => setEdita(true)}>{p.nome ? 'Mudar nome' : 'Escolher nome'}</button></div>
      </div>
      <Camarim p={p} veste={veste} compra={compra} sorteia={sorteia} />
      <h2>Números</h2>
      <ul className="numeros">
        <li><Icone nome="raio" /><strong>{p.xp}</strong>XP total</li>
        <li><Icone nome="chama" /><strong>{p.sequencia}</strong>{p.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
        <li><Icone nome="trofeu" /><strong>{p.recorde}</strong>recorde de dias</li>
        <li><Icone nome="colecao" /><strong>{Object.keys(p.sabidos).length}</strong>sons e notas</li>
      </ul>
      {temNuvem && <>
        <h2>Conta</h2>
        {conta ? <>
          <p>{conta.email}<br /><span className="apoio" role="status">{{ salvo: 'Progresso salvo na conta.', salvando: 'Salvando...', erro: 'Sem conexão com o servidor. Salvo só neste aparelho por enquanto.' }[estado]}</span></p>
          <button className="secundario" onClick={nuvem.sai}>Sair da conta</button>
          <button className="texto vermelho" onClick={() => setApagando('pergunta')}>Apagar meus dados do Note</button>
        </> : <>
          <p className="apoio">Crie uma conta para guardar seu progresso e tocar com a banda ao vivo.</p>
          <button className="principal" onClick={abreConta}>Criar conta ou entrar</button>
        </>}
      </>}
      <h2>Ajustes</h2>
      <label className="chave"><span>Sons de acerto e erro</span><input type="checkbox" role="switch" checked={p.efeitos} onChange={(e) => ajusta({ efeitos: e.target.checked })} /></label>
      {!conta && <p className="apoio">Seu progresso fica guardado só neste navegador. Se você limpar os dados dele ou trocar de aparelho, começa de novo.</p>}
      <p className="apoio">Os sons são feitos na hora pelo próprio app. Use fones para ouvir melhor os graves. As claves e acidentes vêm da fonte Noto Music.</p>
      {apagando && (
        <Folha titulo="Apagar seus dados do Note?" aoFechar={() => setApagando('')}>
          <p>Seu progresso do Note na conta e sua banda somem para sempre. O que está neste aparelho continua aqui. Seu login e seu progresso no Whistle não mudam.</p>
          {apagando === 'erro' && <p className="aviso" role="alert">Não consegui apagar agora. Tente de novo.</p>}
          <button className="principal" onClick={() => setApagando('')}>Manter</button>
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
