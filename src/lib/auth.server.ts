import { env } from 'cloudflare:workers'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { betterAuth } from 'better-auth/minimal'
import { getDb } from './db.server'
import * as schema from './schema'

type Bindings = typeof env & { BETTER_AUTH_SECRET?: string; BETTER_AUTH_URL?: string }

export function makeAuth() {
  const { BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: baseURL } = env as Bindings
  if (!secret || secret.length < 32 || secret.startsWith('replace-with-') || !baseURL) {
    throw new Error('Configure BETTER_AUTH_SECRET e BETTER_AUTH_URL.')
  }
  const url = URL.parse(baseURL)
  if (!url || !['http:', 'https:'].includes(url.protocol) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('BETTER_AUTH_URL deve conter apenas a origem da aplicação.')
  }
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (!local && url.protocol !== 'https:') throw new Error('BETTER_AUTH_URL deve usar HTTPS.')
  return betterAuth({
    appName: 'SaveSlot',
    baseURL: url.origin,
    secret,
    database: drizzleAdapter(getDb(), { provider: 'sqlite', schema, transaction: false }),
    emailAndPassword: { enabled: local, requireEmailVerification: false },
  })
}
