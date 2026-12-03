# Mobile: companion Expo

**Direção escolhida; não implementada.** React Native + Expo é companion de consulta, com mesma conta e API pública autenticada. Pode desenvolver shell, navegação e telas de leitura com mocks do core em paralelo; login e leitura real dependem do contrato de sessão. Compartilhar tokens, não dependências de web/DOM. Nada de D1, segredos de servidor ou lógica de cron no companion.

Validar cliente Expo do Better Auth, armazenamento seguro da sessão e redirects autorizados na primeira integração. Confirmar conta correta, ausência de coleção antes da autenticação e limpeza da sessão e dos dados sensíveis no logout. Identificar o que foi verificado em aparelho, simulador e mocks.

Push, edição, paridade com web e publicação nas lojas não bloqueiam o hackathon. O iPhone Duo também é pretendido para experimentar desenvolvimento com Devin, mas isso não prova compatibilidade de uma integração específica. [Better Auth + Expo](https://better-auth.com/docs/integrations/expo) · [Expo em monorepos](https://docs.expo.dev/guides/monorepos/) · [identidade](identidade.md) · [entrega](entrega-demo.md).

## Referências para implementar e verificar

Consulte estas fontes para a [SS-12](../tasks/12-ss-12-companion-expo.md), respeitando as versões e o estado real da branch:

- [Development builds Expo](https://docs.expo.dev/develop/development-builds/introduction/): ao escolher entre Expo Go e build próprio e verificar requisitos do ambiente; comandos podem gerar arquivos ou instalar e não foram executados por esta pesquisa.
- [iOS Developer Mode](https://docs.expo.dev/guides/ios-developer-mode/): antes de avaliar build local ou distribuição interna em aparelho iOS 16+; não é requisito de simulador.
- [Expo Linking no SDK 55](https://docs.expo.dev/versions/v55.0.0/sdk/linking/): ao verificar esquema de URL e retorno de autenticação na versão correspondente.
- [Better Auth + Expo](https://better-auth.com/docs/integrations/expo): quando existir backend de identidade, para conferir origem, armazenamento e redirects com as versões adotadas; método de login e compatibilidade continuam pendentes de prova.
- [Acessibilidade React Native 0.83](https://reactnative.dev/docs/0.83/accessibility): ao verificar rótulos, leitor de tela e interação; confirmar a versão efetiva antes de aplicar detalhes de API.

**Roteiro e limites:**

1. Na revisão isolada da fundação `08ba2d7` observada, o lockfile registra Expo `55.0.32` e React Native `0.83.10`; foi relatada verificação de bundle. Isso é evidência de pacotes e bundle nessa revisão, não de execução em aparelho, integração de sessão ou teste do iPhone Duo. A disponibilidade na branch da SS-12 deve ser conferida novamente.
2. Para um teste genérico, identificar se o alvo é simulador, Expo Go ou build de desenvolvimento e registrar versões, pré-requisitos, método e resultado. Um build local iOS precisa de ambiente nativo adequado; instalação em aparelho e distribuição podem exigir assinatura, permissões, contas ou custos conforme o método. Consultar as fontes antes de executar qualquer etapa.
3. Para a prova específica no **Duo**, além do teste genérico, registrar o aparelho e versão do sistema, método de instalação e os modos de tela realmente disponíveis; avaliar legibilidade, toque, navegação, sessão e troca de conta nesse aparelho. Não inferir formato, recursos ou compatibilidade que não tenham sido observados. Uso de Devin no Duo é uma prova separada do companion Expo. Nenhuma dessas provas foi executada nesta pesquisa.
