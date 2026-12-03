# [SS-12] Criar companion Expo de leitura no iPhone
[Acompanhar a issue no GitHub](https://github.com/Rychillie/save-slot/issues/12)

## Objetivo e contexto

Criar um companion React Native/Expo para consultar a coleção da mesma conta do SaveSlot no iPhone. A API central continua responsável por identidade e regras; o app móvel é de leitura e não bloqueia a demo do hackathon. A direção de stack é escolhida para o MVP, mas a compatibilidade real de sessão, redirects e dispositivos precisa ser testada.

## Pré-requisitos e sequência

- A partir de [SS-02 — contratos e fixtures](https://github.com/Rychillie/save-slot/issues/2), shell, navegação e telas podem avançar em paralelo usando mocks sintéticos; para autenticação e leitura reais, depende de [SS-04 — contas e sessões](https://github.com/Rychillie/save-slot/issues/4).
- Wishlist read-only é opcional quando [SS-08](https://github.com/Rychillie/save-slot/issues/8) estiver disponível. Não suponha que uma tarefa ainda não entregue esteja pronta.
- Leia `AGENTS.md`, `DOCS/MVP.md`, `DOCS/architecture/README.md` e `DOCS/decisions/README.md`; confira estado real das dependências, use branch indicada ou relate bloqueio. O Plano 0 é histórico, não implementação.

## Trabalho solicitado

1. No `apps/mobile` existente ou criado pela fundação, preparar shell e navegação em Expo, usando contratos/fixtures do `packages/core`. Reusar tokens de cor, tipografia e espaçamento quando compatíveis; não importar componentes web/DOM para React Native nem acoplar core a React ou infraestrutura.
2. Com API e sessão disponíveis, validar integração Expo do Better Auth na versão escolhida: armazenamento seguro, configuração de origens, URLs e redirects autorizados e comunicação com a mesma API autenticada. Não colocar segredos de servidor, binding D1 ou regras de cron no app.
3. Implementar login, logout e coleção read-only com loading, vazio, erro e sessão expirada. Uma sessão ausente não mostra dados privados. Logout invalida a sessão conforme contrato e remove dados sensíveis locais; impedir exibição de cache da conta anterior ao trocar de usuário.
4. Se o login inicial ainda não foi decidido, respeitar o método realmente adotado pela base; não converter proposta de e-mail/senha em decisão unilateral. Sinalizar limitações da integração Expo e do aparelho testado.

## Testes e validação

- Fixtures e mocks: duas contas diferentes e estados de leitura; sem rede ou sem sessão exibir estado apropriado, sem conteúdo privado.
- API e sessão: conta A vê apenas seus exemplares; conta B vê somente os seus; sessão inválida/expirada é recusada; logout e troca de conta não reutilizam cache privado; falha de rede é recuperável.
- Build de desenvolvimento abre no iPhone ou simulador disponível. Verificar navegação, legibilidade e acessibilidade básica; documentar plataforma, versão, quais fluxos foram testados em aparelho e quais ficaram simulados. Não afirmar que iPhone Duo foi validado sem evidência.
- Executar testes, tipos, lint e build do workspace pelos scripts realmente definidos no repo; registrar comandos, resultado e versões. Sem instalação, publicação ou acesso externo além do autorizado no momento da implementação.

## Critérios de aceite

- [ ] Shell com mocks pode ser avaliado independentemente do backend; integração real só é declarada após teste.
- [ ] Login/logout usam a conta e API centrais; sessão e redirects foram validados no runtime móvel escolhido.
- [ ] Sem autenticação nenhuma coleção privada aparece; isolamento de duas contas e limpeza local após sair foram exercitados.
- [ ] Coleção é legível e somente leitura; testes positivos, negativos e limites são documentados.
- [ ] Entregáveis e evidências distinguem simulador, aparelho físico e verificação não realizada.

## Fora do escopo e entrega

Sem edição de coleção, push notifications, cron no celular, acesso direto ao banco, exigência de paridade com web, publicação em lojas ou dependência do companion para a demo. Não use credenciais pessoais nem faça push/deploy/merge sem autorização aplicável; merge é de Rychillie. Entregue mudança revisável, testes e pendências.
