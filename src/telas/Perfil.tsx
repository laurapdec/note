import { useState } from 'react'
import { Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { CampoNome } from './Banda'
import type { Peca } from '../visual'
import { Camarim } from './Camarim'

export function Perfil({ p, muda, veste, compra, sorteia }: { p: Progresso; veste: (x: Peca) => void; compra: (x: Peca) => void; sorteia: () => void; muda: (x: { nome?: string; efeitos?: boolean }) => void }) {
  const [edita, setEdita] = useState(false)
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
      <h2>Ajustes</h2>
      <label className="chave"><span>Sons de acerto e erro</span><input type="checkbox" role="switch" checked={p.efeitos} onChange={(e) => muda({ efeitos: e.target.checked })} /></label>
      <p className="apoio">Seu progresso fica guardado só neste navegador. Se você limpar os dados dele ou trocar de aparelho, começa de novo.</p>
      <p className="apoio">Os sons são feitos na hora pelo próprio app. Use fones para ouvir melhor os graves. As claves e acidentes vêm da fonte Noto Music.</p>
      {edita && <Folha titulo="Seu nome" aoFechar={() => setEdita(false)}><CampoNome nome={p.nome} botao="Salvar" salva={(nome) => { muda({ nome }); setEdita(false) }} /></Folha>}
    </div>
  )
}
