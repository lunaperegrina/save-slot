# [SS-11] Registrar compra explícita e integrar coleção/wishlist no web
[Acompanhar a issue no GitHub](https://github.com/Rychillie/save-slot/issues/11)

## Objetivo e contexto

Permitir que uma pessoa registre explicitamente que comprou uma edição comercial já identificada, pela API HTTP ou por uma ferramenta MCP, e veja coleção, desejos, histórico e alertas na web. O SaveSlot registra um fato informado: não realiza a compra. Um exemplar é diferente da obra, da edição, do desejo e da entrega física.

## Pré-requisitos e sequência

- [SS-06 — web mínimo](https://github.com/Rychillie/save-slot/issues/6), [SS-08 — busca e wishlist](https://github.com/Rychillie/save-slot/issues/8) e [SS-09 — observações e alertas](https://github.com/Rychillie/save-slot/issues/9) entregues na base usada; valide também autenticação MCP e contratos resultantes de [SS-05](https://github.com/Rychillie/save-slot/issues/5).
- Leia `AGENTS.md`, `DOCS/MVP.md`, `DOCS/DATA_MODEL.md`, `DOCS/architecture/README.md` e `DOCS/decisions/README.md`. O `DOCS/PLAN_0.md` é histórico conceitual; em divergência, respeite a arquitetura atual e registre a decisão.
- Se dependências só existirem em branches ou docs locais não acessíveis, use a base indicada ou reporte o bloqueio. Não recrie a fundação nem finja que endpoints ou arquivos já existem.

## Trabalho solicitado

1. Inspecione contratos, modelo, autenticação e política de idempotência já disponíveis. Reutilize o serviço de domínio em `apps/api` e DTOs/validações apropriados em `packages/core`; os caminhos concretos dependem da árvore entregue pelas issues anteriores.
2. Acrescente uma operação de domínio compartilhada por HTTP e MCP, com `edicao_id` explícito e chave de idempotência por principal e operação. Exija intenção explícita de registrar a compra e autorização de escrita para a ferramenta MCP. O principal vem de sessão/credencial validada, nunca de `owner_id` do argumento.
3. Se o usuário fornecer apenas texto ambíguo, devolva candidatos com diferenças conhecidas e não grave até seleção por ID. Não aproxime uma edição por título. Informação não fornecida, como preço, data, entrega e condição, permanece desconhecida.
4. Execute validação, recibo de idempotência e gravação de um exemplar como unidade atômica viável no D1, usando as garantias reais do runtime (constraints e batch se adequados; não presumir transação interativa). Uma repetição de mesma chave e mesmos argumentos retorna o resultado original; mesma chave com argumentos diferentes falha; nova solicitação explícita usa nova chave e pode criar outra cópia. Trate concorrência e interrupções.
5. Na web existente, integre wishlist, ofertas/histórico com fonte e horário, alertas e coleção; apresente comprado como posse registrada, sem marcar jogado nem entregue. Preserve histórico e não apague o desejo implicitamente: siga a política existente, ou registre a proposta caso a resolução de desejo ainda esteja indefinida.

## Casos de verificação

- Cadastro com edição exata por HTTP e MCP, sob a mesma conta, resulta em um exemplar coerente nas leituras; chave repetida retorna o mesmo ID, inclusive em chamadas simultâneas/retry após resposta perdida.
- Dois pedidos explícitos e independentes, com chaves diferentes, permitem duas cópias; mesma chave com payload distinto gera conflito sem alteração parcial.
- Edição desconhecida, texto ambíguo, dados inválidos, usuário sem sessão/escopo ou tentativa de acessar dados da conta B por A não geram escrita nem vazam dados.
- Compra não define progresso nem estado de entrega; preço, fonte e timestamp de alertas permanecem verificáveis, e histórico não some após registrar a compra.
- Teste estados de carregamento, vazio, falha e sessão expirada na interface. Exercite navegação por teclado e rótulos acessíveis.

## Verificações e evidências

Execute os scripts de testes, tipos, lint e build definidos pelo monorepo, além dos testes de domínio/API/MCP/UI aplicáveis; não presuma nomes de scripts inexistentes. Rode migrations e testes em D1 local isolado, com dados sintéticos. Registre comandos exatos, resultado, ambientes, alterações de schema/contratos e o que ficou sem teste; não use dados de conta ou credenciais reais.

## Critérios de aceite

- [ ] HTTP e MCP usam a mesma regra autorizada e identificam a edição exata.
- [ ] Ambiguidade e ausência de permissão não produzem escrita.
- [ ] Repetição e concorrência não duplicam; nova intenção explícita permite segunda cópia.
- [ ] Web distingue exemplar, desejo, compra, entrega e jogo e preserva proveniência/histórico.
- [ ] Casos positivos, negativos, isolamento entre contas e falhas foram testados, com evidência reproduzível.
- [ ] Mudanças e eventuais decisões pendentes foram documentadas em PR pequena revisável.

## Fora do escopo e entrega

Sem checkout, pedido financeiro, entrega física, logística, conclusão de jogo, integração com lojas reais ou notificação por e-mail. Não faça push, deploy, publicação ou merge sem autorização aplicável; merge é exclusivo de Rychillie. Entregue o diff revisável, relatório de testes e pendências, sem segredos ou dados pessoais.
