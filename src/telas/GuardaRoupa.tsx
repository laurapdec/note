import { useState } from 'react'
import { Astro } from '../astros'
import { Icone } from '../pecas'
import { comoGanhar, emUso, ITENS, listaAstros, listaItens, nomeDe, precoDe, vitrine, type Lugar, type Peca, type Visual } from '../visual'

const ABAS = { astros: 'Astros', cabeca: 'Cabeça', rosto: 'Óculos', mao: 'Instrumento' }

/** Grade de astros, roupas e instrumentos. `tem` diz o que está liberado; sem ele, tudo está. */
export function GuardaRoupa({ visual, escolhe, tem = () => true, notaInstrumento }: { visual: Visual; escolhe: (x: Peca) => void; tem?: (x: Peca) => boolean; notaInstrumento?: string }) {
  const [aba, setAba] = useState<'astros' | Lugar>('astros')
  const lista: Peca[] = aba === 'astros' ? listaAstros : listaItens.filter((i) => ITENS[i].lugar === aba)
  return (
    <>
      <div className="filtros" role="group" aria-label="O que mudar">
        {(Object.entries(ABAS) as [typeof aba, string][]).map(([a, nome]) => <button key={a} type="button" aria-pressed={aba === a} onClick={() => setAba(a)}>{nome}</button>)}
      </div>
      {aba === 'mao' && notaInstrumento && <p className="apoio">{notaInstrumento}</p>}
      <ul className="guarda-roupa">
        {lista.map((x) => {
          const meu = tem(x), usa = emUso(visual, x)
          return (
            <li key={x}>
              <button type="button" className={meu ? '' : 'falta'} aria-pressed={meu ? usa : undefined} onClick={() => escolhe(x)}>
                <Astro visual={vitrine(visual, x)} corte={aba === 'mao' || aba === 'astros' ? 'inteiro' : 'rosto'} />
                <span>{nomeDe(x)}</span>
                <small>{usa ? 'Em uso' : meu ? 'Usar' : precoDe(x) ? <><Icone nome="palheta" />{precoDe(x)}</> : comoGanhar(x)}</small>
                {!meu && <i className="tranca"><Icone nome="cadeado" /></i>}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
