import { createFileRoute } from '@tanstack/react-router'
import { count } from 'drizzle-orm'
import { getDb } from '../../lib/db.server'
import { user } from '../../lib/schema'

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        try {
          await getDb().select({ count: count() }).from(user)
          return Response.json({ ok: true, database: 'd1' }, { headers: { 'cache-control': 'no-store' } })
        } catch {
          return Response.json({ ok: false, database: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } })
        }
      },
    },
  },
})
