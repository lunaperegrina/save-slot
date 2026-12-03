# Decisões e perguntas em aberto

Este caminho permanece como índice de compatibilidade para referências existentes. A direção técnica atual está na [arquitetura](ARCHITECTURE.md); o [Plano 0](PLAN_0.md) preserva propostas históricas e não equivale a implementação.

## Direção atual e registros

- [Produto e recorte](decisions/001-produto-e-recorte.md): SaveSlot é catálogo próprio acessível via MCP, sem outro chat; edição exata, wishlist, monitor e compra explicitamente registrada são a primeira fatia. Logística, notícias e jogatinas ficam para depois.
- [Stack e limites](decisions/002-stack-e-limites.md): direção do MVP em Bun Workspaces, TypeScript/Zod, Hono e TanStack Start no Cloudflare Workers, D1 + Drizzle, Better Auth, Expo companion e React Email + Resend. São escolhas de direção, ainda sujeitas a validação de integração e deploy.
- [Identidade e MCP](decisions/003-identidade-e-mcp.md): uma identidade por usuário, autorização do servidor e spike de leitura; método de login e provedor OAuth MCP seguem em aberto.
- [Monitor e fontes](decisions/004-monitor-e-fontes.md): monitor pertence ao app, primeiro alerta no app; Firecrawl é candidato e ainda não está configurado.
- [Demo e entrega](decisions/005-demo-e-entrega.md): repo e implementação novos para o Hack Brasil, demo sintética e sem login pessoal; Devin é o caminho pretendido para experimentar desenvolvimento no iPhone Duo, ainda não configurado.
- [Referências e Pally](decisions/006-referencias-e-pally.md): comparar com o tracker realmente em uso antes de decidir o que trazer; nenhuma integração é presumida.

## A decidir ou validar

- Provedor OAuth do MCP, registro e compatibilidade dos clientes, e integração de sessão no Worker e no Expo.
- Método inicial de login, domínio de envio e condições para habilitar e-mails reais. Primeiro alerta de preço no app; e-mail de preço fica para entrega posterior.
- Isolamento de escritas na demo pública e comportamento após o primeiro cruzamento de preço.
- Fontes reais de metadados e ofertas, critérios de identificação de edição e permissões de uso.
- O que vale trazer dos Trackers do Pally após comparar a estrutura realmente em uso com o rascunho histórico.
- Arquitetura exata do deploy, ambientes, bindings, custos e compatibilidade das integrações escolhidas.

Consulte o [índice completo de decisões](decisions/README.md) e o [template](decisions/TEMPLATE.md). Antes de submeter, confira o [regulamento oficial](https://hackbrasil.com/regulamento), inclusive requisitos de repositório, demo e vídeo.
