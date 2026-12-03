import { createFileRoute } from '@tanstack/react-router'
import { makeAuth } from '../../../server/modules/auth/auth.server'

const handle = ({ request }: { request: Request }) => makeAuth().handler(request)

export const Route = createFileRoute('/api/auth/$')({
  server: { handlers: { GET: handle, POST: handle } },
})
