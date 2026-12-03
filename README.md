# SaveSlot

Base do MVP em TanStack Start, Cloudflare Workers, D1, Drizzle e Better Auth.
Esta entrega implementa cadastro e login por e-mail/senha, sessão persistente,
logout e uma rota protegida validada no servidor.

## Requisitos

- Node.js 22 ou mais recente
- npm (o repositório também mantém `bun.lock` para quem usa Bun)
- Conta Cloudflare apenas para criar o D1 remoto e fazer deploy; o fluxo local
  funciona sem login na Cloudflare

## Instalação local

```bash
npm install --no-package-lock
cp .dev.vars.example .dev.vars
```

Troque `BETTER_AUTH_SECRET` em `.dev.vars` por um segredo com ao menos 32
caracteres. Uma forma de gerar:

```bash
openssl rand -hex 32
```

Prepare o D1 local e inicie o Worker:

```bash
npm run db:migrate:local
npm run dev
```

A aplicação fica em [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Roteiro de teste da autenticação

1. Abra `/sign-in`, selecione **Cadastrar** e crie uma conta.
2. Confirme o redirecionamento para `/account`.
3. Recarregue `/account`: a sessão deve continuar ativa.
4. Clique em **Sair** e tente abrir `/account` diretamente: a aplicação deve
   redirecionar para `/sign-in`.
5. Tente entrar com uma senha incorreta: a área protegida não deve ser aberta.
6. Pare e inicie `npm run dev` novamente. Entre com a conta anterior para
   verificar que usuário e credencial permaneceram no D1 local.

Para apagar o banco local e repetir do zero, remova somente o estado do D1 em
`.wrangler/state` e aplique novamente as migrações.

## Schema e migrações

O schema do Better Auth está versionado em `src/lib/schema.ts`. O arquivo
`better-auth.config.ts` permite que o CLI carregue a configuração fora do
runtime do Worker, sem depender de `cloudflare:workers`:

```bash
npm run auth:schema
npm run db:generate
npm run db:migrate:local
```

Revise o diff do schema antes de gerar uma nova migração. Migrações aplicadas
não devem ser reescritas; crie sempre uma nova.

O Wrangler controla a tabela interna de migrações. Executar
`npm run db:migrate:local` novamente deve responder que não há migrações a
aplicar.

## Verificações

```bash
npm run typecheck
npm run build
```

## D1 remoto e deploy futuro

Crie a base e copie o `database_id` retornado para `wrangler.jsonc`:

```bash
npx wrangler login
npx wrangler d1 create saveslot
```

Cadastre o segredo sem colocá-lo no Git:

```bash
npx wrangler secret put BETTER_AUTH_SECRET
```

Configure `BETTER_AUTH_URL` com a URL HTTPS final e, caso necessário,
`BETTER_AUTH_TRUSTED_ORIGINS` com uma lista de origens separadas por vírgula.
Depois aplique as migrações e publique:

```bash
npm run db:migrate:remote
npm run build
npx wrangler deploy
```

## Organização da autenticação

```text
src/server/modules/auth/
├── auth.server.ts       # instancia e configura Better Auth
├── session.server.ts    # leitura e exigência de sessão no servidor
└── auth.functions.ts    # fronteira TanStack para a interface web

src/lib/auth-client.ts   # cliente React, sem importar código do Worker
src/routes/api/auth/$.ts # GET/POST delegados ao Better Auth
src/routes/sign-in.tsx   # cadastro e login
src/routes/account.tsx   # exemplo protegido
```

OAuth, verificação de e-mail e recuperação de senha não fazem parte desta
primeira entrega.

[Documentação histórica do protótipo](docs/README.md)
