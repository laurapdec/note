import { useState } from 'react'
import { Astro } from '../astros'
import { Folha, Icone, plural } from '../pecas'
import type { Progresso } from '../progresso'
import { ASTROS, comoGanhar, ehAstro, ITENS, nomeDe, precoDe, tem, vitrine, type Peca } from '../visual'
import { GuardaRoupa } from './GuardaRoupa'
import { BarraNivel } from './Nivel'

/** Onde se monta o rockstar: astro, chapéu, óculos e instrumento. */
export function Camarim({ p, veste, compra, sorteia }: { p: Progresso; veste: (x: Peca) => void; compra: (x: Peca) => void; sorteia: () => void }) {
  const [detalhe, setDetalhe] = useState<Peca | null>(null)
  const preco = detalhe ? precoDe(detalhe) : 0
  return (
    <section className="camarim" aria-label="Camarim">
      <div className="palco">
        <Astro visual={p.visual} canta titulo={`Seu astro: ${ASTROS[p.visual.astro].nome}`} />
        <button className="secundario" onClick={sorteia}><Icone nome="revisar" />Sortear visual</button>
      </div>
      <BarraNivel xp={p.xp} />
      <GuardaRoupa visual={p.visual} tem={(x) => tem(p, x)} escolhe={(x) => (tem(p, x) ? veste(x) : setDetalhe(x))}
        notaInstrumento="As lições mostram as notas no seu instrumento, com o som dele. É com ele que você entra na banda." />
      {detalhe && (
        <Folha titulo={nomeDe(detalhe)} aoFechar={() => setDetalhe(null)}>
          <div className="palco"><Astro canta visual={ehAstro(detalhe) ? vitrine(p.visual, detalhe) : { ...p.visual, [ITENS[detalhe].lugar]: detalhe }} /></div>
          <p>{preco ? `Custa ${preco} palhetas. Você tem ${p.palhetas}.` : `Para ganhar: ${comoGanhar(detalhe).toLowerCase()}.`}</p>
          {preco > 0
            ? <button className="principal" disabled={p.palhetas < preco} onClick={() => { compra(detalhe); setDetalhe(null) }}>{p.palhetas < preco ? `Faltam ${plural(preco - p.palhetas, 'palheta', 'palhetas')}` : 'Comprar e usar'}</button>
            : <button className="principal" onClick={() => setDetalhe(null)}>Entendi</button>}
        </Folha>
      )}
    </section>
  )
}
