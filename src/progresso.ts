import { useEffect, useState } from 'react'
import { junta, limpaNome, semanaDe, valida, type Cartao } from './amigos'
import { compraItem, limpaVisual, novidades, veste, type Ave as AveDesenhada, type Item, type Novidades, type Visual } from './nivel'
import { REGIOES, type Especie, type No, type Regiao } from './licao'

/** caixa: quanto maior, mais bem aprendido. vence: dia em que o pássaro volta para revisão. */
interface Ave { caixa: number; vence: number }
interface Placar { dia: number; xp: number; licoes: number; seguidas: number; perfeitas: number }
export interface Progresso {
  regiao: Regiao | null
  xp: number
  sequencia: number
  recorde: number
  ultimoDia: number
  aves: Record<number, Ave>
  sementes: number
  gelos: number
  congelados: number[]
  /** XP ganho em cada dia jogado */
  dias: Record<number, number>
  desafios: string[]
  hoje: Placar
  id: string
  nome: string
  amigos: Cartao[]
  efeitos: boolean
  /** Momento da última lição ou compra: decide qual aparelho tem o dado mais novo */
  em: number
  /** Conta à qual este progresso pertence, ou vazio */
  dono: string
  /** Pássaro desenhado e acessórios em uso */
  visual: Visual
  /** Pássaros e acessórios comprados com sementes */
  comprados: string[]
}
export interface Resultado { ids: number[]; erradas: ReadonlySet<number>; acertos: number; total: number; seguidas: number; desafio?: string }
export interface Ganhos { xp: number; sementes: number; missoes: string[]; primeiraDoDia: boolean; novidades: Novidades }

const CHAVE = 'whistle-progresso'
const INTERVALOS = [1, 2, 4, 8, 16, 32] // dias até a próxima revisão, por caixa
const POR_REVISAO = 5
export const PRECO_GELO = 100
export const MAX_GELOS = 2
const PREMIO_MISSAO = 15

/** Número do dia no fuso de quem joga. */
export const diaDe = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5
export const xpDaLicao = (acertos: number) => 10 + 2 * acertos

const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('')

export function interpreta(texto: string | null, hoje: number): Progresso {
  let p: Record<string, unknown> = {}
  try { const j = JSON.parse(texto ?? '{}'); if (j && typeof j === 'object') p = j } catch { /* dado estragado: começa do zero */ }
  const num = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0)
  const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
  const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})

  const aves: Record<number, Ave> = {}
  // Formato da primeira versão: só a lista de conhecidas
  for (const id of lista(p.conhecidas)) if (num(id)) aves[id as number] = { caixa: 0, vence: hoje }
  for (const [id, v] of Object.entries(obj(p.aves))) {
    const a = obj(v)
    if (num(Number(id))) aves[Number(id)] = { caixa: Math.min(num(a.caixa), INTERVALOS.length - 1), vence: num(a.vence) }
  }
  const sequencia = num(p.sequencia), ultimoDia = num(p.ultimoDia)
  const dias: Record<number, number> = {}
  for (const [d, x] of Object.entries(obj(p.dias))) if (num(Number(d))) dias[Number(d)] = num(x)
  // Quem vem da versão sem calendário mantém os dias da sequência marcados
  if (!p.dias) for (let i = 0; i < Math.min(sequencia, 400); i++) dias[ultimoDia - i] = 0
  const h = obj(p.hoje)
  return {
    regiao: typeof p.regiao === 'string' && Object.hasOwn(REGIOES, p.regiao) ? (p.regiao as Regiao) : null,
    xp: num(p.xp), sequencia, recorde: Math.max(num(p.recorde), sequencia), ultimoDia, aves, dias,
    sementes: num(p.sementes),
    gelos: p.gelos === undefined ? 1 : Math.min(num(p.gelos), MAX_GELOS), // o primeiro é presente
    congelados: lista(p.congelados).filter((d): d is number => num(d) > 0),
    desafios: lista(p.desafios).filter((d): d is string => typeof d === 'string'),
    hoje: { dia: num(h.dia), xp: num(h.xp), licoes: num(h.licoes), seguidas: num(h.seguidas), perfeitas: num(h.perfeitas) },
    id: typeof p.id === 'string' && /^[a-z0-9]{6,24}$/.test(p.id) ? p.id : novoId(),
    nome: typeof p.nome === 'string' ? limpaNome(p.nome) : '',
    amigos: lista(p.amigos).map(valida).filter((a) => a !== null),
    efeitos: p.efeitos !== false,
    em: num(p.em),
    dono: typeof p.dono === 'string' ? p.dono : '',
    visual: limpaVisual(p.visual),
    comprados: lista(p.comprados).filter((d): d is string => typeof d === 'string'),
  }
}

/** Acerta a sequência depois de dias sem jogar: usa os gelos se cobrirem todas as faltas, senão zera. */
export function viraDia(p: Progresso, hoje: number): Progresso {
  const faltas = hoje - p.ultimoDia - 1
  if (!p.sequencia || faltas <= 0) return p
  if (faltas > p.gelos) return { ...p, sequencia: 0 }
  const congelados = Array.from({ length: faltas }, (_, i) => p.ultimoDia + 1 + i)
  return { ...p, gelos: p.gelos - faltas, congelados: [...p.congelados, ...congelados], ultimoDia: hoje - 1 }
}

export function missoes(p: Progresso, hoje: number) {
  const h = p.hoje.dia === hoje ? p.hoje : { xp: 0, licoes: 0, seguidas: 0, perfeitas: 0 }
  const metaXp = [30, 40, 50][hoje % 3]
  return [
    { texto: `Ganhe ${metaXp} XP`, feito: h.xp, meta: metaXp },
    { texto: 'Termine 2 lições', feito: h.licoes, meta: 2 },
    hoje % 2
      ? { texto: 'Acerte 5 seguidas', feito: h.seguidas, meta: 5 }
      : { texto: 'Faça uma lição sem errar', feito: h.perfeitas, meta: 1 },
  ].map((m) => ({ ...m, feito: Math.min(m.feito, m.meta), premio: PREMIO_MISSAO }))
}
const prontas = (p: Progresso, hoje: number) => missoes(p, hoje).filter((m) => m.feito >= m.meta).map((m) => m.texto)

export function conclui(antes: Progresso, r: Resultado, hoje: number): Progresso {
  const p = viraDia(antes, hoje)
  const aves = { ...p.aves }
  for (const id of r.ids) {
    const a = aves[id]
    if (r.erradas.has(id)) aves[id] = { caixa: 0, vence: hoje + INTERVALOS[0] }
    else if (!a) aves[id] = { caixa: 1, vence: hoje + INTERVALOS[1] }
    else if (a.vence <= hoje) {
      const caixa = Math.min(a.caixa + 1, INTERVALOS.length - 1)
      aves[id] = { caixa, vence: hoje + INTERVALOS[caixa] }
    } // repetir a lição antes da hora não adianta a revisão
  }
  const xp = xpDaLicao(r.acertos)
  const sequencia = p.ultimoDia === hoje && p.sequencia ? p.sequencia : p.sequencia + 1
  const h = p.hoje.dia === hoje ? p.hoje : { dia: hoje, xp: 0, licoes: 0, seguidas: 0, perfeitas: 0 }
  const desafioNovo = r.desafio && !p.desafios.includes(r.desafio)
  const novo: Progresso = {
    ...p, aves, sequencia, recorde: Math.max(p.recorde, sequencia), ultimoDia: hoje, xp: p.xp + xp,
    dias: { ...p.dias, [hoje]: (p.dias[hoje] ?? 0) + xp },
    desafios: desafioNovo ? [...p.desafios, r.desafio!] : p.desafios,
    hoje: {
      dia: hoje, xp: h.xp + xp, licoes: h.licoes + 1, seguidas: Math.max(h.seguidas, r.seguidas),
      perfeitas: h.perfeitas + (r.acertos === r.total ? 1 : 0),
    },
  }
  const missoesNovas = prontas(novo, hoje).length - prontas(p, hoje).length
  return { ...novo, sementes: p.sementes + 10 + (desafioNovo ? 20 : 0) + PREMIO_MISSAO * missoesNovas }
}

export function ganhos(antes: Progresso, depois: Progresso, hoje: number): Ganhos {
  const ja = prontas(antes, hoje)
  return {
    xp: depois.xp - antes.xp, sementes: depois.sementes - antes.sementes,
    missoes: prontas(depois, hoje).filter((m) => !ja.includes(m)), primeiraDoDia: antes.ultimoDia !== hoje, novidades: novidades(antes, depois),
  }
}

export const compraGelo = (p: Progresso): Progresso =>
  p.gelos < MAX_GELOS && p.sementes >= PRECO_GELO ? { ...p, gelos: p.gelos + 1, sementes: p.sementes - PRECO_GELO } : p

export const noFeito = (p: Progresso, no: No) =>
  no.tipo === 'desafio' ? p.desafios.includes(no.chave) : no.alvos.every((e) => p.aves[e.id])

export function meuCartao(p: Progresso, hoje: number): Cartao {
  const xpSemana = Object.entries(p.dias).reduce((n, [d, x]) => n + (semanaDe(Number(d)) === semanaDe(hoje) ? x : 0), 0)
  return { id: p.id, nome: p.nome, dia: hoje, xp: p.xp, xpSemana, sequencia: p.sequencia, aves: Object.keys(p.aves).length }
}

/** Pássaros a revisar: primeiro os menos firmes, depois os que esperam há mais tempo. */
export function paraRevisar(p: Progresso, especies: Especie[], hoje: number): Especie[] {
  return especies.filter((e) => p.aves[e.id]?.vence <= hoje)
    .sort((a, b) => p.aves[a.id].caixa - p.aves[b.id].caixa || p.aves[a.id].vence - p.aves[b.id].vence)
}
export const proximaRevisao = (pendentes: Especie[]) => pendentes.slice(0, POR_REVISAO)

/** Junta o progresso de dois aparelhos da mesma conta. `local` manda nas preferências e nos empates. */
export function une(local: Progresso, outro: Progresso): Progresso {
  const base = local.em > outro.em || (local.em === outro.em && local.ultimoDia >= outro.ultimoDia) ? local : outro
  const resto = base === local ? outro : local
  const recente = resto.ultimoDia > base.ultimoDia ? resto : base
  const dias = { ...resto.dias }
  for (const [d, x] of Object.entries(base.dias)) dias[Number(d)] = Math.max(x, dias[Number(d)] ?? 0)
  return {
    ...base, regiao: local.regiao, efeitos: local.efeitos, dono: local.dono, amigos: local.amigos,
    nome: base.nome || resto.nome, xp: Math.max(base.xp, resto.xp), recorde: Math.max(base.recorde, resto.recorde),
    sequencia: recente.sequencia, ultimoDia: recente.ultimoDia, hoje: resto.hoje.dia > base.hoje.dia ? resto.hoje : base.hoje,
    aves: { ...resto.aves, ...base.aves }, dias,
    congelados: [...new Set([...base.congelados, ...resto.congelados])].sort((a, b) => a - b),
    desafios: [...new Set([...base.desafios, ...resto.desafios])].sort(),
    comprados: [...new Set([...base.comprados, ...resto.comprados])].sort(),
  }
}

/** Progresso deste aparelho depois de ler o da conta. `apelido` é o nome escolhido ao criar a conta. */
export function juntaConta(local: Progresso, remoto: Progresso | null, conta: string, hoje: number, apelido = ''): Progresso {
  let p: Progresso
  if (local.dono && local.dono !== conta) {
    // O que está aqui é de outra pessoa: não mistura
    p = { ...(remoto ?? interpreta(null, hoje)), regiao: local.regiao, efeitos: local.efeitos }
  } else if (!remoto) p = local
  else p = une(local.dono ? local : { ...local, em: -1, ultimoDia: Math.min(local.ultimoDia, remoto.ultimoDia || local.ultimoDia) }, remoto)
  if (!remoto && apelido) p = { ...p, nome: limpaNome(apelido) }
  return viraDia({ ...p, dono: conta }, hoje)
}

/** Parte que vai para a conta, em texto, para comparar e guardar. */
export const paraNuvem = (p: Progresso) => JSON.stringify({ ...p, regiao: null, efeitos: true, amigos: [], dono: '' })

export function useProgresso() {
  const [p, setP] = useState(() => {
    let texto: string | null = null
    try { texto = localStorage.getItem(CHAVE) } catch { /* armazenamento bloqueado */ }
    return viraDia(interpreta(texto, diaDe()), diaDe())
  })
  useEffect(() => {
    try { localStorage.setItem(CHAVE, JSON.stringify(p)) } catch { /* modo privado: vale só nesta visita */ }
  }, [p])
  // O app pode ficar aberto de um dia para o outro
  const [hoje, setHoje] = useState(diaDe)
  useEffect(() => {
    const f = () => { if (!document.hidden) { setHoje(diaDe()); setP((x) => viraDia(x, diaDe())) } }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return {
    p, hoje,
    muda: (parte: Partial<Pick<Progresso, 'regiao' | 'nome' | 'efeitos' | 'amigos'>>) => setP((x) => ({ ...x, ...parte, em: parte.nome === undefined ? x.em : Date.now() })),
    compra: () => setP((x) => { const y = compraGelo(x); return y === x ? x : { ...y, em: Date.now() } }),
    veste: (escolha: AveDesenhada | Item) => setP((x) => { const y = veste(x, escolha); return y === x ? x : { ...y, em: Date.now() } }),
    compraItem: (i: AveDesenhada | Item) => setP((x) => { const y = compraItem(x, i); return y === x ? x : { ...y, em: Date.now() } }),
    aplica: setP,
    adiciona: (c: Cartao) => setP((x) => ({ ...x, amigos: junta(x.amigos, c) })),
    concluiLicao: (r: Resultado): Ganhos => {
      const dia = diaDe(), novo = { ...conclui(p, r, dia), em: Date.now() }
      setHoje(dia); setP(novo)
      return ganhos(p, novo, dia)
    },
  }
}
