import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { authClient } from '../lib/auth-client'

type ConsentInfo = {
  clientId: string
  clientName: string
  clientHost: string
  redirectHost: string
  scopes: string[]
}

export const Route = createFileRoute('/consent')({ component: ConsentPage })

function ConsentPage() {
  const [info, setInfo] = useState<ConsentInfo | null>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    fetch(`/api/oauth/consent-info${window.location.search}`, { credentials: 'same-origin' })
      .then(async (response) => {
        const result = await response.json() as ConsentInfo & { error?: string }
        if (!response.ok) throw new Error(result.error || 'Não foi possível validar a solicitação.')
        setInfo(result)
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Não foi possível validar a solicitação.'))
  }, [])

  async function decide(accept: boolean) {
    setPending(true)
    setError('')
    const result = await authClient.oauth2.consent({ accept })
    if (result.error) {
      setError('Não foi possível salvar sua decisão. Tente novamente.')
      setPending(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="consent-title">
        <a className="brand" href="/">SaveSlot</a>
        <p className="eyebrow">Autorização MCP</p>
        <h1 id="consent-title">Autorizar acesso à sua conta?</h1>
        {info ? (
          <>
            <p><strong>{info.clientName}</strong> ({info.clientHost}) solicita acesso.</p>
            {info.redirectHost && <p className="muted">Retorno para: {info.redirectHost}</p>}
            <p>Permissões solicitadas:</p>
            <ul>{info.scopes.map((scope) => <li key={scope}>{scope}</li>)}</ul>
            <div className="tabs">
              <button disabled={pending} onClick={() => decide(false)} type="button">Recusar</button>
              <button className="active" disabled={pending} onClick={() => decide(true)} type="button">{pending ? 'Aguarde…' : 'Autorizar'}</button>
            </div>
          </>
        ) : !error ? <p className="muted">Validando a solicitação…</p> : null}
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
    </main>
  )
}
