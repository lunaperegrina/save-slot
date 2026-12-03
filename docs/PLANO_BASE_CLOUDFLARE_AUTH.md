# Save Slot — plano de implementação da base

## Objetivo e limites

Entregar **um app TanStack Start (React) em Cloudflare Workers**, com SSR, D1 via Drizzle, cadastro/login/logout por e-mail e senha via Better Auth, sessão persistida e uma página protegida. A arquitetura deve permitir acrescentar módulos de negócio sem criar outro backend agora. Nesta entrega, gerar somente as tabelas necessárias à autenticação; os arquivos de banco e schemas preexistentes ficam fora do escopo e não devem ser alterados nem usados como entrada da migração.

OAuth, verificação de e-mail, recuperação de senha, catálogo, coleção, ferramentas MCP e deploy remoto ficam para etapas posteriores. Documentar como fazer o deploy, mas validar a entrega no runtime local da Cloudflare.

## Decisões de arquitetura

- Um Worker atende páginas SSR, server functions e `/api/auth/$`. O navegador chama as rotas do app; só código do servidor acessa D1 e segredos.
- Os arquivos de `src/routes` são adaptadores finos: recebem a requisição, chamam o módulo e retornam resposta ou redirecionamento. Colocar regras, acesso a dados e verificação de sessão em `src/server/modules/<funcionalidade>`; começar por `auth`.
- Separar `src/server/db` (cliente D1, schema e migrações) e `src/server/config` (validação da configuração). Instanciar Drizzle a partir do binding `DB` do Worker, sem conexão global em Node.
- Manter `src/lib/auth-client.ts` no lado cliente, sem importar `.server.ts`. O módulo `auth` fornece uma fábrica de Better Auth que recebe dependências de servidor, um serviço para obter/exigir sessão e um handler para a rota.
- Autenticar toda operação protegida **dentro do servidor**, inclusive chamadas diretas às server functions. A página protegida também consulta sessão em `beforeLoad` por meio de uma server function e redireciona visitantes para `/login`; o redirecionamento de interface não substitui a checagem das operações.
- O `user.id` da sessão será a identidade das futuras funcionalidades. Não aceitar um `ownerId` fornecido pelo cliente como autoridade.

## Estrutura esperada

```text
src/
  routes/
    api/auth/$.ts             # GET/POST -> handler do módulo auth
    login.tsx
    register.tsx
    _protected.tsx            # beforeLoad que consulta sessão no servidor
    _protected/dashboard.tsx  # exemplo de acesso protegido
  lib/auth-client.ts          # createAuthClient; seguro para o navegador
  server/
    config/env.server.ts      # DB, secret, base URL e origens por ambiente
    db/client.server.ts       # drizzle(env.DB, { schema })
    db/schema/auth.ts         # gerado/revisado pelo CLI do Better Auth
    modules/auth/
      auth.server.ts          # fábrica/configuração Better Auth + adapter SQLite
      auth-handler.server.ts  # encaminha Request ao auth.handler
      auth-service.server.ts  # getSession / requireSession
      auth.functions.ts       # ponte createServerFn para beforeLoad, se necessária
auth.config.ts                # configuração carregável pelo CLI sem Worker/D1
drizzle.config.ts             # schema de auth; dialect sqlite; out migrations
drizzle/                      # SQL e metadados/snapshots gerados pelo Drizzle Kit
vite.config.ts
wrangler.jsonc
```

Os nomes podem acompanhar o scaffold da versão instalada, preservando essas fronteiras. O `auth.config.ts` deve declarar as mesmas opções que afetam o schema de produção (no mínimo `emailAndPassword.enabled`), sem importar `cloudflare:workers`, `env.DB` ou `.server.ts`. A configuração efetiva do runtime pode compartilhar opções puras com o CLI. Gerar schema com o CLI usando explicitamente `--config`, `--adapter drizzle`, `--dialect sqlite` e `--output`; revisar o resultado e versioná-lo. Evitar `auth migrate` e `drizzle-kit push`: o histórico aplicado deve ser o SQL versionado e controlado pelo Wrangler.

## Etapas para o implementador

### 1. Bootstrap e runtime

1. Trabalhar na raiz do projeto Git existente; verificar `git status` antes de editar. Preservar alterações locais. Não tocar nos arquivos de banco atuais. Escolher um gerenciador de pacotes e versionar o lockfile.
2. Criar TanStack Start com Vite no projeto, sem sobrescrever arquivos preexistentes. Configurar `cloudflare({ viteEnvironment: { name: 'ssr' } })`, `tanstackStart()` e React no Vite. Não incluir adaptador Nitro. Configurar `wrangler.jsonc` com `main: "@tanstack/react-start/server-entry"`, data de compatibilidade atual e `nodejs_compat` se exigido pelas dependências instaladas.
3. Acrescentar binding D1 `DB` e scripts para `dev` (`vite dev`), `build` (`vite build`), `typecheck` (`tsc --noEmit`), `cf-typegen` (`wrangler types`) e `preview` (`vite preview`). Gerar tipos do Worker. Confirmar primeiro que uma página simples responde pelo `vite dev` no runtime local da Cloudflare.

### 2. Schema e migrações

4. Criar uma configuração do Better Auth carregável pelo CLI e gerar o schema Drizzle/SQLite de `user`, `session`, `account` e `verification` conforme a versão instalada. Usar `auth.config.ts` isolado do Worker e saída em `src/server/db/schema/auth.ts`.
5. Configurar Drizzle Kit com `dialect: 'sqlite'`, somente esse schema e uma pasta nova `drizzle/`. Executar `drizzle-kit generate` e versionar SQL e snapshots. Inspecionar tabelas, índices, chaves e defaults produzidos; revisar diferenças caso a versão do Drizzle Kit use outro layout.
6. Apontar `migrations_dir` do binding D1 para a pasta gerada. Se o SQL ficar em subpastas, definir `migrations_pattern` para os arquivos `migration.sql` nessa pasta; se ficar no topo, usar a descoberta padrão do Wrangler. O padrão deve selecionar **somente SQL aplicável**, sem snapshots. Wrangler será o único aplicador dessas migrações (não rodar também `drizzle-kit migrate`).
7. Aplicar em um D1 local vazio com `wrangler d1 migrations apply <database_name> --local`. Repetir o comando e verificar que nenhuma migração é reaplicada. Usar `wrangler d1 migrations list <database_name> --local` ou consultar `d1_migrations` para registrar a evidência. Não apagar um banco local preexistente para esse teste: usar uma base local isolada caso já haja dados.

### 3. Auth e sessão

8. Instanciar Drizzle com `drizzle(env.DB, { schema })` no servidor e Better Auth com `drizzleAdapter(db, { provider: 'sqlite', schema })`, sem habilitar transações interativas. Ligar `emailAndPassword: { enabled: true }`; configurar `secret`, `baseURL` e `trustedOrigins` de forma explícita e restrita para cada ambiente. Falhar claramente se faltar configuração. Guardar o segredo local em `.dev.vars` ignorado pelo Git, com `.dev.vars.example` sem valor real; para produção, documentar `wrangler secret put BETTER_AUTH_SECRET` e a URL HTTPS do Worker/domínio.
9. Criar a rota `src/routes/api/auth/$.ts` que encaminha **GET e POST** ao `auth.handler(request)` do módulo. Criar o auth client separado para `signUp.email`, `signIn.email` e `signOut`. Usar URL de mesma origem para o cliente.
10. Implementar `getSession`/`requireSession` com `auth.api.getSession({ headers: getRequestHeaders() })` em contexto de requisição. `beforeLoad` da rota protegida chama uma server function que verifica a sessão. Toda server function protegida chama `requireSession` novamente e responde sem dados em caso de ausência de sessão. Não confiar em estado de autenticação do navegador.

### 4. Fluxo verificável e entrega

11. Criar páginas mínimas de cadastro, login e dashboard protegido, com erros visíveis e botão de sair. Validar na mesma origem: cadastro; login; recarga e navegação mantendo a sessão; logout; senha incorreta; acesso direto sem sessão; chamada direta à server function protegida sem cookie; conta disponível após reiniciar `vite dev`.
12. Executar geração de tipos, checagem de tipos, build e `wrangler deploy --dry-run` depois do build. O dry run verifica o pacote gerado, **não** publica o Worker. Rodar o fluxo real no runtime local após a migração D1. Registrar resultados e eventuais limitações reais no README.
13. Atualizar o README com comandos **testados** de instalação, configuração `.dev.vars`, geração de tipos, geração e aplicação de migração, `dev`, `preview`, `typecheck`, `build` e dry run. Documentar criação de D1 remoto com `wrangler d1 create`, inserção do `database_id` retornado no binding, `wrangler d1 migrations apply <database_name> --remote`, definição de segredos e comando futuro de deploy. Não criar banco remoto nem publicar nesta entrega.

## Critérios de aceite

- `vite dev` executa SSR e handler de autenticação no runtime local de Workers com o binding `DB` funcional.
- Um D1 local vazio recebe a migração inicial; a segunda aplicação não cria nem altera tabelas novamente.
- Cadastro, login e logout funcionam; a sessão sobrevive a recarga; a conta sobrevive ao reinício local.
- Senha incorreta não cria sessão; rota e server function protegidas recusam acesso sem sessão.
- Segredo e binding não aparecem no bundle cliente nem são versionados com valores reais.
- `cf-typegen`, `typecheck`, `build` e `wrangler deploy --dry-run` concluem; README contém os comandos efetivamente usados e instruções de deploy futuro.

## Referências oficiais para conferir ao implementar

- TanStack Start no Cloudflare: https://tanstack.com/start/latest/docs/framework/react/guide/hosting
- Cloudflare + TanStack Start e bindings: https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/
- Drizzle Kit `generate`: https://orm.drizzle.team/docs/drizzle-kit-generate
- Migrações D1: https://developers.cloudflare.com/d1/reference/migrations/
- Better Auth com TanStack Start: https://better-auth.com/docs/integrations/tanstack
- Adapter Drizzle: https://better-auth.com/docs/adapters/drizzle
- CLI do Better Auth: https://better-auth.com/docs/concepts/cli
