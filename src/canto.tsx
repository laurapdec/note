import { midia, para, toca, useSom } from './som'
import type { Opcao } from './licao'

export const Ondas = () => <span className="ondas" aria-hidden="true"><i /><i /><i /><i /><i /></span>

export function Tocar({ arquivo, texto, grande }: { arquivo: string; texto: string; grande?: boolean }) {
  const tocando = useSom().arquivo === arquivo
  return (
    <button className={`tocar${grande ? ' grande' : ''}${tocando ? ' tocando' : ''}`} onClick={() => (tocando ? para() : toca(arquivo))}>
      <Ondas />{tocando ? 'Parar' : texto}
    </button>
  )
}

/** Foto grande e nome: aparece ao conhecer um pássaro e em toda resposta. */
export function Ficha({ o }: { o: Pick<Opcao, 'especie'> }) {
  return (
    <figure className="ficha">
      <img src={midia(o.especie.foto.arquivo)} alt={`Foto de ${o.especie.nome}`} />
      <figcaption><strong>{o.especie.nome}</strong><em>{o.especie.cientifico}</em></figcaption>
    </figure>
  )
}

export function Credito({ o, numero }: { o: Opcao; numero?: number }) {
  return (
    <details className="credito">
      <summary>Créditos{numero ? ` do canto ${numero}` : ''}</summary>
      Foto: <a href={o.especie.foto.fonte} target="_blank" rel="noreferrer">{o.especie.foto.credito}</a>.{' '}
      Canto: <a href={o.som.fonte} target="_blank" rel="noreferrer">{o.som.credito}</a>. Áudio cortado e foto redimensionada.
    </details>
  )
}
