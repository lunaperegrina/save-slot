import { createFileRoute } from '@tanstack/react-router'
import { makeAuth } from '../server/modules/auth/auth.server'

function handle({ request }: { request: Request }) {
  if (!new URL(request.url).pathname.startsWith('/.well-known/')) {
    return new Response('Not Found', { status: 404 })
  }
  return makeAuth().handler(request)
}

export const Route = createFileRoute('/$')({
  server: { handlers: { GET: handle, HEAD: handle } },
})
