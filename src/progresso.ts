import { ehMusica, estrelasDe, musicas, PREMIO_ESTRELA, type MusicaId } from './bateria'
import { useEffect, useState } from 'react'
import { junta, limpaNome, semanaDe, valida, type Cartao } from './amigos'
import { TRILHAS, type Assunto, type Trilha } from './catalogo'
import { nivelDe } from './nivel'
import { FOCOS, type Foco, type No } from './licao'
import { codigoVisual, compraPeca, ehPeca, ganhou, limpaVisual, sorteia, veste, type Peca, type Visual } from './visual'

/** caixa: quanto maior, mais bem aprendido. vence: dia em que volta para revisão. */
interface Memoria { caixa: number; vence: number }
interface Placar { dia: number; xp: number; licoes: number; seguidas: number; perfeitas: number }
/** Alguém inventado para completar a banda. Sem nome, vale o do astro. */
export interface Ficticio { id: string; nome: string; visual: Visual }
export interface Progresso {
  trilha: Trilha | null
  xp: number
  sequencia: number
  recorde: number
  ultimoDia: number
  /** O que já foi aprendido, por id do catálogo */
  sabidos: Record<number, Memoria>
  /** Quanto cada assunto anda sendo errado: sobe 2 a cada lição com erro, desce 1 a cada lição sem */
  erros: Record<number, number>
  /** O que as perguntas pedem mais. Fica só neste aparelho, como a trilha */
  foco: Foco
  palhetas: number
  gelos: number
  congelados: number[]
  /** XP ganho em cada dia jogado */
  dias: Record<number, number>
  desafios: string[]
  visual: Visual
  /** Astros e itens comprados com palhetas */
  comprados: Peca[]
  hoje: Placar
  id: string
  nome: string
  amigos: Cartao[]
  ficticios: Ficticio[]
  /** Melhor resultado em cada música do minigame de bateria, em % */
  bateria: Partial<Record<MusicaId, number>>
  /** Notas e acordes certos tocando tablatura: na semana (para o ranking) e no total */
  tabs: { semana: number; notas: number; total: number }
  efeitos: boolean
  /** Neve caindo na página da banda */
  neve: boolean
  /** Momento da última mudança que vai para a conta: decide qual aparelho tem o dado mais novo */
  em: number
  /** Conta à qual este progresso pertence, ou vazio */
  dono: string
}
export interface Resultado { ids: number[]; erradas: ReadonlySet<number>; acertos: number; total: number; seguidas: number; desafio?: string }
export interface Ganhos { xp: number; palhetas: number; missoes: string[]; primeiraDoDia: boolean; /** Nível novo, se subiu */ nivel: number | null; /** Astros e itens liberados agora */ pecas: Peca[] }

const CHAVE = 'note-progresso'
const INTERVALOS = [1, 2, 4, 8, 16, 32] // dias até a próxima revisão, por caixa
const POR_REVISAO = 5
export const PRECO_GELO = 100
export const MAX_GELOS = 2
const PREMIO_MISSAO = 15
const MAX_ERROS = 9

/** Número do dia no fuso de quem joga. */
export const diaDe = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5
export const xpDaLicao = (acertos: number) => 10 + 2 * acertos

export const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('')

const ehId = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9]{6,24}$/.test(x)

export function interpreta(texto: string | null): Progresso {
  let p: Record<string, unknown> = {}
  try { const j = JSON.parse(texto ?? '{}'); if (j && typeof j === 'object') p = j } catch { /* dado estragado: começa do zero */ }
  const num = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0)
  const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
  const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})

  const sabidos: Record<number, Memoria> = {}
  for (const [id, v] of Object.entries(obj(p.sabidos))) {
    const a = obj(v)
    if (num(Number(id))) sabidos[Number(id)] = { caixa: Math.min(num(a.caixa), INTERVALOS.length - 1), vence: num(a.vence) }
  }
  const erros: Record<number, number> = {}
  for (const [id, x] of Object.entries(obj(p.erros))) if (num(Number(id)) && num(x)) erros[Number(id)] = Math.min(num(x), MAX_ERROS)
  const sequencia = num(p.sequencia), ultimoDia = num(p.ultimoDia)
  const dias: Record<number, number> = {}
  for (const [d, x] of Object.entries(obj(p.dias))) if (num(Number(d))) dias[Number(d)] = num(x)
  const bateria: Progresso['bateria'] = {}
  for (const [m, x] of Object.entries(obj(p.bateria))) if (ehMusica(m) && num(x)) bateria[m] = Math.min(num(x), 100)
  const h = obj(p.hoje), tb = obj(p.tabs)
  return {
    trilha: typeof p.trilha === 'string' && Object.hasOwn(TRILHAS, p.trilha) ? (p.trilha as Trilha) : null,
    xp: num(p.xp), sequencia, recorde: Math.max(num(p.recorde), sequencia), ultimoDia, sabidos, erros, dias,
    foco: FOCOS.includes(p.foco as Foco) ? (p.foco as Foco) : 'tudo',
    palhetas: num(p.palhetas ?? p.sementes),
    gelos: p.gelos === undefined ? 1 : Math.min(num(p.gelos), MAX_GELOS), // o primeiro é presente
    congelados: lista(p.congelados).filter((d): d is number => num(d) > 0),
    desafios: lista(p.desafios).filter((d): d is string => typeof d === 'string'),
    visual: limpaVisual(p.visual), comprados: lista(p.comprados).filter(ehPeca),
    hoje: { dia: num(h.dia), xp: num(h.xp), licoes: num(h.licoes), seguidas: num(h.seguidas), perfeitas: num(h.perfeitas) },
    id: ehId(p.id) ? p.id : novoId(),
    nome: typeof p.nome === 'string' ? limpaNome(p.nome) : '',
    amigos: lista(p.amigos).map(valida).filter((a) => a !== null),
    ficticios: lista(p.ficticios).map(obj).filter((f) => ehId(f.id)).map((f) => ({ id: f.id as string, nome: typeof f.nome === 'string' ? limpaNome(f.nome) : '', visual: limpaVisual(f.visual) })),
    bateria, tabs: { semana: num(tb.semana), notas: num(tb.notas), total: Math.max(num(tb.total), num(tb.notas)) },
    efeitos: p.efeitos !== false, neve: p.neve !== false, em: num(p.em), dono: typeof p.dono === 'string' ? p.dono : '',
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
  const sabidos = { ...p.sabidos }, erros = { ...p.erros }
  for (const id of r.ids) {
    const e = r.erradas.has(id) ? Math.min((erros[id] ?? 0) + 2, MAX_ERROS) : (erros[id] ?? 0) - 1
    if (e > 0) erros[id] = e
    else delete erros[id]
    const a = sabidos[id]
    if (r.erradas.has(id)) sabidos[id] = { caixa: 0, vence: hoje + INTERVALOS[0] }
    else if (!a) sabidos[id] = { caixa: 1, vence: hoje + INTERVALOS[1] }
    else if (a.vence <= hoje) {
      const caixa = Math.min(a.caixa + 1, INTERVALOS.length - 1)
      sabidos[id] = { caixa, vence: hoje + INTERVALOS[caixa] }
    } // repetir a lição antes da hora não adianta a revisão
  }
  const xp = xpDaLicao(r.acertos)
  const sequencia = p.ultimoDia === hoje && p.sequencia ? p.sequencia : p.sequencia + 1
  const h = p.hoje.dia === hoje ? p.hoje : { dia: hoje, xp: 0, licoes: 0, seguidas: 0, perfeitas: 0 }
  const desafioNovo = r.desafio && !p.desafios.includes(r.desafio)
  const novo: Progresso = {
    ...p, sabidos, erros, sequencia, recorde: Math.max(p.recorde, sequencia), ultimoDia: hoje, xp: p.xp + xp,
    dias: { ...p.dias, [hoje]: (p.dias[hoje] ?? 0) + xp },
    desafios: desafioNovo ? [...p.desafios, r.desafio!] : p.desafios,
    hoje: {
      dia: hoje, xp: h.xp + xp, licoes: h.licoes + 1, seguidas: Math.max(h.seguidas, r.seguidas),
      perfeitas: h.perfeitas + (r.acertos === r.total ? 1 : 0),
    },
  }
  const missoesNovas = prontas(novo, hoje).length - prontas(p, hoje).length
  return { ...novo, palhetas: p.palhetas + 10 + (desafioNovo ? 20 : 0) + PREMIO_MISSAO * missoesNovas }
}

export function ganhos(antes: Progresso, depois: Progresso, hoje: number): Ganhos {
  const ja = prontas(antes, hoje)
  return {
    xp: depois.xp - antes.xp, palhetas: depois.palhetas - antes.palhetas,
    missoes: prontas(depois, hoje).filter((m) => !ja.includes(m)), primeiraDoDia: antes.ultimoDia !== hoje,
    nivel: nivelDe(depois.xp) > nivelDe(antes.xp) ? nivelDe(depois.xp) : null, pecas: ganhou(antes, depois),
  }
}

export const compraGelo = (p: Progresso): Progresso =>
  p.gelos < MAX_GELOS && p.palhetas >= PRECO_GELO ? { ...p, gelos: p.gelos + 1, palhetas: p.palhetas - PRECO_GELO } : p

/** Guarda o recorde da música e paga as estrelas novas. */
export function tocouBateria(p: Progresso, m: MusicaId, pct: number): Progresso {
  const antes = p.bateria[m] ?? 0
  if (pct <= antes) return p
  return { ...p, bateria: { ...p.bateria, [m]: pct }, palhetas: p.palhetas + PREMIO_ESTRELA * (estrelasDe(pct) - estrelasDe(antes)) }
}

/** XP por tocar: bateria rende pela porcentagem; tablatura, pelas notas certas. */
export const xpDaBateria = (pct: number) => Math.round(Math.min(Math.max(pct, 0), 100) / 5)
export const xpDaTab = (acertos: number) => Math.min(30, Math.round(acertos / 2))

/** Tocar também conta: soma XP no dia e na semana, mantém a sequência e completa a missão de XP. */
export function pratica(antes: Progresso, xp: number, hoje: number): Progresso {
  if (xp <= 0) return antes
  const p = viraDia(antes, hoje)
  const sequencia = p.ultimoDia === hoje && p.sequencia ? p.sequencia : p.sequencia + 1
  const h = p.hoje.dia === hoje ? p.hoje : { dia: hoje, xp: 0, licoes: 0, seguidas: 0, perfeitas: 0 }
  const novo: Progresso = {
    ...p, sequencia, recorde: Math.max(p.recorde, sequencia), ultimoDia: hoje, xp: p.xp + xp,
    dias: { ...p.dias, [hoje]: (p.dias[hoje] ?? 0) + xp }, hoje: { ...h, dia: hoje, xp: h.xp + xp },
  }
  return { ...novo, palhetas: novo.palhetas + PREMIO_MISSAO * (prontas(novo, hoje).length - prontas(p, hoje).length) }
}

/** Soma as notas certas de uma vez tocando tablatura. */
export function tocouTab(p: Progresso, acertos: number, hoje: number): Progresso {
  if (acertos <= 0) return p
  const semana = semanaDe(hoje), notas = (p.tabs.semana === semana ? p.tabs.notas : 0) + acertos
  return pratica({ ...p, tabs: { semana, notas, total: p.tabs.total + acertos } }, xpDaTab(acertos), hoje)
}

export const noFeito = (p: Progresso, no: No) =>
  no.tipo === 'desafio' ? p.desafios.includes(no.chave) : no.alvos.every((e) => p.sabidos[e.id])

export function meuCartao(p: Progresso, hoje: number): Cartao {
  const xpSemana = Object.entries(p.dias).reduce((n, [d, x]) => n + (semanaDe(Number(d)) === semanaDe(hoje) ? x : 0), 0)
  return {
    id: p.id, nome: p.nome, dia: hoje, xp: p.xp, xpSemana, sequencia: p.sequencia, sabidos: Object.keys(p.sabidos).length, visual: codigoVisual(p.visual),
    ...(Object.keys(p.bateria).length ? { bateria: p.bateria } : {}), tabs: p.tabs.semana === semanaDe(hoje) ? p.tabs.notas : 0,
  }
}

/** O que revisar: primeiro os menos firmes, depois os que esperam há mais tempo. */
export function paraRevisar(p: Progresso, assuntos: Assunto[], hoje: number): Assunto[] {
  return assuntos.filter((e) => p.sabidos[e.id]?.vence <= hoje)
    .sort((a, b) => p.sabidos[a.id].caixa - p.sabidos[b.id].caixa || p.sabidos[a.id].vence - p.sabidos[b.id].vence)
}
/** Os assuntos que mais se erra, do pior para o melhor. */
export const pontosFracos = (p: Progresso, assuntos: Assunto[]): Assunto[] =>
  assuntos.filter((e) => p.erros[e.id]).sort((a, b) => p.erros[b.id] - p.erros[a.id])

export const proximaRevisao = (pendentes: Assunto[]) => pendentes.slice(0, POR_REVISAO)

/** Junta o progresso de dois aparelhos da mesma conta. `local` manda nas preferências e nos empates. */
export function une(local: Progresso, outro: Progresso): Progresso {
  const base = local.em > outro.em || (local.em === outro.em && local.ultimoDia >= outro.ultimoDia) ? local : outro
  const resto = base === local ? outro : local
  const recente = resto.ultimoDia > base.ultimoDia ? resto : base
  const dias = { ...resto.dias }
  for (const [d, x] of Object.entries(base.dias)) dias[Number(d)] = Math.max(x, dias[Number(d)] ?? 0)
  const bateria = { ...resto.bateria }
  for (const m of musicas) if (base.bateria[m]) bateria[m] = Math.max(base.bateria[m], bateria[m] ?? 0)
  const [ta, tb] = [base.tabs, resto.tabs]
  const tabs = { semana: Math.max(ta.semana, tb.semana), notas: ta.semana === tb.semana ? Math.max(ta.notas, tb.notas) : (ta.semana > tb.semana ? ta : tb).notas, total: Math.max(ta.total, tb.total) }
  return {
    ...base, bateria, tabs, trilha: local.trilha, foco: local.foco, efeitos: local.efeitos, neve: local.neve, dono: local.dono, amigos: local.amigos,
    nome: base.nome || resto.nome, xp: Math.max(base.xp, resto.xp), recorde: Math.max(base.recorde, resto.recorde),
    sequencia: recente.sequencia, ultimoDia: recente.ultimoDia, hoje: resto.hoje.dia > base.hoje.dia ? resto.hoje : base.hoje,
    sabidos: { ...resto.sabidos, ...base.sabidos }, erros: { ...resto.erros, ...base.erros }, dias,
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
    p = { ...(remoto ?? interpreta(null)), trilha: local.trilha, foco: local.foco, efeitos: local.efeitos, neve: local.neve }
  } else if (!remoto) p = local
  else if (local.dono) p = une(local, remoto)
  else {
    // Primeira vez neste aparelho: a conta manda, mas a banda inventada aqui vai junto
    p = une({ ...local, em: -1, ultimoDia: Math.min(local.ultimoDia, remoto.ultimoDia || local.ultimoDia) }, remoto)
    p = { ...p, ficticios: [...p.ficticios, ...local.ficticios.filter((f) => !p.ficticios.some((x) => x.id === f.id))] }
  }
  if (!remoto && !p.nome) p = { ...p, nome: limpaNome(apelido) }
  return viraDia({ ...p, dono: conta }, hoje)
}

/** Parte que vai para a conta, em texto, para comparar e guardar. */
export const paraNuvem = (p: Progresso) => JSON.stringify({ ...p, trilha: null, foco: 'tudo', efeitos: true, neve: true, amigos: [], dono: '' })

export function useProgresso() {
  const [p, setP] = useState(() => {
    let texto: string | null = null
    try { texto = localStorage.getItem(CHAVE) } catch { /* armazenamento bloqueado */ }
    return viraDia(interpreta(texto), diaDe())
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
  const mexe = (f: (x: Progresso) => Progresso) => setP((x) => { const y = f(x); return y === x ? x : { ...y, em: Date.now() } })
  return {
    p, hoje,
    /** Trilha, sons e cartões recebidos por link ficam só neste aparelho */
    ajusta: (parte: Partial<Pick<Progresso, 'trilha' | 'foco' | 'efeitos' | 'neve' | 'amigos'>>) => setP((x) => ({ ...x, ...parte })),
    muda: (parte: Partial<Pick<Progresso, 'nome' | 'ficticios'>>) => mexe((x) => ({ ...x, ...parte })),
    compra: () => mexe(compraGelo),
    salvaFicticio: (f: Ficticio) => mexe((a) => ({ ...a, ficticios: a.ficticios.some((x) => x.id === f.id) ? a.ficticios.map((x) => (x.id === f.id ? f : x)) : [...a.ficticios, f] })),
    veste: (x: Peca) => mexe((a) => veste(a, x)),
    compraPeca: (x: Peca) => mexe((a) => compraPeca(a, x)),
    sorteia: () => mexe((a) => sorteia(a)),
    /** Devolve quanto rendeu */
    tocaBateria: (m: MusicaId, pct: number) => {
      const dia = diaDe(), f = (a: Progresso) => pratica(tocouBateria(a, m, pct), xpDaBateria(pct), dia), depois = f(p)
      setHoje(dia); mexe(f)
      return { palhetas: depois.palhetas - p.palhetas, xp: depois.xp - p.xp }
    },
    tocaTab: (acertos: number) => {
      const dia = diaDe(), depois = tocouTab(p, acertos, dia)
      setHoje(dia); mexe((a) => tocouTab(a, acertos, dia))
      return { palhetas: depois.palhetas - p.palhetas, xp: depois.xp - p.xp }
    },
    aplica: setP,
    adiciona: (c: Cartao) => setP((x) => ({ ...x, amigos: junta(x.amigos, c) })),
    concluiLicao: (r: Resultado): Ganhos => {
      const dia = diaDe(), novo = { ...conclui(p, r, dia), em: Date.now() }
      setHoje(dia); setP(novo)
      return ganhos(p, novo, dia)
    },
  }
}
