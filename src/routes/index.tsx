import { createFileRoute } from '@tanstack/react-router'
import { authClient } from '../lib/auth-client'

export const Route = createFileRoute('/')({
  component: Hello,
})

function Hello() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <main className="page-shell">
      <nav className="topbar">
        <span className="brand">SaveSlot</span>
        {!isPending && (
          <a className="secondary" href={session ? '/account' : '/sign-in'}>
            {session ? 'Minha conta' : 'Entrar'}
          </a>
        )}
      </nav>
      <section className="hero">
        <p className="eyebrow">Coleção de games por conversa</p>
        <h1>Seus jogos.<br />Do seu jeito.</h1>
        <p className="hero-copy">A base do SaveSlot já autentica sua conta e mantém sua sessão no D1.</p>
        <div className="actions">
          <a className="primary link-button" href={session ? '/account' : '/sign-in'}>
            {session ? 'Acessar área protegida' : 'Criar minha conta'}
          </a>
          <a className="text-link" href="/api/health">Verificar banco</a>
        </div>
      </section>
    </main>
  )
}
