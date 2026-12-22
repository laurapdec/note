import { readFile } from 'node:fs/promises'
import { beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error módulo só de teste, sem tipos
import { abreBanco } from './imitacao.mjs'

type Linha = Record<string, any>
let como: (id: string | null, sql: string, args?: unknown[]) => Promise<Linha[]>
let db: { query: (sql: string, args?: unknown[]) => Promise<{ rows: Linha[] }> }
let ana: string, beto: string, caio: string
const salva = (id: string, versao: number, nome: string, xpSemana = 0, visual = 'rei---baixo') =>
  como(id, 'select public.note_salvar($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) v', [versao, { oi: nome }, nome, 500, 10, xpSemana, 4, 70, 3, visual]).then((r) => r[0].v)
const banda = (id: string, semana = 10, hoje = 71) => como(id, 'select * from public.note_banda($1,$2)', [semana, hoje])
const codigo = async (id: string) => (await como(id, 'select * from public.note_carregar()'))[0].codigo

beforeAll(async () => {
  const b = await abreBanco()
  como = b.como; db = b.db
  ;[ana, beto, caio] = await Promise.all(['a', 'b', 'c'].map((x) => b.novoUsuario(`${x}@x.com`)))
  for (const [i, n] of [[ana, 'Ana'], [beto, 'Beto'], [caio, 'Caio']]) { await codigo(i); await salva(i, 0, n, n === 'Beto' ? 90 : 40) }
}, 60_000)

describe('banco', () => {
  it('só cria coisas com o prefixo note_, para não mexer no Whistle', async () => {
    const sql = await readFile(new URL('./esquema.sql', import.meta.url), 'utf8')
    const nomes = [...sql.matchAll(/public\.(\w+)/g)].map((m) => m[1])
    expect(nomes.length).toBeGreaterThan(20)
    expect(nomes.filter((n) => !n.startsWith('note_'))).toEqual([])
    expect(sql).not.toMatch(/delete from auth|drop /i)
  })
  it('sem login não faz nada, e as tabelas são fechadas para todos', async () => {
    for (const f of ['carregar()', 'banda(1,1)', 'placares(1)', "ver_convite('x')", "aceitar_convite('x')", 'apagar()', 'remover_amigo(gen_random_uuid())']) {
      await expect(como(null, `select * from public.note_${f}`), f).rejects.toThrow(/permission denied/)
    }
    for (const t of ['jogadores', 'amizades']) for (const q of [`select * from public.note_${t}`, `delete from public.note_${t}`]) {
      await expect(como(ana, q), q).rejects.toThrow(/permission denied/)
    }
  })
  it('guarda o progresso e recusa gravar por cima de uma versão mais nova', async () => {
    expect((await como(ana, 'select * from public.note_carregar()'))[0]).toMatchObject({ dados: { oi: 'Ana' }, versao: 1 })
    expect(await salva(ana, 0, 'Velha')).toBeNull()
    expect(await salva(ana, 1, 'Ana', 40)).toBe(2)
  })
  it('recusa dados absurdos', async () => {
    await expect(salva(caio, 1, 'x'.repeat(21))).rejects.toThrow()
    await expect(salva(caio, 1, 'Caio', -5)).rejects.toThrow()
    await expect(salva(caio, 1, 'Caio', 0, 'x'.repeat(81))).rejects.toThrow()
    await expect(como(caio, "select public.note_salvar(1,$1,'Caio',0,0,0,0,0,0,'')", [{ t: 'x'.repeat(300000) }])).rejects.toThrow(/grande demais/)
  })
  it('só mostra a banda, dos dois lados, depois do convite', async () => {
    expect((await banda(ana)).map((x) => x.nome)).toEqual(['Ana'])
    const c = await codigo(ana)
    expect((await como(beto, 'select * from public.note_ver_convite($1)', [c]))[0]).toEqual({ nome: 'Ana', visual: 'rei---baixo', sou_eu: false, ja_amigo: false })
    for (let i = 0; i < 2; i++) expect((await como(beto, 'select public.note_aceitar_convite($1) ok', [c]))[0].ok).toBe(true)
    expect((await como(ana, 'select public.note_aceitar_convite($1) ok', [c]))[0].ok).toBe(false)
    expect((await banda(ana)).map((x) => [x.nome, x.xp_semana, x.visual, x.eu])).toEqual([['Beto', 90, 'rei---baixo', false], ['Ana', 40, 'rei---baixo', true]])
    expect((await banda(beto)).map((x) => x.nome)).toEqual(['Beto', 'Ana'])
    expect((await banda(caio)).map((x) => x.nome)).toEqual(['Caio'])
    expect(Object.keys((await banda(ana))[0])).not.toContain('dados')
  })
  it('placares da bateria e da tablatura só da banda, e dado estranho vira zero', async () => {
    const grava = async (id: string, dados: unknown) => {
      const [r] = await como(id, 'select * from public.note_carregar()')
      await como(id, 'select public.note_salvar($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [r.versao, dados, 'X', 500, 10, 0, 4, 70, 3, 'rei---baixo'])
    }
    await grava(ana, { bateria: { rock: 88 }, tabs: { semana: 10, notas: 42, total: 50 } })
    await grava(beto, { bateria: 'lixo', tabs: { semana: '10', notas: 999 } })
    const placares = async (id: string, semana = 10) => Object.fromEntries((await como(id, 'select * from public.note_placares($1)', [semana])).map((x) => [x.id, [x.bateria, x.tabs]]))
    expect(await placares(beto)).toEqual({ [ana]: [{ rock: 88 }, 42], [beto]: [{}, 0] })
    expect((await placares(ana, 11))[ana]).toEqual([{ rock: 88 }, 0])
    expect(Object.keys(await placares(caio))).toEqual([caio])
    for (const [i, n] of [[ana, 'Ana'], [beto, 'Beto']]) {
      const [r] = await como(i, 'select * from public.note_carregar()')
      await como(i, 'select public.note_salvar($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)', [r.versao, { oi: n }, n, 500, 10, n === 'Beto' ? 90 : 40, 4, 70, 3, 'rei---baixo'])
    }
  })
  it('zera a semana que passou e a sequência abandonada', async () => {
    expect((await banda(ana, 11, 74)).every((x) => x.xp_semana === 0 && x.sequencia === 0)).toBe(true)
  })
  it('tira da banda, e apagar leva só os dados do Note, não o login', async () => {
    await como(caio, 'select public.note_remover_amigo($1)', [ana])
    expect(await banda(ana)).toHaveLength(2)
    await como(ana, 'select public.note_remover_amigo($1)', [beto])
    expect(await banda(beto)).toHaveLength(1)
    await como(beto, 'select public.note_aceitar_convite($1)', [await codigo(ana)])
    await como(beto, 'select public.note_apagar()')
    expect((await banda(ana)).map((x) => x.nome)).toEqual(['Ana'])
    expect(await banda(caio)).toHaveLength(1)
    expect((await db.query('select 1 from auth.users where id = $1', [beto])).rows).toHaveLength(1)
  })
})
