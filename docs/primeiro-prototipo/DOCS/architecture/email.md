# E-mail de conta e alerta

**Direção escolhida; não implementada:** React Email para templates transacionais tipados em HTML e texto simples; Resend para entrega pelo backend. A base `packages/emails` é o destino dos templates e do adaptador de envio server-only; `apps/api` injeta configuração e dispara os fluxos. A criação do workspace não ativa a integração. Se renderização e Worker forem incompatíveis nas versões escolhidas, preservar template e validar renderização separada antes de enviar HTML e texto pela API do Resend.

Se o método inicial for e-mail e senha, priorizar verificação de e-mail e recuperação de acesso. Antes de cadastro público, validar expiração dos links, origens e redirects, limites de reenvio e resposta indistinguível no reset. Usar mecanismo de tarefas em segundo plano do Worker para preservar promessas de envio quando necessário; nunca registrar links ou tokens de verificação em logs.

Usar transporte falso em desenvolvimento, testes e demo pública sintética. Envio real depende de domínio e DNS verificados separadamente e chave mantida como segredo do Worker; não alterar e-mail pessoal nem depender de crédito de finalista. O método de login, domínio e condições de envio real ainda exigem validação. Alerta de preço inicial ocorre no app. E-mail de preço é posterior, com opt-in, idempotência e retry limitado; não bloqueia a demo.

[Resend no Workers](https://resend.com/docs/send-with-cloudflare-workers) · [Renderização React Email](https://react.email/docs/utilities/render) · [Better Auth: e-mail e senha](https://better-auth.com/docs/authentication/email-password) · [identidade](identidade.md).

## Consulta e verificação para SS-07

As referências abaixo são leitura; preview e testes dependem de templates, versões e scripts presentes na branch correspondente. Não enviar mensagens reais na demo sintética.

- [React Email CLI](https://react.email/docs/cli): consulte ao configurar preview local dos templates e conferir o diretório e a versão instalados no projeto.
- [Renderização em HTML e texto](https://react.email/docs/utilities/render): consulte ao testar as duas saídas e o conteúdo dos links fictícios, inclusive a legibilidade do texto simples.
- [Better Auth: verificação e recuperação por e-mail](https://better-auth.com/docs/concepts/email): consulte ao integrar os callbacks aplicáveis ao método de login efetivamente escolhido e aos testes de expiração e redirecionamento.
- [Ciclo de vida do Worker e `waitUntil`](https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil): consulte ao verificar envio em segundo plano, seus limites de execução e o tratamento de falha; manter a promessa não garante entrega.
- [Domínios verificados no Resend](https://resend.com/docs/dashboard/domains/introduction): consulte apenas ao planejar envio real autorizado, que depende de domínio controlado, DNS, conta e segredo; confira custos e condições da conta.

**Roteiro:** com a identidade e os templates disponíveis, use o transporte falso para inspecionar HTML e texto e testar fluxos válidos, expirados, repetidos e redirects inválidos. Exercite falha de envio e pedidos de recuperação para conta existente e inexistente, sem expor tokens nos logs. Teste renderização e execução em segundo plano no runtime Workers escolhido; se incompatíveis, documente o ponto exato e avalie renderização separada. Preview local, transporte falso e aceitação da API não demonstram entrega na caixa postal; qualquer teste real exige autorização separada.
