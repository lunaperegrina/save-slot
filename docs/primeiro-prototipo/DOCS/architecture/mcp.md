# MCP remoto e autorização

**Direção escolhida; ainda não implementada nem validada em cliente.** `/mcp` é interface externa da API em HTTPS com Streamable HTTP; a primeira prova é apenas leitura. A sessão Better Auth identifica a pessoa durante o consentimento. Cada cliente MCP recebe autorização própria, com escopo e audiência do recurso. Não reutilizar cookie web nem pedir que o usuário cole token de sessão no chat. Não há necessidade de duas bases de usuários.

## Primeira prova

Provar `list_collection` em ambiente isolado com duas contas fictícias, cada uma com jogo diferente. Demonstrar descoberta a partir do desafio 401, OAuth com PKCE, consentimento e chamada real; cada pessoa vê somente a própria coleção. Credenciais ausentes, de audiência incorreta ou sem escopo de leitura devem ser recusadas. Validar como o cliente se registra, por exemplo CIMD ou DCR, antes de fechar o provedor.

Começar avaliando a integração MCP do Better Auth; o provedor Cloudflare é alternativa se o fluxo não fechar. **A escolha do provedor OAuth permanece pendente.** Pally é o primeiro candidato porque o produto documenta conexão MCP de terceiros por URL; Codex CLI serve como controle independente no mesmo endpoint. Não assumir funcionamento em qualquer conta ou que conta pessoal do ChatGPT aceite MCP customizado. A demo web deve continuar utilizável sem conta de assistente.

## Evolução posterior

Depois da prova, as capacidades do MVP incluem busca de jogos e edições, consulta de coleção, gravação de desejo e registro explícito de compra. Nomes de ferramentas e contratos finais ainda requerem validação; o Plano 0 contém propostas, não implementação. Busca ambígua retorna candidatos sem gravar; escrita exige identidade da edição e autorização adequada. Comandos repetidos são idempotentes, sem impedir segunda cópia explicitamente solicitada. O monitor permanece no app, não no cliente MCP.

Fontes: [Better Auth: MCP](https://better-auth.com/docs/plugins/mcp) · [OAuth MCP no Workers](https://developers.cloudflare.com/agents/model-context-protocol/protocol/authorization/) · [Pally: conectar MCP por URL](https://pally.com/whats-new/2026-10?lang=en) · [MCP no Codex CLI](https://learn.chatgpt.com/docs/extend/mcp?surface=cli). Ver [identidade](identidade.md) e [API](api.md).

## Consulta e verificação para SS-05

Estas referências são material de leitura; verifique a versão do protocolo e dos clientes na implementação efetiva. Nenhuma conexão é pressuposta.

- [Streamable HTTP: transporte e segurança](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http): consulte ao construir o endpoint único, seus métodos e a validação de `Origin`.
- [Descoberta de autorização e metadados](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization#authorization-server-discovery): consulte ao examinar o desafio `401`, os metadados do recurso e a localização do servidor OAuth.
- [Indicador de recurso](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization#resource-parameter-implementation) e [proteção do código com PKCE](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization#authorization-code-protection): consulte ao testar audiência do token, `resource` e suporte a PKCE; confira também os escopos e erros definidos na mesma especificação.
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector): consulte para inspeção manual de ferramentas e troca de protocolo, depois de conferir a versão e os requisitos locais. O Inspector pode armazenar segredos; não compartilhe URLs de sessão nem dados de autenticação.

**Roteiro:** confirme primeiro as dependências de [SS-05](../tasks/ss-05.md) e um endpoint isolado autorizado. Com duas contas sintéticas, observe descoberta e consentimento, confirme PKCE, recurso e escopo de leitura e compare a coleção de cada principal. Exercite ausência, expiração, audiência incorreta e escopo insuficiente; confira que IDs fornecidos pelo cliente não contornam isolamento. Depois, avalie os clientes autorizados, incluindo Codex CLI e Pally, e registre versão, resultado ou bloqueio sem tokens, cookies ou códigos. A documentação e um teste com Inspector não demonstram que esses clientes já funcionam com o SaveSlot.
