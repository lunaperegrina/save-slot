# 003 — Identidade, autorização e MCP

**Estado da direção:** princípios e spike definidos. **Pendente:** método de login e provedor OAuth MCP. **Implementação:** não comprovada.

## Princípios definidos

Usar uma única identidade por usuário e derivar dono da sessão ou credencial validada, nunca de identificador aceito sem autorização do cliente. Web, mobile e MCP compartilham as operações e políticas no serviço de domínio. O companion não recebe D1, segredos de servidor ou cron.

O endpoint `/mcp` é interface externa HTTPS com Streamable HTTP, inicialmente somente leitura. A sessão Better Auth identifica a pessoa durante consentimento; o cliente MCP recebe autorização própria, com audiência e escopo para o recurso. Não reutilizar cookie web como credencial MCP nem pedir que se cole token de sessão no chat.

## Spike e alternativas

Primeira prova: `list_collection` em ambiente isolado, com duas contas sintéticas e um jogo distinto para cada uma; descoberta a partir de desafio 401, OAuth com PKCE, consentimento e chamada real. Verificar que cada conta vê apenas sua coleção e que credencial ausente, com audiência errada ou sem escopo de leitura é recusada. Testar registro do cliente, por exemplo CIMD ou DCR, antes de escolher provedor.

Avaliar inicialmente a integração MCP de Better Auth; o provedor Cloudflare é alternativa se o fluxo não fechar, sem criar duas bases de usuários por padrão. Pally é candidato inicial devido ao suporte documentado de MCP por URL, sujeito a compatibilidade da conta. Codex CLI é controle independente no mesmo endpoint. Não presumir suporte de qualquer conta pessoal de ChatGPT. A demo web permanece utilizável sem conta de assistente.

## Questões ainda abertas

O primeiro método de login, provedor OAuth MCP, detalhes de registro e compatibilidade dos clientes e integração da sessão no Worker e Expo dependem de testes. Sessões sintéticas de demo exigem isolamento e desenho próprio. Se login por e-mail e senha for escolhido, verificação e recuperação de acesso ganham prioridade; isso não escolhe esse método agora.

## Implementado e evidência

Nenhum fluxo OAuth, cliente, conta ou sessão está comprovado pela documentação. Ver [arquitetura atual](../ARCHITECTURE.md), [MVP](../MVP.md) e [demo](005-demo-e-entrega.md).
