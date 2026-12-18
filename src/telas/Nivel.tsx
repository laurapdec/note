import { nivelDe, tituloDe, xpDoNivel } from '../nivel'
import { Barra } from '../pecas'
import { nomeDe, premiosDoNivel } from '../visual'

/** Nível, título e quanto falta para o próximo. */
export function BarraNivel({ xp }: { xp: number }) {
  const n = nivelDe(xp), de = xpDoNivel(n), ate = xpDoNivel(n + 1), titulo = tituloDe(n + 1), [premio] = premiosDoNivel(n + 1)
  return (
    <div className="barra-nivel">
      <p><strong>Nível {n}</strong><span>{tituloDe(n)}</span></p>
      <Barra valor={xp - de} meta={ate - de} rotulo={`Progresso para o nível ${n + 1}`} />
      <small>Faltam {ate - xp} XP para o nível {n + 1}{premio ? `. Prêmio: ${nomeDe(premio)}` : titulo !== tituloDe(n) && ` e virar ${titulo.toLowerCase()}`}</small>
    </div>
  )
}
