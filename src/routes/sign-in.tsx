import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, type FormEvent } from 'react'
import { authClient } from '../lib/auth-client'

export const Route = createFileRoute('/sign-in')({ component: SignInPage })

function SignInPage() {
  const [canSignUp, setCanSignUp] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    setCanSignUp(['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname))
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '')
    const password = String(form.get('password') || '')
    const name = String(form.get('name') || '')
    const result = mode === 'register'
      ? await authClient.signUp.email({ name, email, password })
      : await authClient.signIn.email({ email, password })

    if (result.error) {
      setError(mode === 'login'
        ? 'Não foi possível entrar. Confira o e-mail e a senha.'
        : result.error.message || 'Não foi possível criar a conta.')
      setPending(false)
      return
    }

    const search = new URLSearchParams(window.location.search)
    if (!search.has('sig') && !search.has('ba_param')) window.location.assign('/account')
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="brand" href="/">SaveSlot</a>
        <p className="eyebrow">Sua coleção, uma conversa de cada vez</p>
        <h1 id="auth-title">{mode === 'login' ? 'Entre na sua conta' : 'Crie sua conta'}</h1>
        <p className="muted">
          {mode === 'login'
            ? 'Continue de onde parou e acesse sua coleção.'
            : 'Comece com e-mail e senha. Você poderá evoluir seu perfil depois.'}
        </p>

        <div className="tabs" role="tablist" aria-label="Acesso">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')} type="button">Entrar</button>
          {canSignUp && <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')} type="button">Cadastrar</button>}
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>Nome<input name="name" autoComplete="name" minLength={2} required /></label>
          )}
          <label>E-mail<input name="email" type="email" autoComplete="email" required /></label>
          <label>
            Senha
            <input
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={8}
              required
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary" disabled={pending} type="submit">
            {pending ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </section>
    </main>
  )
}
