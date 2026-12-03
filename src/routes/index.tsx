import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { authClient } from '../lib/auth-client'
import styles from '../lib/auth.module.css'

export const Route = createFileRoute('/')({
  component: Hello,
})

function Hello() {
  return (
    <main className={styles.page}>
      <p>SaveSlot · Hackathon</p>
      <h1>Hello, SaveSlot!</h1>
      <p>TanStack Start no Cloudflare Workers, com Better Auth, Drizzle e D1.</p>
      <section className={styles.account} aria-labelledby="account-title">
        <h2 id="account-title">Sua conta</h2>
        <Account />
      </section>
      <a href="/api/health">Verificar conexão com o banco</a>
    </main>
  )
}

function Account() {
  const { data, isPending, error, refetch } = authClient.useSession()
  const [signingOut, setSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  async function signOut() {
    setSigningOut(true)
    setLogoutError('')
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error()
    } catch {
      setLogoutError('Não foi possível sair. Tente novamente.')
    } finally {
      setSigningOut(false)
    }
  }

  if (isPending) return <p role="status">Consultando sessão…</p>
  if (error) {
    return (
      <>
        <p role="alert">Não foi possível consultar a sessão.</p>
        <button type="button" onClick={() => void refetch()}>Tentar novamente</button>
      </>
    )
  }
  if (!data) {
    return (
      <nav aria-label="Acesso à conta" className={styles.actions}>
        <Link to="/login" search={{}} className={styles.primary}>Entrar</Link>
        <Link to="/login" search={{ modo: 'cadastro' }}>Criar conta</Link>
      </nav>
    )
  }

  return (
    <>
      <p>Sessão ativa com <strong>{data.user.email}</strong>.</p>
      <button type="button" onClick={signOut} disabled={signingOut}>{signingOut ? 'Saindo…' : 'Sair'}</button>
      {logoutError && <p className={styles.error} role="alert">{logoutError}</p>}
    </>
  )
}
