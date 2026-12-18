import { createClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { semanaDe } from './amigos'
import { limpaVisual, type Visual } from './nivel'
import { diaDe, interpreta, juntaConta, meuCartao, paraNuvem, type Progresso } from './progresso'

// Endereço e chave pública ficam em .env.production. Sem eles, o app funciona sem contas.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_KEY as string | undefined
const nuvem = url && chave ? createClient(url, chave, { auth: { detectSessionInUrl: false, storageKey: 'whistle-conta' } }) : null
export const temNuvem = nuvem !== null

export interface Conta { id: string; email: string; apelido: string }
export interface Jogador { id: string; nome: string; xp: number; xp_semana: number; sequencia: number; aves: number; eu: boolean; visual: Visual | null }
export interface Convite { nome: string; sou_eu: boolean; ja_amigo: boolean }

async function chama<T>(funcao: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await nuvem!.rpc(funcao, args)
  if (error) throw error
  return data as T
}

const ERROS: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha não conferem.',
  user_already_exists: 'Já existe uma conta com este e-mail. Toque em "Já tenho conta".',
  email_exists: 'Já existe uma conta com este e-mail. Toque em "Já tenho conta".',
  weak_password: 'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.',
  email_address_invalid: 'Este e-mail não parece válido.',
  validation_failed: 'Confira o e-mail e a senha.',
  over_request_rate_limit: 'Muitas tentativas. Espere alguns minutos.',
}
const explica = (e: { code?: string }) => ERROS[e.code ?? ''] ?? 'Não consegui falar com o servidor. Confira a internet e tente de novo.'

/** Devolve a mensagem de erro, ou nulo se deu certo. */
export async function entra(email: string, senha: string, apelido: string | null): Promise<string | null> {
  const dados = { email: email.trim(), password: senha }
  const { data, error } = apelido !== null ? await nuvem!.auth.signUp({ ...dados, options: { data: { apelido } } }) : await nuvem!.auth.signInWithPassword(dados)
  if (error) return explica(error)
  return data.session ? null : 'A conta foi criada, mas o servidor pede confirmação por e-mail. Avise quem cuida do app.'
}

export const verConvite = async (codigo: string) => (await chama<Convite[]>('ver_convite', { p_codigo: codigo }))[0] ?? null
export const aceitaConvite = (codigo: string) => chama<boolean>('aceitar_convite', { p_codigo: codigo })
export const removeAmigo = (id: string) => chama<null>('remover_amigo', { p_id: id })

type Aplica = (f: (p: Progresso) => Progresso) => void

/** Conta e sincronização: lê, junta e salva a cada mudança, ao voltar para o app e ao voltar a internet. */
export function useNuvem(p: Progresso, aplica: Aplica) {
  const [conta, setConta] = useState<Conta | null | undefined>(nuvem ? undefined : null)
  const [codigo, setCodigo] = useState('')
  const [estado, setEstado] = useState<'salvando' | 'salvo' | 'erro'>('salvando')
  const atual = useRef(p)
  atual.current = p
  const salvo = useRef<string | null>(null)
  const rodando = useRef<Promise<boolean> | null>(null)

  useEffect(() => nuvem?.auth.onAuthStateChange((_, s) => {
    setConta((c) => (!s ? null : c?.id === s.user.id ? c : { id: s.user.id, email: s.user.email ?? '', apelido: String(s.user.user_metadata?.apelido ?? '') }))
    if (!s) { salvo.current = null; setCodigo('') }
  }).data.subscription.unsubscribe, [])

  const id = conta?.id, apelido = conta?.apelido
  const sincroniza = useCallback((): Promise<boolean> => {
    if (!id) return Promise.resolve(false)
    return (rodando.current ??= (async () => {
      setEstado('salvando')
      try {
        for (let i = 0; i < 4; i++) {
          const [r] = await chama<{ codigo: string; dados: unknown; versao: number }[]>('carregar')
          const hoje = diaDe()
          const remoto = r.dados ? interpreta(JSON.stringify(r.dados), hoje) : null
          const novo = juntaConta(atual.current, remoto, id, hoje, apelido)
          const texto = paraNuvem(novo)
          if (!remoto || texto !== paraNuvem(remoto)) {
            const eu = meuCartao(novo, hoje)
            const versao = await chama<number | null>('salvar', {
              p_versao: r.versao, p_dados: JSON.parse(texto), p_nome: eu.nome, p_xp: eu.xp, p_semana: semanaDe(hoje),
              p_xp_semana: eu.xpSemana, p_sequencia: eu.sequencia, p_ultimo_dia: novo.ultimoDia, p_aves: eu.aves,
            })
            if (versao === null) continue // outro aparelho salvou no meio: lê de novo
          }
          salvo.current = texto
          setCodigo(r.codigo)
          // Pode ter terminado uma lição enquanto salvava
          aplica((x) => { const y = juntaConta(x, novo, id, hoje); return JSON.stringify(y) === JSON.stringify(x) ? x : y })
          setEstado('salvo')
          return true
        }
        throw new Error('conflito')
      } catch {
        setEstado('erro')
        return false
      } finally { rodando.current = null }
    })())
  }, [id, apelido, aplica])

  const texto = paraNuvem(p)
  useEffect(() => {
    if (!id || texto === salvo.current) return
    const t = setTimeout(sincroniza, salvo.current === null ? 0 : 600)
    return () => clearTimeout(t)
  }, [id, texto, sincroniza])
  useEffect(() => {
    const f = () => { if (!document.hidden) void sincroniza() }
    document.addEventListener('visibilitychange', f)
    addEventListener('online', f)
    return () => { document.removeEventListener('visibilitychange', f); removeEventListener('online', f) }
  }, [sincroniza])

  return {
    conta, codigo, estado, sincroniza,
    sai: async () => { await sincroniza(); await nuvem!.auth.signOut({ scope: 'local' }) },
    apaga: async () => {
      await chama('apagar_conta')
      await nuvem!.auth.signOut({ scope: 'local' })
      aplica((x) => ({ ...x, dono: '' }))
    },
  }
}
export type Nuvem = ReturnType<typeof useNuvem>

// Bancos criados antes dos desenhos não têm esta função: o ranking mostra a inicial do nome
let temVisuais = true
async function buscaVisuais(): Promise<Map<string, unknown>> {
  if (!temVisuais) return new Map()
  try { return new Map((await chama<{ id: string; visual: unknown }[]>('visuais')).map((x) => [x.id, x.visual])) }
  catch (e) { if ((e as { code?: string }).code === 'PGRST202') temVisuais = false; return new Map() }
}

/** Ranking ao vivo: atualiza ao abrir, depois de salvar e a cada 20 s com a página à vista. */
export function useRanking(conta: Conta | null | undefined, estado: string) {
  const [lista, setLista] = useState<Jogador[] | null>(null)
  const [erro, setErro] = useState(false)
  const busca = useCallback(async () => {
    try {
      const hoje = diaDe()
      const [jogadores, visuais] = await Promise.all([chama<Omit<Jogador, 'visual'>[]>('ranking', { p_semana: semanaDe(hoje), p_hoje: hoje }), buscaVisuais()])
      setLista(jogadores.map((j) => { const v = visuais.get(j.id); return { ...j, visual: v ? limpaVisual(v) : null } }))
      setErro(false)
    } catch { setErro(true) }
  }, [])
  useEffect(() => {
    if (!conta || estado === 'salvando') return
    void busca()
    const t = setInterval(() => { if (!document.hidden) void busca() }, 20_000)
    return () => clearInterval(t)
  }, [conta, estado, busca])
  return { lista, erro, busca }
}
