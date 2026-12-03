# Arquitetura atual — índice

A direção de stack do MVP foi escolhida; **nesta revisão documental, a aplicação e as integrações ainda não estão implementadas nem validadas**. A fundação SS-01 avança em branch separada; confira o estado efetivo da branch de trabalho antes de concluir que um arquivo ou configuração existe. Método inicial de login, provedor OAuth do MCP, estratégia de isolamento da demo e topologia exata do deploy permanecem em teste. O [Plano 0](../PLAN_0.md) conserva propostas anteriores, não substitui esta direção atual. Para decisões e pendências, veja [decisões](../DECISIONS.md); para comportamento de produto, [MVP](../MVP.md).

- [Monorepo, core e UI](monorepo-core-ui.md): apps, dependências, contratos e tokens.
- [API e operações](api.md): Hono, fronteiras e políticas comuns.
- [Persistência](persistencia.md): D1, Drizzle, migrations e atomicidade.
- [Identidade](identidade.md): Better Auth, sessões e isolamento.
- [MCP remoto](mcp.md): OAuth, clientes e primeira prova de leitura.
- [Web](web.md): TanStack Start, SSR e conexão com API.
- [Mobile](mobile.md): Expo companion de leitura.
- [E-mail](email.md): React Email, Resend e limites de envio.
- [Monitor e Firecrawl](monitor-firecrawl.md): cron, fontes controladas e alertas.
- [Ordem de entrega e demo](entrega-demo.md): dependências, validação e release.

Cada guia reúne fontes oficiais por etapa e uma sequência curta de verificação; escolha o tema relevante e confira a issue antes de executar comandos ou assumir integrações. A [pesquisa de Skills](../tasks/skills-research.md) preserva a triagem de fontes e a disponibilidade observada.

O [índice de compatibilidade](../ARCHITECTURE.md) permanece disponível para links já existentes. Os caminhos de código citados descrevem uma estrutura proposta: não afirmam que os arquivos já existam.
