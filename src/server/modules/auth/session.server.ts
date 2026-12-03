import { makeAuth } from './auth.server'

export async function getServerSession(headers: Headers) {
  return makeAuth().api.getSession({ headers })
}

export async function requireServerSession(headers: Headers) {
  const session = await getServerSession(headers)
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}
