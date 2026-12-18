import { useState } from 'react'
import { limpaNome } from '../amigos'
import { entra } from '../nuvem'

/** Criar conta ou entrar, com e-mail e senha. */
export function FormConta({ nome }: { nome: string }) {
  const [nova, setNova] = useState(true)
  const [apelido, setApelido] = useState(nome)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [ver, setVer] = useState(false)
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  const pronto = email.includes('@') && senha.length >= (nova ? 8 : 1) && (!nova || limpaNome(apelido))

  return (
    <form className="campo" onSubmit={async (e) => {
      e.preventDefault()
      if (!pronto || indo) return
      setIndo(true); setErro('')
      const falha = await entra(email, senha, nova ? limpaNome(apelido) : null).catch(() => 'Não consegui falar com o servidor. Confira a internet e tente de novo.')
      if (falha) { setErro(falha); setIndo(false) } // deu certo: a tela troca sozinha
    }}>
      <div className="alternar" role="group" aria-label="Conta">
        <button type="button" aria-pressed={nova} onClick={() => { setNova(true); setErro('') }}>Criar conta</button>
        <button type="button" aria-pressed={!nova} onClick={() => { setNova(false); setErro('') }}>Já tenho conta</button>
      </div>
      {nova && <><label htmlFor="apelido">Como seus amigos te chamam?</label>
        <input id="apelido" value={apelido} maxLength={20} autoComplete="nickname" onChange={(e) => setApelido(e.target.value)} /></>}
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="senha">Senha{nova && <small> (8 caracteres ou mais)</small>}</label>
      <div className="com-ver">
        <input id="senha" type={ver ? 'text' : 'password'} autoCapitalize="none" autoComplete={nova ? 'new-password' : 'current-password'} value={senha} onChange={(e) => setSenha(e.target.value)} />
        <button type="button" className="texto" aria-pressed={ver} onClick={() => setVer(!ver)}>{ver ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      {erro && <p className="aviso" role="alert">{erro}</p>}
      <button className="principal" disabled={!pronto || indo}>{indo ? 'Um instante...' : nova ? 'Criar conta' : 'Entrar'}</button>
      <p className="apoio">{nova
        ? 'Guarde sua senha: ainda não dá para recuperá-la por e-mail. Seus amigos veem seu nome, XP, sequência e número de pássaros, nunca seu e-mail.'
        : 'Seu progresso volta assim que você entrar.'}</p>
    </form>
  )
}
