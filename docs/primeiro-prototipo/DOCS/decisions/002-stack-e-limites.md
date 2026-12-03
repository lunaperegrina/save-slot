# 002 — Stack e limites do monorepo

**Estado da direção:** escolhida para o MVP na [arquitetura atual](../ARCHITECTURE.md). **Implementação:** ainda não comprovada; integrações precisam ser validadas.

## Direção escolhida

- Bun Workspaces para scripts e dependências com um lockfile; TypeScript e Zod para contratos e validação de fronteiras. O runtime de produção previsto é Cloudflare Workers, não Bun; Turbo só com necessidade concreta de orquestração ou cache.
- `apps/api`: Hono em Worker para autorização, operações, HTTP, MCP e tarefas agendadas. `apps/web`: TanStack Start e Vite em outro Worker. `apps/mobile`: React Native e Expo como companion de consulta.
- `packages/core`: tipos inferidos, contratos Zod e regras puras de domínio; sem importação de React, Hono, Drizzle ou bindings Cloudflare. Contrato público não é tipo de tabela. `packages/ui`: tokens e componentes web onde houver reuso, sem forçar mesmos componentes em DOM e React Native.
- Cloudflare D1 (SQLite) e Drizzle ORM pelo binding do Worker, com schema e migrations versionados no app de API. Gerar com Drizzle Kit, revisar SQL e aplicar com Wrangler; validar do zero em D1 local e ambiente isolado. Não converter o SQL histórico em migration nem usar `push` diretamente no banco remoto. Não presumir transações interativas; avaliar constraints e D1 batch para atomicidade simples.
- Better Auth com adaptador Drizzle/SQLite é direção de identidade e sessão. React Email e Resend são direção para e-mail; Expo acompanha a mesma conta e API autenticada. Integrações e templates permanecem no app da API até existir motivo para extraí-los.
- A web prevê SSR e Server Functions, podendo usar Service Binding à API preservando sessão e cookies quando aplicável. Service Binding não substitui autorização. Não depender de React Server Components experimentais.

## Pendente de validação

Confirmar versões estáveis compatíveis, código gerado do Better Auth e funcionamento no Worker antes de fixar o lockfile. Validar sessão Expo, armazenamento seguro e redirects. Testar renderização React Email no runtime escolhido; se incompatível, manter template e validar renderização separada antes do envio. Os limites exatos de deploy, bindings, ambientes, custo e operação ainda precisam de teste: não confundir direção Cloudflare com topologia final implantada. Método de login e provedor OAuth MCP estão em [identidade](003-identidade-e-mcp.md).

## Implementado e evidência

Esta é uma direção documentada, não evidência de pacotes, serviços, migrations ou infraestrutura implementados. A arquitetura e seus índices registram referências oficiais e critérios de teste.
