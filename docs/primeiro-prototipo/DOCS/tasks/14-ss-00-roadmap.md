# [SS-00] Roadmap do MVP do SaveSlot
[Acompanhar a issue no GitHub](https://github.com/Rychillie/save-slot/issues/14)

## Resultado esperado

Demonstrar que o SaveSlot mantém o catálogo e que um cliente MCP compatível opera a conta autorizada: leitura autenticada → seleção da edição comercial exata → desejo com preço-alvo → monitoramento independente do assistente → alerta no app → registro de compra solicitado explicitamente. O app não realiza compra financeira, não infere entrega e não marca o jogo como jogado.

Cada issue abaixo é uma tarefa executável e deve conservar seus próprios critérios e evidências; esta issue acompanha dependências e não prova conclusão por si só. Antes de executar uma tarefa, leia `AGENTS.md`, `DOCS/MVP.md`, `DOCS/architecture/README.md` e `DOCS/decisions/README.md`. Caso documentos ou mudanças estejam somente em outro checkout ou branch, use a base indicada ou relate o bloqueio, sem inventar arquivos. O `DOCS/PLAN_0.md` é referência histórica; a arquitetura atual define a direção adotada.

## Preparação recomendada

- [ ] [SS-START — pesquisar Skills e ferramentas](https://github.com/Rychillie/save-slot/issues/15): mapear recursos, fonte e compatibilidade Codex/Devin; não instalar, conectar ou usar credenciais. É recomendada antes de SS-01 e pode ocorrer em paralelo; **não é requisito técnico nem bloqueia o monorepo**.

## Fundação e prova de identidade

- [ ] [SS-01 — monorepo Bun Workspaces](https://github.com/Rychillie/save-slot/issues/1): estrutura, scripts e fronteiras; sem auth ou telas.
- [ ] [SS-02 — contratos Zod e fixtures](https://github.com/Rychillie/save-slot/issues/2): depende de SS-01; DTOs e duas contas sintéticas isoladas de infraestrutura.
- [ ] [SS-03 — Hono Worker e D1/Drizzle](https://github.com/Rychillie/save-slot/issues/3): depende de SS-01; pode avançar em paralelo com SS-02; migrations locais revisáveis.
- [ ] [SS-04 — contas e sessões](https://github.com/Rychillie/save-slot/issues/4): depende de SS-02 e SS-03; principal derivado de sessão, isolamento e autorização. Método inicial de login requer validação.
- [ ] [SS-05 — MCP remoto autenticado](https://github.com/Rychillie/save-slot/issues/5): depende de SS-04; `list_collection` com descoberta, OAuth/PKCE, escopo, audiência e dois usuários sintéticos. Pally é candidato e Codex CLI é controle independente; registrar bloqueios reais, sem prometer suporte universal. O provedor OAuth ainda precisa ser testado.

## Web e fatia principal

- [ ] [SS-06 — web e tokens](https://github.com/Rychillie/save-slot/issues/6): pode iniciar mocks depois de SS-02; integração real depende de SS-04 e SS-05. Login/cadastro, conexão de agente e coleção sem exibir token ou status inventado.
- [ ] [SS-07 — e-mails de conta](https://github.com/Rychillie/save-slot/issues/7): depende de SS-04; transporte falso e testes. É necessário validar os fluxos pertinentes antes de cadastro público real; não exige envio real para a demo sintética.
- [ ] [SS-08 — busca e wishlist HTTP/MCP](https://github.com/Rychillie/save-slot/issues/8): depende de SS-03 e SS-05; edição exata, moeda e valor, ambiguidade sem escrita, escopo e idempotência.
- [ ] [SS-09 — cron e alerta no app](https://github.com/Rychillie/save-slot/issues/9): depende de SS-08; duas fontes controladas, proveniência, observações idempotentes e um alerta por cruzamento elegível com chat fechado.
- [ ] [SS-11 — compra explícita e integração web](https://github.com/Rychillie/save-slot/issues/11): depende de SS-06, SS-08 e SS-09; retry não duplica exemplar, nova intenção explícita permite segunda cópia, sem presumir entrega ou progresso.

## Integrações paralelas e entrega

- [ ] [SS-10 — extração Firecrawl](https://github.com/Rychillie/save-slot/issues/10): depende de SS-09; experimento desativável, fonte controlada, custo/frescor e fallback determinístico. Não bloqueia a demo.
- [ ] [SS-12 — companion Expo](https://github.com/Rychillie/save-slot/issues/12): mocks após SS-02; integração de sessão após SS-04. Leitura, não requisito para a demo ou publicação em loja.
- [ ] [SS-13 — demo e submissão](https://github.com/Rychillie/save-slot/issues/13): depende de SS-05, SS-06, SS-09 e SS-11; percurso web sem conta pessoal e gravação que mostre MCP real; preparação local antes de qualquer publicação autorizada.

## Critérios globais e coordenação

- [ ] Jogos, edições e exemplares são distintos; nomes parecidos não autorizam vincular ofertas a outra edição; seleção ambígua não grava.
- [ ] O principal vem da credencial validada; duas contas sintéticas não acessam os dados uma da outra. A autorização MCP tem seu próprio escopo e não reutiliza cookie web como token.
- [ ] Observações preservam origem, horário, moeda e disponibilidade. Replays não duplicam observação ou alerta; política adicional de baseline/rearme e eventos tardios é decidida e documentada antes de tratá-la como garantida.
- [ ] A compra exige pedido explícito, é idempotente e não implica entrega nem jogatina; duas solicitações independentes podem registrar dois exemplares.
- [ ] Testes de sucesso, ambiguidade, repetição, acesso cruzado e falha têm comandos e evidências; demo usa dados fictícios, sem segredos, dados pessoais ou dependência de login pessoal.
- [ ] As decisões registram o que foi escolhido, o que depende de teste e o que já está implementado. Método de login, provedor OAuth MCP e arquitetura exata do deploy permanecem pendentes de validação.
- [ ] Elegibilidade, prazo, demo, vídeo e regras de entrega são reconferidos no [regulamento oficial](https://hackbrasil.com/regulamento) antes da submissão.

A ordem admite paralelismo somente depois dos contratos necessários: `core` e infraestrutura após SS-01; web e Expo com mocks após SS-02. Nenhum item deve contornar autorização ou alegar funcionalidade implementada antes de evidência.

## Fora do escopo e handoff

Notícias, logística, push, alertas de preço por e-mail, compras automáticas, publicação do Expo, código privado anterior e integração presumida com o Pally ficam fora da primeira fatia. Não mudar visibilidade, fazer push, deploy, publicação ou merge sem autorização aplicável; merges são exclusivos de Rychillie. Para cada tarefa, entregar mudança pequena revisável, testes executados, resultados e limitações, usando dados fictícios.
