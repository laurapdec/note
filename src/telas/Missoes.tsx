import { semanaDe } from '../amigos'
import { Cubo, Estoque } from '../Gelo'
import { Barra, Icone, plural } from '../pecas'
import { MAX_GELOS, missoes, PRECO_GELO, type Progresso } from '../progresso'

const DIAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
const NOMES = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo']

export function Semana({ p, hoje }: { p: Progresso; hoje: number }) {
  const segunda = semanaDe(hoje) * 7 - 3
  return (
    <ol className="semana">
      {DIAS.map((d, i) => {
        const dia = segunda + i
        const e = dia in p.dias ? 'jogou' : p.congelados.includes(dia) ? 'gelo' : dia > hoje ? 'futuro' : 'sem'
        const texto = { jogou: 'jogou', gelo: 'protegido pelo gelo', futuro: 'ainda não chegou', sem: dia === hoje ? 'falta jogar' : 'não jogou' }[e]
        return (
          <li key={i} className={`${e}${dia === hoje ? ' hoje' : ''}`} aria-label={`${NOMES[i]}: ${texto}`}>
            <span aria-hidden="true">{d}</span><b aria-hidden="true">{e === 'jogou' ? <Icone nome="certo" /> : e === 'gelo' ? <Icone nome="gelo" /> : null}</b>
          </li>
        )
      })}
    </ol>
  )
}

export function Missoes({ p, hoje, compra }: { p: Progresso; hoje: number; compra: () => void }) {
  const jogou = p.ultimoDia === hoje
  const falta = PRECO_GELO - p.palhetas
  return (
    <div className="pagina">
      <section className={`sequencia${p.sequencia ? '' : ' apagada'}`} aria-label="Sequência">
        <div className="sequencia-topo">
          <div><strong>{p.sequencia}</strong><h1>{p.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</h1></div>
          <Icone nome="chama" />
        </div>
        <Semana p={p} hoje={hoje} />
        <p>{jogou ? 'Hoje já está garantido. Volte amanhã!' : p.sequencia ? 'Faça uma lição hoje para não perder a sequência.' : 'Faça uma lição para começar uma sequência.'} Recorde: {plural(p.recorde, 'dia', 'dias')}.</p>
        <Estoque gelos={p.gelos} visual={p.visual} />
      </section>

      <section>
        <h2>Missões de hoje</h2>
        <ul className="missoes">
          {missoes(p, hoje).map((m) => (
            <li key={m.texto} className={m.feito >= m.meta ? 'pronta' : ''}>
              <div><strong>{m.texto}</strong><span className="premio"><Icone nome="palheta" />{m.feito >= m.meta ? 'Recebido' : `+${m.premio}`}</span></div>
              <div><Barra valor={m.feito} meta={m.meta} rotulo={m.texto} /><small>{m.feito}/{m.meta}</small></div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Loja</h2>
        <div className="gelo-loja">
          <Cubo visual={p.visual} />
          <div>
            <h3>Gelo da sequência</h3>
            <p>Protege sua sequência quando você fica um dia sem jogar. É usado sozinho. Você tem {p.gelos} de {MAX_GELOS}.</p>
            <button className="secundario" disabled={p.gelos >= MAX_GELOS || falta > 0} onClick={compra}>
              {p.gelos >= MAX_GELOS ? 'Estoque cheio' : falta > 0 ? `Faltam ${plural(falta, 'palheta', 'palhetas')}` : <><Icone nome="palheta" />Comprar por {PRECO_GELO}</>}
            </button>
          </div>
        </div>
        <p className="dica"><Icone nome="palheta" /><span>Você ganha 10 palhetas por lição, 15 por missão, 20 por desafio vencido e 10 por estrela nova na bateria. Troque por astros, roupas e instrumentos no seu perfil.</span></p>
      </section>
    </div>
  )
}
