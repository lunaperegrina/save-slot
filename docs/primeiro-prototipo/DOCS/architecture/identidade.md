# Identidade e sessões

**Direção escolhida; não implementada:** Better Auth para usuários e sessões, com adaptador Drizzle/SQLite e uma identidade por pessoa. Confirmar versões estáveis compatíveis e código gerado no Worker antes de fixar lockfile. API deriva o principal da sessão ou credencial validada, nunca do proprietário declarado pelo cliente; testar duas contas sintéticas e acessos cruzados negados.

**Pendente de escolha e teste:** método inicial de login, implementação de sessão no Worker e no Expo, estratégia de isolamento das escritas da demo pública e provedor OAuth do MCP. Better Auth como sistema de contas não determina automaticamente o provedor OAuth de cada cliente MCP. Não exigir login pessoal para jurados nem vazar dados ou credenciais nas demonstrações.

A sessão web identifica a pessoa durante o consentimento, mas não é credencial a ser colada no chat. Credenciais de MCP são próprias, com escopo e audiência. Na web, preservar cookies de ida e resposta quando aplicável; Service Binding não substitui autorização. No mobile, validar armazenamento seguro e redirects autorizados. Para login por e-mail e senha, [e-mail de conta](email.md) descreve verificações antes de cadastro público.

Fontes: [Better Auth + Drizzle](https://better-auth.com/docs/adapters/drizzle), [Better Auth + Expo](https://better-auth.com/docs/integrations/expo), [Better Auth: e-mail e senha](https://better-auth.com/docs/authentication/email-password). Ver [MCP](mcp.md), [API](api.md) e [demo](entrega-demo.md).

## Referências para SS-04

As páginas abaixo são leitura; nenhuma comprova configuração ou login no SaveSlot:

- [Better Auth no Cloudflare](https://better-auth.com/docs/guides/cloudflare): ao avaliar compatibilidade de runtime, variáveis e origem da requisição para a versão adotada. Confira também as [APIs Node no Workers](https://developers.cloudflare.com/workers/runtime-apis/nodejs/); uma flag de compatibilidade não garante que toda API Node funcione.
- [Adaptador Drizzle e geração de schema](https://better-auth.com/docs/adapters/drizzle): ao relacionar schema de autenticação, adaptador e migrations revisáveis. Compare o código gerado e a documentação com as versões fixadas, sem usar instaladores ou `latest` como prova de compatibilidade.
- [Gerenciamento de sessões](https://better-auth.com/docs/concepts/session-management): ao definir validação no servidor, expiração, renovação e revogação.
- [Cookies](https://better-auth.com/docs/concepts/cookies): ao revisar atributos, domínios e restrições de navegador, especialmente no caminho de SSR e em origens distintas.

**Roteiro de validação, após SS-02 e SS-03:** confira as versões e a compatibilidade efetiva do Worker; prepare banco D1 local e transporte de e-mail falso conforme a implementação escolhida. Revise schema e migration antes de aplicá-la localmente. Com duas contas sintéticas, verifique criação e isolamento das sessões, ausência de sessão, expiração, logout repetido, origens e redirects indevidos; IDs de dono enviados pelo cliente não devem permitir acesso cruzado. Registre runtime e evidências sem expor cookies ou segredos. A integração Expo, a topologia web e o OAuth de MCP exigem provas próprias; método de login e provedor OAuth continuam pendentes.
