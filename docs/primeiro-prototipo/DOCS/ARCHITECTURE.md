# Arquitetura do SaveSlot — índice de compatibilidade

A direção de stack do MVP foi escolhida, mas ainda não está implementada e suas integrações precisam ser validadas. O método inicial de login, o provedor OAuth do MCP e a topologia exata de deploy seguem pendentes de teste. O [Plano 0](PLAN_0.md) preserva propostas anteriores; a arquitetura atual é a referência para stack e ordem de entrega.

O conteúdo antes reunido nesta página foi organizado em [arquitetura/README.md](architecture/README.md):

- [Monorepo, core e UI](architecture/monorepo-core-ui.md).
- [API e operações](architecture/api.md).
- [Persistência: D1 e Drizzle](architecture/persistencia.md).
- [Identidade e sessões](architecture/identidade.md).
- [MCP remoto e autorização](architecture/mcp.md).
- [Aplicação web](architecture/web.md).
- [Mobile: companion Expo](architecture/mobile.md).
- [E-mail de conta e alerta](architecture/email.md).
- [Monitor de preços, cron e Firecrawl](architecture/monitor-firecrawl.md).
- [Ordem de entrega, validação e demo](architecture/entrega-demo.md).

Consulte também [decisões e perguntas](DECISIONS.md), [modelo conceitual](DATA_MODEL.md) e [MVP](MVP.md). Caminhos de apps e pacotes são alvo planejado, não evidência de código já existente.
