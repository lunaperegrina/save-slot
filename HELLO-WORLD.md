# SaveSlot Hello World

Protótipo local: TanStack Start, Cloudflare Workers, Better Auth e Drizzle sobre D1.

```sh
bun install --frozen-lockfile
printf 'BETTER_AUTH_SECRET=%s\nBETTER_AUTH_URL=http://127.0.0.1:3000\n' "$(openssl rand -hex 32)" > .dev.vars
bun run db:migrate
bun run dev
```

Abra http://127.0.0.1:3000. `/api/health` consulta a tabela de usuários no D1 local; `/api/auth/ok` passa pelo Better Auth. O cadastro por senha é habilitado apenas quando a URL configurada é local. Use dados fictícios. Para conferir o build: `bun run build && bun run typecheck`.

Não faça deploy com o ID fictício do D1. Em uma configuração real, provisione o D1, substitua o ID, configure `BETTER_AUTH_SECRET` como secret e defina `BETTER_AUTH_URL` com a origem HTTPS do Worker. Nenhum recurso remoto é necessário para rodar o Hello World.
