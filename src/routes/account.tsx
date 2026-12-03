import { DemoCollection } from '../components/demo-collection'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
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
  const [mcpUrl, setMcpUrl] = useState('https://SEU-DOMINIO/mcp')
  const [copied, setCopied] = useState(false)

  useEffect(() => setMcpUrl(`${window.location.origin}/mcp`), [])

  async function copyCodexConfig() {
    await navigator.clipboard.writeText(`[mcp_servers.saveslot]\nurl = "${mcpUrl}"`)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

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
        <div className="account-summary">
          <p className="eyebrow">Rota protegida</p>
          <h1>Olá, {session.user.name}.</h1>
          <p>Sua sessão está ativa e foi validada no servidor.</p>
          <dl>
            <div><dt>E-mail</dt><dd>{session.user.email}</dd></div>
            <div><dt>ID do usuário</dt><dd><code>{session.user.id}</code></dd></div>
          </dl>
        </div>
        <section className="mcp-installer" aria-labelledby="mcp-title">
          <p className="eyebrow">Conectar assistente</p>
          <h2 id="mcp-title">Instale o MCP no Codex</h2>
          <p className="muted">Adicione este bloco ao arquivo <code>~/.codex/config.toml</code>. O Codex vai abrir o navegador para você autorizar sua conta.</p>
          <pre><code>{`[mcp_servers.saveslot]\nurl = "${mcpUrl}"`}</code></pre>
          <button className="primary" type="button" onClick={copyCodexConfig}>
            {copied ? 'Configuração copiada' : 'Copiar configuração do Codex'}
          </button>
          <ol>
            <li>Abra <code>~/.codex/config.toml</code> no seu computador.</li>
            <li>Cole o bloco acima e salve o arquivo.</li>
            <li>Reinicie o Codex e conclua a autorização no navegador.</li>
          </ol>
          <p className="mcp-note">O endereço precisa estar publicado em HTTPS para o Codex acessar.</p>
        </section>
      </section>
      <DemoCollection />
    </main>
  )
}
