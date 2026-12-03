import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { authClient } from '../lib/auth-client'
import styles from '../lib/auth.module.css'

type LoginSearch = { modo?: 'cadastro' }

export const Route = createFileRoute('/login')({
  validateSearch: (search): LoginSearch => search.modo === 'cadastro' ? { modo: 'cadastro' } : {},
  head: ({ match }) => ({
    meta: [{ title: match.search.modo === 'cadastro' ? 'Criar conta · SaveSlot' : 'Entrar · SaveSlot' }],
  }),
  component: LoginPage,
})

function LoginPage() {
  const { modo } = Route.useSearch()
  return (
    <main className={styles.page}>
      <Link to="/">SaveSlot</Link>
      <AccountForm key={modo ?? 'login'} signup={modo === 'cadastro'} />
    </main>
  )
}

function AccountForm({ signup }: { signup: boolean }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = signup ? 'Criar conta' : 'Entrar'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).trim()
    const password = String(fields.get('password'))

    setBusy(true)
    setError('')
    try {
      const result = signup
        ? await authClient.signUp.email({ name: String(fields.get('name')).trim(), email, password })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        switch (result.error.code) {
          case 'INVALID_EMAIL_OR_PASSWORD':
            setError('E-mail ou senha incorretos.')
            break
          case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
            setError('Já existe uma conta com este e-mail. Entre para continuar.')
            break
          case 'INVALID_EMAIL':
            setError('Informe um e-mail válido.')
            break
          case 'EMAIL_PASSWORD_DISABLED':
          case 'EMAIL_PASSWORD_SIGN_UP_DISABLED':
            setError('O acesso por senha está disponível apenas na demo local.')
            break
          default:
            setError('Não foi possível concluir. Tente novamente.')
        }
        return
      }
      await navigate({ to: '/', replace: true })
    } catch {
      setError('Não foi possível conectar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>{title}</h1>
      <form method="post" onSubmit={submit} className={styles.form}>
        {signup && (
          <label>Nome
            <input name="name" autoComplete="name" required pattern=".*\S.*" title="Informe seu nome." />
          </label>
        )}
        <label>E-mail
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>Senha
          <input type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={signup ? 8 : undefined} maxLength={128} required
            aria-describedby={signup ? 'password-hint' : undefined} />
        </label>
        {signup && <small id="password-hint">Use de 8 a 128 caracteres.</small>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Aguarde…' : title}</button>
      </form>
      {signup ? <p>Já tem conta? <Link to="/login" search={{}}>Entrar</Link></p>
        : <p>Ainda não tem conta? <Link to="/login" search={{ modo: 'cadastro' }}>Criar conta</Link></p>}
    </>
  )
}
