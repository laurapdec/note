import { beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error módulo só de teste, sem tipos
import { abreBanco } from './imitacao.mjs'

type Linha = Record<string, any>
let como: (id: string | null, sql: string, args?: unknown[]) => Promise<Linha[]>
let ana: string, beto: string, caio: string
const salva = (id: string, versao: number, nome: string, xpSemana = 0, semana = 10) =>
  como(id, 'select public.salvar($1,$2,$3,$4,$5,$6,$7,$8,$9) v', [versao, { oi: nome }, nome, 500, semana, xpSemana, 4, 70, 3]).then((r) => r[0].v)
const ranking = (id: string, semana = 10, hoje = 71) => como(id, 'select * from public.ranking($1,$2)', [semana, hoje])
const codigo = async (id: string) => (await como(id, 'select * from public.carregar()'))[0].codigo

beforeAll(async () => {
  const b = await abreBanco()
  como = b.como
  ;[ana, beto, caio] = await Promise.all(['a', 'b', 'c'].map((x) => b.novoUsuario(`${x}@x.com`)))
  for (const [i, n] of [[ana, 'Ana'], [beto, 'Beto'], [caio, 'Caio']]) { await codigo(i); await salva(i, 0, n, n === 'Beto' ? 90 : 40) }
}, 60_000)

describe('banco', () => {
  it('sem login não faz nada, e as tabelas são fechadas para todos', async () => {
    for (const f of ['carregar()', 'ranking(1,1)', "ver_convite('x')", "aceitar_convite('x')", 'apagar_conta()', 'visuais()', 'remover_amigo(gen_random_uuid())']) {
      await expect(como(null, `select * from public.${f}`), f).rejects.toThrow(/permission denied/)
    }
    for (const t of ['jogadores', 'amizades']) for (const q of [`select * from public.${t}`, `delete from public.${t}`]) {
      await expect(como(ana, q), q).rejects.toThrow(/permission denied/)
    }
  })
  it('guarda o progresso e recusa gravar por cima de uma versão mais nova', async () => {
    expect((await como(ana, 'select * from public.carregar()'))[0]).toMatchObject({ dados: { oi: 'Ana' }, versao: 1 })
    expect(await salva(ana, 0, 'Velha')).toBeNull()
    expect(await salva(ana, 1, 'Ana', 40)).toBe(2)
  })
  it('recusa dados absurdos', async () => {
    await expect(salva(caio, 1, 'x'.repeat(21))).rejects.toThrow()
    await expect(salva(caio, 1, 'Caio', -5)).rejects.toThrow()
    await expect(como(caio, 'select public.salvar(1,$1,$2,0,0,0,0,0,0)', [{ t: 'x'.repeat(300000) }, 'Caio'])).rejects.toThrow(/grande demais/)
  })
  it('só mostra amigos, dos dois lados, depois do convite', async () => {
    expect((await ranking(ana)).map((x) => x.nome)).toEqual(['Ana'])
    const c = await codigo(ana)
    expect((await como(beto, 'select * from public.ver_convite($1)', [c]))[0]).toEqual({ nome: 'Ana', sou_eu: false, ja_amigo: false })
    for (let i = 0; i < 2; i++) expect((await como(beto, 'select public.aceitar_convite($1) ok', [c]))[0].ok).toBe(true)
    expect((await como(ana, 'select public.aceitar_convite($1) ok', [c]))[0].ok).toBe(false)
    expect((await como(ana, "select public.aceitar_convite('nada') ok"))[0].ok).toBe(false)
    expect((await ranking(ana)).map((x) => [x.nome, x.xp_semana, x.eu])).toEqual([['Beto', 90, false], ['Ana', 40, true]])
    expect((await ranking(beto)).map((x) => x.nome)).toEqual(['Beto', 'Ana'])
    expect((await ranking(caio)).map((x) => x.nome)).toEqual(['Caio'])
    expect(Object.keys((await ranking(ana))[0])).not.toContain('dados')
    const guarda = (id: string, v: number, visual: unknown) => como(id, "select public.salvar($1,$2,'Beto',500,10,90,4,70,3) v", [v, { visual }])
    await guarda(beto, 1, { ave: 'tucano' })
    const visuais = async (id: string) => Object.fromEntries((await como(id, 'select * from public.visuais()')).map((x) => [x.id, x.visual]))
    expect(await visuais(ana)).toEqual({ [ana]: null, [beto]: { ave: 'tucano' } })
    expect(Object.keys(await visuais(caio))).toEqual([caio])
    await guarda(beto, 2, { ave: 'x'.repeat(600) })
    expect((await visuais(ana))[beto]).toBeNull()
  })
  it('zera a semana que passou e a sequência abandonada', async () => {
    expect((await ranking(ana, 11, 74)).every((x) => x.xp_semana === 0 && x.sequencia === 0)).toBe(true)
  })
  it('desfaz amizade e apaga só a própria conta', async () => {
    await como(caio, 'select public.remover_amigo($1)', [ana])
    expect(await ranking(ana)).toHaveLength(2)
    await como(ana, 'select public.remover_amigo($1)', [beto])
    expect(await ranking(beto)).toHaveLength(1)
    await como(beto, 'select public.aceitar_convite($1)', [await codigo(ana)])
    await como(beto, 'select public.apagar_conta()')
    expect((await ranking(ana)).map((x) => x.nome)).toEqual(['Ana'])
    expect(await ranking(caio)).toHaveLength(1)
  })
})
