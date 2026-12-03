import { env } from 'cloudflare:workers'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { betterAuth } from 'better-auth/minimal'
import { mcp } from '@better-auth/mcp'
import { jwt } from 'better-auth/plugins'
import { getDb } from '../../../lib/db.server'
import * as schema from '../../../lib/schema'

type AuthBindings = typeof env & {
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  BETTER_AUTH_TRUSTED_ORIGINS?: string
}

function getAuthEnvironment() {
  const bindings = env as AuthBindings
  const secret = bindings.BETTER_AUTH_SECRET
  const baseURL = bindings.BETTER_AUTH_URL

  if (!secret || secret.length < 32 || secret.startsWith('replace-with-')) {
    throw new Error('BETTER_AUTH_SECRET deve ter pelo menos 32 caracteres.')
  }
  if (!baseURL) throw new Error('BETTER_AUTH_URL não foi configurada.')

  const url = new URL(baseURL)
  const isLoopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (!isLoopback && url.protocol !== 'https:') {
    throw new Error('BETTER_AUTH_URL deve usar HTTPS fora do ambiente local.')
  }

  const configuredOrigins = (bindings.BETTER_AUTH_TRUSTED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  return {
    baseURL: url.origin,
    secret,
    isLocal: isLoopback,
    trustedOrigins: Array.from(new Set([url.origin, ...configuredOrigins])),
  }
}

export function makeAuth() {
  const { baseURL, secret, trustedOrigins, isLocal } = getAuthEnvironment()

  return betterAuth({
    appName: 'SaveSlot',
    baseURL,
    secret,
    trustedOrigins,
    disabledPaths: ['/token'],
    database: drizzleAdapter(getDb(), {
      provider: 'sqlite',
      schema,
      transaction: false,
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      disableSignUp: !isLocal,
    },
    plugins: [
      jwt({ disableSettingJwtHeader: true }),
      mcp({
        loginPage: '/sign-in',
        consentPage: '/consent',
        resource: `${baseURL}/mcp`,
        scopes: ['openid', 'profile', 'offline_access', 'mcp:read'],
        refreshTokenReuseInterval: 0,
      }),
    ],
  })
}
