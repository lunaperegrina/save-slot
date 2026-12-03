# SaveSlot

SaveSlot é um catálogo de games que teu assistente de IA consegue consultar e atualizar. A coleção fica no SaveSlot; tu não precisa trocar de assistente nem instalar outro chat.

A primeira história que o projeto quer provar:

1. “Coloca **Hades II físico de Switch** na minha wishlist e me avisa se baixar de **R$ 250**.”
2. O assistente identifica a edição, pede confirmação se houver dúvida e grava o desejo via MCP. O SaveSlot acompanha ofertas da edição escolhida, mesmo com o chat fechado.
3. Quando o preço cruza o limite, o SaveSlot mostra a loja, o preço e a fonte. Se tu disser “comprei”, ele registra o exemplar na coleção sem marcar o jogo como jogado.

**Status:** fundação local para o Hack Brasil 2026, com aplicações mínimas de demonstração. Catálogo, servidor MCP e alertas ainda não estão implementados.

## Documentação

- [Visão do produto](DOCS/PRODUCT.md)
- [MVP e critérios de aceite](DOCS/MVP.md)
- [Arquitetura e stack](DOCS/ARCHITECTURE.md)
- [Modelo de dados](DOCS/DATA_MODEL.md)
- [Decisões e perguntas em aberto](DOCS/DECISIONS.md)
- [Índice de arquitetura por tema](DOCS/architecture/README.md)
- [Registros de decisões e propostas](DOCS/decisions/README.md)
- [Índice das issues e tarefas](DOCS/tasks/README.md)
- [Plano 0 — proposta técnica e de entrega](DOCS/PLAN_0.md)
- [Instruções para agentes](AGENTS.md)

## Desenvolvimento local

O monorepo usa Bun Workspaces com Bun 1.3.5 (também indicado em `packageManager`) e Node.js 22.12 ou mais recente para o Vite/TanStack Start. A partir da raiz, instale as dependências fixadas no lockfile:

```sh
bun install --frozen-lockfile
```

As verificações disponíveis são:

```sh
bun run typecheck
bun run test
```

O teste cobre a API mínima; ainda não há lint configurado. Para gerar o build web local, execute `bun run --filter @save-slot/web build`.

Para iniciar cada aplicação separadamente:

```sh
bun run dev:api
bun run dev:web
bun run dev:mobile
```

`apps/api` é uma aplicação Hono mínima; `apps/web` usa TanStack Start; e `apps/mobile` usa Expo. São demonstrações iniciais, sem funcionalidades do produto. A execução no iOS requer ambiente compatível com Expo e simulador ou aparelho configurado. `packages/core` é um ponto de partida sem contratos de domínio e independente dos frameworks. O runtime de produção planejado é Cloudflare Workers; estes comandos locais não validam deploy.

`packages/ui` separa os imports `@save-slot/ui/web/...` (shadcn/ui e CSS Tailwind) de `@save-slot/ui/native` (React Native). A web usa o Button compartilhado; o Expo usa um componente nativo, sem importar componentes DOM, CSS ou Radix. Não há tokens comuns enquanto não houver reuso real. Veja [packages/ui](packages/ui/README.md).

`packages/emails` e `packages/i18n` são placeholders verificáveis por typecheck. O primeiro reserva templates e renderização para React Email e um futuro envio com Resend exclusivamente no servidor, sem integração ou credenciais. O segundo reserva traduções portáteis sem catálogo, biblioteca i18n ou dependência de framework. Veja [emails](packages/emails/README.md) e [i18n](packages/i18n/README.md).

Para adicionar outro componente oficial web, execute `bunx --bun shadcn@4.23.0 add <componente> -c apps/web`, revise os arquivos e dependências gerados e fixe versões antes de atualizar o lockfile. Na versão 4.23.0, a prévia do CLI sugeriu o pacote `cn`; confira os imports e use o utilitário local `@save-slot/ui/web/lib/utils` quando necessário. A configuração segue os guias de [monorepo shadcn/ui](https://ui.shadcn.com/docs/monorepo), [TanStack Start](https://ui.shadcn.com/docs/installation/tanstack) e [Tailwind com Vite](https://tailwindcss.com/docs/installation/using-vite).
