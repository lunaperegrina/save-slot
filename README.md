# SaveSlot

SaveSlot is a collection for games and movies that you can eventually manage through conversation. The goal is to tell an assistant, “Add my physical Switch 2 edition of Hades II,” have it call a SaveSlot MCP tool, and see the result in the web collection. The assistant and web app will use the same database through a server API.

The data model distinguishes a **work** (a game or movie), a **commercial edition** (such as a cartridge, Blu-ray, or digital license), and a **copy** owned by a person. An edition can include multiple works, so a bundle remains one product and one copy. SaveSlot also models personal progress and ratings, a wishlist, marketplace listings, price observations, and alerts.

## Current status

This repository currently provides the **database foundation**, not a running web app or MCP server. It contains a Drizzle schema and two Cloudflare D1 compatible SQLite migrations. The previous prototype and plans are archived under [`docs/primeiro-prototipo/`](docs/primeiro-prototipo/). Authentication, HTTP/MCP operations, scheduled price checks, and marketplace integrations still need to be built. Do not use the SQL examples below as a substitute for server-side authorization.

## Clone and try the database locally

You need Git, Python 3, and the SQLite command-line tool. On Arch Linux, install any missing prerequisites with:

```sh
sudo pacman -S --needed git python sqlite
```

1. Clone the repository:

   ```sh
   git clone https://github.com/lunaperegrina/save-slot.git
   cd save-slot
   ```

   If the database branch has not been merged into `main` yet, run `git switch --track origin/feat/database-collection-wishlist-prices`.

2. Run the database contract tests:

   ```sh
   python3 -m unittest discover -s apps/api/test -v
   ```

3. Create a disposable local SQLite database and apply the migrations in order. Keep the following commands in the same shell so `$DB_FILE` remains available:

   ```sh
   DB_FILE="$(mktemp /tmp/saveslot-demo.XXXXXX.db)"
   sqlite3 "$DB_FILE" < apps/api/migrations/0001_collection.sql
   sqlite3 "$DB_FILE" < apps/api/migrations/0002_personal_and_offers.sql
   sqlite3 "$DB_FILE" '.tables'
   ```

4. Add a small sample collection. The owner ID is only a local test value; the future API will derive it from an authenticated session:

   ```sh
   sqlite3 "$DB_FILE" <<'SQL'
   PRAGMA foreign_keys = ON;
   INSERT INTO catalog_items (id, kind, title)
   VALUES ('hades-ii', 'game', 'Hades II');
   INSERT INTO editions (id, title, platform, format, medium)
   VALUES ('hades-switch-physical', 'Hades II', 'nintendo-switch-2', 'physical', 'cartridge');
   INSERT INTO edition_items (edition_id, item_id)
   VALUES ('hades-switch-physical', 'hades-ii');
   INSERT INTO copies (id, owner_id, edition_id, operation_key, request_hash)
   VALUES ('copy-1', 'demo-owner', 'hades-switch-physical', 'demo-add-1', 'demo-request-hash');
   INSERT INTO wishlist_items (id, owner_id, item_id, edition_id, target_amount_minor, currency)
   VALUES ('wish-1', 'demo-owner', 'hades-ii', 'hades-switch-physical', 25000, 'BRL');
   SQL
   ```

5. Query the collection and wishlist:

   ```sh
   sqlite3 -header -column "$DB_FILE" "SELECT c.id AS copy_id, i.title, e.platform, e.format FROM copies c JOIN editions e ON e.id = c.edition_id JOIN edition_items ei ON ei.edition_id = e.id JOIN catalog_items i ON i.id = ei.item_id WHERE c.owner_id = 'demo-owner';"
   sqlite3 -header -column "$DB_FILE" "SELECT i.title, w.target_amount_minor, w.currency FROM wishlist_items w JOIN catalog_items i ON i.id = w.item_id WHERE w.owner_id = 'demo-owner';"
   ```

   `25000 BRL` means BRL 250.00. The sample file is in `/tmp`; remove it when finished with `rm "$DB_FILE"`.

## Cloudflare D1 integration

The application is planned to run on Cloudflare Workers with D1 and Drizzle. When the API Worker exists, configure its `DB` binding and point `migrations_dir` to `apps/api/migrations` from the repository root, or `migrations` when running Wrangler from `apps/api`. Apply migrations with Wrangler to a **new local D1 database** and verify that running them a second time finds nothing pending. SQLite tests validate the schema but do not establish D1 runtime or concurrency behavior.

For table descriptions, idempotency rules, and the price-monitoring contract, see [`apps/api/README.md`](apps/api/README.md). The [product notes](docs/primeiro-prototipo/DOCS/PRODUCT.md) and [MVP plan](docs/primeiro-prototipo/DOCS/MVP.md) explain the intended end-to-end experience.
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
