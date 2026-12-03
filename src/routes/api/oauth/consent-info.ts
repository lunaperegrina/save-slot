import { createFileRoute } from '@tanstack/react-router'
import { verifyOAuthQueryParams } from '@better-auth/oauth-provider'
import { makeAuth } from '../../../server/modules/auth/auth.server'

export const Route = createFileRoute('/api/oauth/consent-info')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = makeAuth()
        const params = new URL(request.url).searchParams
        const signedKeys = new Set(['sig', 'ba_param', ...params.getAll('ba_param')])
        const signedQuery = new URLSearchParams([...params].filter(([key]) => signedKeys.has(key))).toString()
        const { secret } = await auth.$context
        if (!(await verifyOAuthQueryParams(signedQuery, secret))) {
          return Response.json({ error: 'Solicitação de consentimento inválida ou expirada.' }, { status: 400 })
        }

        const query = new URLSearchParams(signedQuery)
        const clientId = query.get('client_id')
        if (!clientId) return Response.json({ error: 'Cliente OAuth ausente.' }, { status: 400 })

        const client = await auth.api.getOAuthClientPublic({
          query: { client_id: clientId },
          headers: request.headers,
        })
        const redirectUri = query.get('redirect_uri')
        const clientHost = (() => {
          try { return new URL(clientId).host } catch { return clientId }
        })()
        const redirectHost = (() => {
          if (!redirectUri) return ''
          try { return new URL(redirectUri).host || redirectUri } catch { return redirectUri }
        })()
        return Response.json({
          clientId,
          clientName: client.client_name || clientId,
          clientHost,
          redirectHost,
          scopes: (query.get('scope') || '').split(' ').filter(Boolean),
        }, { headers: { 'cache-control': 'no-store' } })
      },
    },
  },
})
