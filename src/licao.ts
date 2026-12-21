import { catalogo, type Assunto, type Grupo, type Modo, type Opcao, type Unidade } from './catalogo'
import { DO, raizesPara } from './musica'

export type Tipo = 'ouvir-nome' | 'ouvir-figura' | 'escolhe-som' | 'ver-nome' | 'nome-figura' | 'ver-tecla' | 'nome-tecla'
/** O que as perguntas pedem mais: nomes e pauta, o instrumento de quem joga, ou os dois. */
export type Foco = 'teoria' | 'tudo' | 'instrumento'
export const FOCOS: Foco[] = ['teoria', 'tudo', 'instrumento']
export type Passo =
  | { tipo: 'conhecer'; alvo: Opcao }
  | { tipo: Tipo; alvo: Opcao; opcoes: Opcao[] }
export type Exercicio = Extract<Passo, { opcoes: Opcao[] }>

type Sorteio = () => number
const OUVIDO: Tipo[] = ['ouvir-nome', 'ouvir-figura', 'escolhe-som'], LEITURA: Tipo[] = ['ver-nome', 'nome-figura', 'ver-tecla']
const TIPOS: Record<Grupo, Tipo[]> = { nota: OUVIDO, intervalo: OUVIDO, acorde: OUVIDO, escala: OUVIDO, sol: LEITURA, fa: LEITURA, ritmo: ['ouvir-figura', 'escolhe-som'] }
// Só notas e leitura têm desenho do instrumento; nos outros grupos o foco não muda nada
const NO_FOCO: Record<Foco, Partial<Record<Grupo, Tipo[]>>> = {
  teoria: { nota: ['ouvir-nome', 'escolhe-som'], sol: ['ver-nome', 'nome-figura'], fa: ['ver-nome', 'nome-figura'] },
  tudo: {},
  instrumento: { nota: ['ouvir-figura', 'escolhe-som'], sol: ['ver-tecla', 'nome-tecla'], fa: ['ver-tecla', 'nome-tecla'] },
}
export const tiposDe = (g: Grupo, foco: Foco = 'tudo') => NO_FOCO[foco][g] ?? TIPOS[g]
const MODOS: Record<Grupo, Modo[]> = { nota: ['sobe'], intervalo: ['sobe', 'desce', 'junto'], acorde: ['sobe', 'junto'], escala: ['sobe', 'desce'], sol: ['sobe'], fa: ['sobe'], ritmo: ['sobe'] }

export function embaralha<T>(itens: readonly T[], sorteio: Sorteio = Math.random): T[] {
  const a = [...itens]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface No { tipo: 'licao' | 'desafio'; alvos: Assunto[]; reforco: Assunto[]; chave: string }

/** Passos de uma unidade na trilha: uma ou duas lições e um desafio com tudo. */
export function nosDaUnidade({ assuntos }: Unidade): No[] {
  const chave = assuntos.map((e) => e.id).sort((a, b) => a - b).join('-')
  const inicio = assuntos.slice(0, 3), resto = assuntos.slice(3)
  return [
    { tipo: 'licao', alvos: inicio, reforco: [], chave: `${chave}/1` },
    ...(resto.length ? [{ tipo: 'licao' as const, alvos: resto, reforco: inicio, chave: `${chave}/2` }] : []),
    { tipo: 'desafio', alvos: assuntos, reforco: [], chave },
  ]
}

/**
 * Cada alvo aparece em dois exercícios de tipos diferentes; os novos são apresentados antes.
 * `reforco` são assuntos da lição anterior, com um exercício cada.
 * As alternativas erradas são do mesmo grupo, de preferência da própria lição, e nunca têm o mesmo rótulo da certa.
 */
export function montaLicao(alvos: Assunto[], conhecidos: ReadonlySet<number>, reforco: Assunto[] = [], foco: Foco = 'tudo', sorteio: Sorteio = Math.random): Passo[] {
  const um = <T,>(x: readonly T[]) => x[Math.floor(sorteio() * x.length)]
  const daqui = [...alvos, ...reforco]
  const exercicio = (a: Assunto, rodada: number, i: number): Exercicio => {
    const pos = catalogo.indexOf(a)
    const mesmos = catalogo.filter((x) => x.grupo === a.grupo && x.id !== a.id)
    const vizinhos = embaralha(mesmos.filter((x) => daqui.includes(x)), sorteio)
    const perto = mesmos.filter((x) => !daqui.includes(x)).sort((x, y) => Math.abs(catalogo.indexOf(x) - pos) - Math.abs(catalogo.indexOf(y) - pos))
    const todos = [a]
    for (const x of [...vizinhos.slice(0, 2), ...embaralha(perto.slice(0, 5), sorteio), ...vizinhos.slice(2), ...perto.slice(5)]) {
      if (todos.length < 4 && todos.every((y) => y.rotulo !== x.rotulo)) todos.push(x)
    }
    // Na segunda rodada muda o tom e o jeito de tocar, para aprender a relação e não o som de um exemplo
    const modo = rodada ? um(MODOS[a.grupo]) : 'sobe'
    const tom = !rodada || a.ritmo || a.passo !== undefined ? DO : a.grupo === 'nota' ? um([DO, DO + 7]) : um(raizesPara(todos.flatMap((x) => x.saltos!)))
    const opcoes = todos.map((assunto) => ({ assunto, tom, modo })), tipos = tiposDe(a.grupo, foco)
    return { tipo: tipos[(i + rodada) % tipos.length], alvo: opcoes[0], opcoes: embaralha(opcoes, sorteio) }
  }
  const ordem = embaralha(alvos, sorteio)
  const passos: Passo[] = []
  ordem.forEach((a, i) => {
    if (!conhecidos.has(a.id)) passos.push({ tipo: 'conhecer', alvo: { assunto: a, tom: DO, modo: 'sobe' } })
    passos.push(exercicio(a, 0, i))
  })
  passos.push(...embaralha([...ordem.map((a, i) => exercicio(a, 1, i)), ...reforco.map((a, i) => exercicio(a, 1, i))], sorteio))
  return passos
}

export const TAMANHOS = [4, 6, 10] // assuntos por treino; cada um vira duas perguntas

/** Assuntos de um treino livre: primeiro os que mais se erra, depois os que já venceram, o resto sorteado. */
export function escolheTreino(escolhidos: Assunto[], tamanho: number, peso: (a: Assunto) => number, sorteio: Sorteio = Math.random): Assunto[] {
  return embaralha(escolhidos, sorteio).sort((a, b) => peso(b) - peso(a)).slice(0, tamanho)
}
