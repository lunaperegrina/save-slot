import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Hello,
})

function Hello() {
  return (
    <main style={{ maxWidth: '38rem', margin: '5rem auto', padding: '0 1.25rem', fontFamily: 'system-ui' }}>
      <p>SaveSlot · Hackathon</p>
      <h1>Hello, SaveSlot!</h1>
      <p>TanStack Start no Cloudflare Workers, com Better Auth, Drizzle e D1.</p>
      <a href="/api/health">Verificar conexão com o banco</a>
    </main>
  )
}
