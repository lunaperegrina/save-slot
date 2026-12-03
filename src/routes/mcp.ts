import { createFileRoute } from '@tanstack/react-router'
import { requireMcpAuth } from '@better-auth/mcp'
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { desc, eq } from 'drizzle-orm'
import { getDb } from '../lib/db.server'
import { collectionEntry } from '../lib/schema'
import { makeAuth } from '../server/modules/auth/auth.server'

const resource = (baseURL: string) => `${baseURL}/mcp`

const mcpHandler = createMcpHandler(() => {
  const server = new McpServer({ name: 'saveslot', version: '1.0.0' })
  server.registerTool(
    'list_collection',
    {
      description: 'Lista os jogos salvos na coleção da conta autenticada.',
      inputSchema: {},
    },
    async (_input, extra) => {
      const userId = extra.http?.authInfo?.extra?.userId
      if (typeof userId !== 'string') {
        return { isError: true, content: [{ type: 'text', text: 'Token sem identidade de usuário.' }] }
      }

      const games = await getDb()
        .select({ title: collectionEntry.gameTitle, edition: collectionEntry.edition, platform: collectionEntry.platform })
        .from(collectionEntry)
        .where(eq(collectionEntry.userId, userId))
        .orderBy(desc(collectionEntry.createdAt))

      return { content: [{ type: 'text', text: JSON.stringify(games) }] }
    },
  )
  return server
}, { legacy: 'reject' })

const handle = async (request: Request) => {
  const auth = makeAuth()
  const authBaseURL = (await auth.$context).baseURL
  const mcpResource = resource(new URL(authBaseURL).origin)
  const protectedHandler = requireMcpAuth(
    auth,
    async (authorizedRequest, claims) => {
      const token = authorizedRequest.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
      const scope = typeof claims.scope === 'string' ? claims.scope.split(' ') : []
      const authInfo = {
        token,
        clientId: typeof claims.azp === 'string' ? claims.azp : '',
        scopes: scope,
        expiresAt: typeof claims.exp === 'number' ? claims.exp : undefined,
        resource: new URL(mcpResource),
        extra: { userId: claims.sub },
      }
      return mcpHandler.fetch(authorizedRequest, { authInfo })
    },
    { resource: mcpResource, requiredScopes: ['mcp:read'] },
  )
  return protectedHandler(request)
}

export const Route = createFileRoute('/mcp')({
  server: { handlers: { POST: ({ request }) => handle(request) } },
})
