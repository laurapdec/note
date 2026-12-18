import { CLAVES, DO, letraDe, lugarNaPauta, midiDe, sobe, type Clave, type Salto } from './musica'

export type Grupo = 'nota' | 'intervalo' | 'acorde' | 'escala' | 'sol' | 'fa' | 'ritmo'
/** Uma coisa que se aprende. `id` fica guardado no progresso: não pode mudar. */
export interface Assunto {
  id: number
  grupo: Grupo
  nome: string
  /** Nome nas alternativas; na leitura, duas notas de lugares diferentes podem ter o mesmo */
  rotulo: string
  dica: string
  saltos?: readonly Salto[]
  passo?: number
  /** Tempos de cada figura em 4/4; negativo é pausa */
  ritmo?: readonly number[]
}
export interface Unidade { titulo: string; assuntos: Assunto[] }

const simples = (grupo: Grupo, [id, nome, dica, saltos]: [number, string, string, Salto[]]): Assunto => ({ id, grupo, nome, rotulo: nome, dica, saltos })

const notas = ([
  ['Dó', 'É a nossa casa: a nota que toca primeiro.', [0, 0]], ['Dó♯', 'O vizinho mais apertado do dó.', [0, 1]], ['Ré', 'Um passo acima do dó.', [1, 2]],
  ['Ré♯', 'Um degrau antes do mi. Tem som mais triste que ele.', [1, 3]], ['Mi', 'Com o dó, soa claro e alegre.', [2, 4]], ['Fá', 'Parece querer descer para o mi.', [3, 5]],
  ['Fá♯', 'Bem no meio da oitava. É a mais tensa com o dó.', [3, 6]], ['Sol', 'Firme e estável com o dó, como em "Brilha, brilha, estrelinha".', [4, 7]],
  ['Sol♯', 'Logo acima do sol, com um ar de suspense.', [4, 8]], ['Lá', 'A nota dos diapasões: 440 Hz.', [5, 9]], ['Lá♯', 'Um passo antes do próximo dó.', [5, 10]], ['Si', 'Pede para subir e chegar no próximo dó.', [6, 11]],
] as [string, string, Salto][]).map(([nome, dica, salto], i): Assunto => ({ id: 100 + i, grupo: 'nota', nome, rotulo: nome, dica, saltos: [salto] }))

const intervalos = ([
  [1, 'Segunda menor', 'O suspense do filme "Tubarão".', [1, 1]], [2, 'Segunda maior', 'O começo de "Parabéns pra você".', [1, 2]],
  [3, 'Terça menor', 'A canção de ninar de Brahms.', [2, 3]], [4, 'Terça maior', '"Oh, When the Saints Go Marching In".', [2, 4]],
  [5, 'Quarta justa', 'O começo do Hino Nacional: "Ouviram".', [3, 5]], [6, 'Trítono', 'Tenso e instável: "Maria", de West Side Story.', [3, 6]],
  [7, 'Quinta justa', '"Brilha, brilha, estrelinha".', [4, 7]], [8, 'Sexta menor', 'O começo de "Manhã de Carnaval".', [5, 8]],
  [9, 'Sexta maior', '"My Bonnie Lies Over the Ocean".', [5, 9]], [10, 'Sétima menor', '"Somewhere", de West Side Story.', [6, 10]],
  [11, 'Sétima maior', 'O começo do refrão de "Take On Me".', [6, 11]], [12, 'Oitava justa', 'A mesma nota, mais aguda: "Over the Rainbow".', [7, 12]],
] as [number, string, string, Salto][]).map(([n, nome, dica, salto]) => simples('intervalo', [200 + n, nome, dica, [[0, 0], salto]]))

const acordes = ([
  [301, 'Maior', 'Claro e alegre.', [[0, 0], [2, 4], [4, 7]]], [302, 'Menor', 'Mais escuro e triste: a terça desce meio tom.', [[0, 0], [2, 3], [4, 7]]],
  [303, 'Diminuto', 'Tenso e apertado: duas terças menores.', [[0, 0], [2, 3], [4, 6]]], [304, 'Aumentado', 'Estranho, parece flutuar: duas terças maiores.', [[0, 0], [2, 4], [4, 8]]],
  [305, 'Com sétima', 'Maior com sétima menor. Som de blues, pede resolução.', [[0, 0], [2, 4], [4, 7], [6, 10]]],
  [306, 'Sétima maior', 'Macio e sonhador, muito usado na bossa nova.', [[0, 0], [2, 4], [4, 7], [6, 11]]],
  [307, 'Menor com sétima', 'Triste, mas relaxado.', [[0, 0], [2, 3], [4, 7], [6, 10]]],
  [308, 'Meio-diminuto', 'Diminuto com sétima menor: melancólico e instável.', [[0, 0], [2, 3], [4, 6], [6, 10]]],
  [309, 'Quarta suspensa', 'Sem terça: nem alegre nem triste, quer resolver.', [[0, 0], [3, 5], [4, 7]]],
] as [number, string, string, Salto[]][]).map((a) => simples('acorde', a))

const escalas = ([
  [401, 'Escala maior', 'Dó, ré, mi, fá, sol, lá, si, dó.', [[0, 0], [1, 2], [2, 4], [3, 5], [4, 7], [5, 9], [6, 11], [7, 12]]],
  [402, 'Menor natural', 'Triste do começo ao fim.', [[0, 0], [1, 2], [2, 3], [3, 5], [4, 7], [5, 8], [6, 10], [7, 12]]],
  [403, 'Pentatônica maior', 'Só cinco notas, aberta e tranquila.', [[0, 0], [1, 2], [2, 4], [4, 7], [5, 9], [7, 12]]],
  [404, 'Pentatônica menor', 'Cinco notas: a base dos solos de rock.', [[0, 0], [2, 3], [3, 5], [4, 7], [6, 10], [7, 12]]],
  [405, 'Menor harmônica', 'Menor com um salto grande perto do fim.', [[0, 0], [1, 2], [2, 3], [3, 5], [4, 7], [5, 8], [6, 11], [7, 12]]],
  [406, 'Blues', 'Pentatônica menor com a nota "blue" no meio.', [[0, 0], [2, 3], [3, 5], [4, 6], [4, 7], [6, 10], [7, 12]]],
  [407, 'Dórica', 'Menor com a sexta mais clara.', [[0, 0], [1, 2], [2, 3], [3, 5], [4, 7], [5, 9], [6, 10], [7, 12]]],
  [408, 'Mixolídia', 'Maior com a sétima abaixada. Comum no baião.', [[0, 0], [1, 2], [2, 4], [3, 5], [4, 7], [5, 9], [6, 10], [7, 12]]],
  [409, 'Lídia', 'Maior com a quarta levantada: brilhante.', [[0, 0], [1, 2], [2, 4], [3, 6], [4, 7], [5, 9], [6, 11], [7, 12]]],
] as [number, string, string, Salto[]][]).map((a) => simples('escala', a))

/** Como lembrar a nota: a sequência de linhas ou espaços da clave. */
function dicaDeLeitura(clave: Clave, passo: number, lugar: string): string {
  const d = passo - CLAVES[clave], nome = clave === 'sol' ? 'sol' : 'fá'
  if (passo === DO) return `O dó central fica em uma linha extra ${clave === 'sol' ? 'abaixo da clave de sol' : 'acima da clave de fá'}.`
  if (d < 0 || d > 8) return `Na clave de ${nome}, fica ${lugar.startsWith('linha') ? `em uma ${lugar} da pauta` : lugar}.`
  const mesmas = (d % 2 ? [1, 3, 5, 7] : [0, 2, 4, 6, 8]).map((x) => letraDe(CLAVES[clave] + x).toLowerCase())
  return `${d % 2 ? 'Espaços' : 'Linhas'} da clave de ${nome}, de baixo para cima: ${mesmas.join(', ')}.`
}
const leitura = (clave: Clave, base: number, de: number, ate: number) => Array.from({ length: ate - de + 1 }, (_, i): Assunto => {
  const passo = de + i, letra = letraDe(passo), lugar = lugarNaPauta(clave, passo)
  return { id: base + passo, grupo: clave, nome: `${letra} (${lugar})`, rotulo: letra, dica: dicaDeLeitura(clave, passo, lugar), passo }
})
const sol = leitura('sol', 500, 28, 40), fa = leitura('fa', 600, 16, 28)

const ritmos = ([
  [701, 'Quatro semínimas', 'Um som em cada tempo.', [1, 1, 1, 1]], [702, 'Duas mínimas', 'Cada som dura dois tempos.', [2, 2]],
  [703, 'Semibreve', 'Um som só, do começo ao fim.', [4]], [704, 'Mínima e duas semínimas', 'Longo, curto, curto.', [2, 1, 1]],
  [705, 'Duas semínimas e mínima', 'Curto, curto, longo.', [1, 1, 2]],
  [706, 'Colcheias no primeiro tempo', 'Dois sons rápidos logo na entrada.', [0.5, 0.5, 1, 1, 1]], [707, 'Colcheias no segundo tempo', 'Os sons rápidos vêm depois do primeiro.', [1, 0.5, 0.5, 1, 1]],
  [708, 'Colcheias no terceiro tempo', 'Os sons rápidos ficam na segunda metade.', [1, 1, 0.5, 0.5, 1]], [709, 'Colcheias nos dois primeiros tempos', 'Quatro sons rápidos e dois normais.', [0.5, 0.5, 0.5, 0.5, 1, 1]],
  [710, 'Semínima pontuada', 'O ponto estica o som em metade: longo e curtinho.', [1.5, 0.5, 1, 1]], [711, 'Pausa no segundo tempo', 'Um silêncio logo depois do primeiro som.', [1, -1, 1, 1]],
  [712, 'Pausa no terceiro tempo', 'O silêncio vem na metade.', [1, 1, -1, 1]], [713, 'Síncope', 'O som longo cai fora do tempo. É o balanço do samba.', [0.5, 1, 0.5, 1, 1]],
  [714, 'Semicolcheias', 'Quatro sons em um tempo só.', [0.25, 0.25, 0.25, 0.25, 1, 1, 1]],
] as [number, string, string, number[]][]).map(([id, nome, dica, ritmo]): Assunto => ({ id, grupo: 'ritmo', nome, rotulo: nome, dica, ritmo }))

export const catalogo: Assunto[] = [...notas, ...intervalos, ...acordes, ...escalas, ...sol, ...fa, ...ritmos]
const porId = new Map(catalogo.map((a) => [a.id, a]))
const un = (titulo: string, ...ids: number[]): Unidade => ({ titulo, assuntos: ids.map((i) => porId.get(i)!) })

const N = [un('Primeiras notas', 100, 104, 107), un('Notas naturais', 102, 105, 109, 111), un('Sustenidos', 106, 108, 101, 103, 110)]
const I = [un('Primeiros intervalos', 212, 207, 204), un('Passos e quartas', 205, 202, 203), un('Saltos maiores', 209, 201, 211), un('Intervalos difíceis', 208, 210, 206)]
const A = [un('Tríades', 301, 302, 303, 304), un('Acordes com mais cor', 305, 306, 307, 308, 309)]
const E = [un('Primeiras escalas', 401, 402, 403, 404), un('Escalas com personalidade', 406, 405, 408, 407, 409)]
const S = [un('Clave de sol: linhas', 532, 530, 534, 536, 538), un('Clave de sol: espaços', 531, 533, 535, 537), un('Clave de sol: além da pauta', 528, 529, 539, 540)]
const F = [un('Clave de fá: linhas', 624, 618, 620, 622, 626), un('Clave de fá: espaços', 619, 621, 623, 625), un('Clave de fá: além da pauta', 628, 627, 617, 616)]
const R = [un('Figuras básicas', 701, 702, 703, 704, 705), un('Colcheias', 706, 707, 708, 709), un('Pontos, pausas e síncope', 710, 711, 712, 713, 714)]

export const TRILHAS = {
  completa: { nome: 'Completa', resumo: 'Um pouco de tudo, do zero', unidades: [N[0], S[0], R[0], I[0], N[1], S[1], A[0], I[1], R[1], N[2], S[2], E[0], I[2], F[0], A[1], R[2], I[3], F[1], E[1], F[2]] },
  notas: { nome: 'Notas', resumo: 'Reconheça cada nota de ouvido', unidades: N },
  intervalos: { nome: 'Intervalos', resumo: 'A distância entre duas notas', unidades: I },
  acordes: { nome: 'Acordes', resumo: 'Acordes e escalas', unidades: [A[0], E[0], A[1], E[1]] },
  partitura: { nome: 'Partitura', resumo: 'Leia as claves de sol e de fá', unidades: [...S, ...F] },
  ritmo: { nome: 'Ritmo', resumo: 'Ouça e leia as figuras', unidades: R },
} satisfies Record<string, { nome: string; resumo: string; unidades: Unidade[] }>
export type Trilha = keyof typeof TRILHAS
export const daTrilha = (t: Trilha): Assunto[] => TRILHAS[t].unidades.flatMap((u: Unidade) => u.assuntos)

/** Um assunto pronto para tocar e desenhar: em qual tom e de que jeito. */
export type Modo = 'sobe' | 'desce' | 'junto'
export interface Opcao { assunto: Assunto; tom: number; modo: Modo }
export const padrao = (assunto: Assunto): Opcao => ({ assunto, tom: DO, modo: 'sobe' })

export type Timbre = 'piano' | 'corda' | 'baixo' | 'voz' | 'fole' | 'sax' | 'barra' | 'sopro' | 'clique'
/** Sem `timbre`, soa o instrumento de quem joga. */
export interface Toque { midi: number; em: number; dura: number; timbre?: Timbre; forca?: number }
export interface Som { id: string; toques: Toque[]; dura: number }
const TEMPO = 0.58

export function somDe({ assunto: a, tom, modo }: Opcao): Som {
  const toques: Toque[] = []
  if (a.ritmo) {
    // Quatro cliques de entrada; depois eles continuam baixinho para marcar o tempo
    for (let i = 0; i < 8; i++) toques.push({ midi: i % 4 ? 84 : 91, em: i * TEMPO, dura: 0.05, timbre: 'clique', forca: i < 4 ? 0.8 : 0.3 })
    let t = 4
    for (const d of a.ritmo) {
      if (d > 0) toques.push({ midi: 69, em: t * TEMPO, dura: d * TEMPO * 0.88, timbre: 'sopro' })
      t += Math.abs(d)
    }
  } else if (a.passo !== undefined) toques.push({ midi: midiDe({ passo: a.passo, alter: 0 }), em: 0, dura: 1.8 })
  else if (a.grupo === 'nota') {
    toques.push({ midi: midiDe({ passo: tom, alter: 0 }), em: 0, dura: 1, forca: 0.75 }, { midi: midiDe(sobe(tom, a.saltos![0])), em: 1.15, dura: 1.8 })
  } else {
    const alturas = a.saltos!.map((s) => midiDe(sobe(tom, s)))
    if (modo === 'desce') alturas.reverse()
    const passo = modo === 'junto' ? 0 : a.grupo === 'intervalo' ? 0.75 : a.grupo === 'acorde' ? 0.42 : 0.36
    alturas.forEach((midi, i) => toques.push({ midi, em: i * passo, dura: i === alturas.length - 1 || !passo ? 1.8 : passo * 1.25 }))
    if (a.grupo === 'acorde' && passo) alturas.forEach((midi) => toques.push({ midi, em: alturas.length * passo + 0.35, dura: 1.8 }))
  }
  return { id: `${a.id}-${tom}-${modo}`, toques, dura: Math.max(...toques.map((t) => t.em + t.dura)) }
}

/** Jeitos de ouvir um assunto, para a ficha dele. */
export function modosDe(a: Assunto): [Modo, string][] {
  if (a.grupo === 'intervalo') return [['sobe', 'Subindo'], ['desce', 'Descendo'], ['junto', 'Juntas']]
  if (a.grupo === 'acorde') return [['sobe', 'Nota por nota'], ['junto', 'Acorde junto']]
  if (a.grupo === 'escala') return [['sobe', 'Subindo'], ['desce', 'Descendo']]
  return [['sobe', 'Ouvir']]
}
