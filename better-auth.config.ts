import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { betterAuth } from 'better-auth/minimal'
import { mcp } from '@better-auth/mcp'
import { jwt } from 'better-auth/plugins'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from './src/lib/schema'

// Configuração exclusiva do CLI: não importa `cloudflare:workers` e não abre
// conexão. O CLI usa os metadados para gerar o schema Drizzle/SQLite.
const cliDb = drizzle({} as D1Database, { schema })

export const auth = betterAuth({
  baseURL: 'http://127.0.0.1:3000',
  secret: 'schema-only-secret-with-at-least-32-characters',
  database: drizzleAdapter(cliDb, {
    provider: 'sqlite',
    schema,
    transaction: false,
  }),
  emailAndPassword: { enabled: true },
  disabledPaths: ['/token'],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      loginPage: '/sign-in',
      consentPage: '/consent',
      resource: 'http://127.0.0.1:3000/mcp',
      scopes: ['openid', 'profile', 'offline_access', 'mcp:read'],
      refreshTokenReuseInterval: 0,
    }),
  ],
})
