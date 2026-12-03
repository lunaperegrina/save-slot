import { createFileRoute, redirect } from '@tanstack/react-router'
import { authClient } from '../lib/auth-client'
import { getSession } from '../server/modules/auth/auth.functions'

export const Route = createFileRoute('/account')({
  beforeLoad: async () => {
    const session = await getSession()
    if (!session) throw redirect({ to: '/sign-in' })
    return { session }
  },
  component: AccountPage,
})

function AccountPage() {
  const { session } = Route.useRouteContext()

  async function signOut() {
    await authClient.signOut()
    window.location.assign('/')
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="/">SaveSlot</a>
        <button className="secondary" type="button" onClick={signOut}>Sair</button>
      </nav>
      <section className="protected-card">
        <p className="eyebrow">Rota protegida</p>
        <h1>Olá, {session.user.name}.</h1>
        <p>Sua sessão está ativa e foi validada no servidor.</p>
        <dl>
          <div><dt>E-mail</dt><dd>{session.user.email}</dd></div>
          <div><dt>ID do usuário</dt><dd><code>{session.user.id}</code></dd></div>
        </dl>
      </section>
    </main>
  )
}
