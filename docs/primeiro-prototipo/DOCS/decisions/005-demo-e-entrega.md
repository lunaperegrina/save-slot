# 005 — Demo, e-mail e entrega

**Estado:** restrições e ordem geral definidas; detalhes do isolamento e infraestrutura ainda pendentes. **Implementação:** não comprovada.

## Direção definida

O repositório é fundação nova para o Hack Brasil 2026 e a implementação de submissão deve ser nova; não copiar código de projeto privado anterior. Demo e testes públicos usam dados fictícios reproduzíveis, sem dependência de login pessoal, credenciais, dados de conta, pedidos, rastreios ou exportações da coleção pessoal. A demonstração deve distinguir claramente eventos encenados.

O primeiro marco prioriza contratos, identidade, persistência e leitura autenticada da coleção por MCP; depois vêm web mínima e fatia completa edição → desejo → monitor → alerta → compra explicitamente registrada. Expo pode avançar com mocks, integrando sessão e leitura depois do contrato; push, edição e paridade com web não bloqueiam o hackathon.

Para e-mails transacionais, a direção técnica é React Email e Resend no backend, com transporte falso em desenvolvimento, testes e demo sintética. Se login por e-mail e senha for adotado, priorizar verificação e recuperação: links expiram, origens e redirects são validados, reenvios limitados e resposta de reset não revela existência de conta. Tarefas em segundo plano do Worker podem preservar promessas de envio quando necessário. Não gravar tokens ou links nos logs. Envio real exige domínio e DNS próprios verificados e segredo do Worker; não alterar conta de e-mail pessoal nem depender de créditos de finalista.

## Pendências e alternativas

A arquitetura de isolamento de escrita na demo pública, método de login, domínio de envio, condições para envio real e topologia exata de deploy precisam ser testados e decididos. Nenhum usuário deve acessar dados de outro; uma página pública isolada ou cenário somente leitura podem ser avaliados sem expor segredo.

Devin é caminho pretendido para experimentar desenvolvimento via iPhone Duo, não implementação ou integração já configurada. Testar experiência no aparelho, permissões e revisão humana; Firecrawl é candidato, tratado no [registro de monitoramento](004-monitor-e-fontes.md).

Antes de submeter, conferir o [regulamento oficial do Hack Brasil](https://hackbrasil.com/regulamento), elegibilidade do repositório e histórico, requisitos da demo e vídeo, prazo e regras em vigor. Uma hipótese de trilha não garante elegibilidade.

## Implementado e evidência

Este registro não demonstra infraestrutura implantada, e-mail entregue, domínio configurado ou demo funcional. Push, publicação, deploy e merge exigem autorização aplicável; merges são exclusivos de Rychillie.
