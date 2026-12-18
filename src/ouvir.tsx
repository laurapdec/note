import { somDe, type Opcao } from './catalogo'
import { Figura } from './figuras'
import { para, toca, useSom } from './som'

export const Ondas = () => <span className="ondas" aria-hidden="true"><i /><i /><i /><i /><i /></span>

export function Tocar({ o, texto, grande }: { o: Opcao; texto: string; grande?: boolean }) {
  const som = somDe(o), tocando = useSom().id === som.id
  return (
    <button className={`tocar${grande ? ' grande' : ''}${tocando ? ' tocando' : ''}`} onClick={() => (tocando ? para() : toca(som))}>
      <Ondas />{tocando ? 'Parar' : texto}
    </button>
  )
}

/** Desenho grande, nome e dica: aparece ao conhecer um assunto e em toda resposta. */
export function Ficha({ o, semDica }: { o: Opcao; semDica?: boolean }) {
  return (
    <figure className="ficha">
      <div className="quadro-figura"><Figura o={o} /></div>
      <figcaption><strong>{o.assunto.nome}</strong>{!semDica && <span>{o.assunto.dica}</span>}</figcaption>
    </figure>
  )
}
