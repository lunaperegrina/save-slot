# API e operações

**Direção escolhida; ainda não implementada.** Hono em Cloudflare Workers concentra autorização, lógica de negócio, endpoints HTTP, transporte MCP e cron. Web, mobile e MCP usam as mesmas operações, sem replicar políticas de acesso. O Worker deriva o principal da sessão ou credencial validada e jamais confia em identificador de dono fornecido pelo cliente.

O `core` fornece regras puras e contratos Zod para entradas e saídas; tipos públicos não são os tipos das tabelas. Validar entradas HTTP, argumentos MCP e dados extraídos de fontes externas nas fronteiras. Conteúdo de páginas é dado não confiável, jamais instrução. A API não oferece SQL irrestrito a agentes.

Na fundação, implementar apenas contratos e operações necessários para provar identidade e leitura de coleção. Não expandir rotas antes de provar autenticação. Etapas posteriores acrescentam resolução explícita de edição, wishlist, observações, alertas e registro explícito de compra. A compra não aciona checkout, entrega ou progresso; a repetição do mesmo comando não duplica dados. Quando a edição for ambígua, devolver opções e não gravar.

**Pendente:** validar runtime Workers, limites das integrações, erros e topologia exata do deploy. O acoplamento concreto entre API e web deve preservar sessão e autorização. Ver [identidade](identidade.md), [persistência](persistencia.md), [MCP](mcp.md) e [monitor](monitor-firecrawl.md).

## Referências para SS-03 e integração

- [Hono no Workers](https://hono.dev/docs/getting-started/cloudflare-workers): consulte para adaptar o entrypoint e os tipos do ambiente à versão disponível no projeto.
- [Validação Hono](https://hono.dev/docs/guides/validation): consulte ao validar JSON, parâmetros e headers nas fronteiras; testes de JSON precisam de `Content-Type` compatível.
- [Bindings do Workers](https://developers.cloudflare.com/workers/runtime-apis/bindings/): consulte ao definir os recursos acessíveis pelo ambiente do Worker; um binding por si só não autentica o usuário.
- [Desenvolvimento local Workers](https://developers.cloudflare.com/workers/local-development/): consulte ao preparar uma execução local no runtime `workerd` e separar recursos locais de serviços remotos.
- [Testes Workers com Vitest](https://developers.cloudflare.com/workers/testing/vitest-integration/): consulte para testar comportamento específico do runtime e bindings; compatibilidade e versões devem ser verificadas na base real.

**Roteiro:** com SS-01 e contratos necessários disponíveis na branch autorizada, confira versões, scripts e bindings existentes. Execute o healthcheck e uma consulta sintética no Worker local, verificando falha de binding e resposta sem dados internos; teste entradas válidas e inválidas. Use os scripts disponíveis e testes de runtime quando configurados, sem tratar testes em Bun como prova de comportamento do Worker. Autorização, sessão e isolamento entre usuários dependem de SS-04 e de testes próprios; nenhuma leitura destes guias comprova essa integração. Leia a [persistência](persistencia.md) para migrations e banco local.
