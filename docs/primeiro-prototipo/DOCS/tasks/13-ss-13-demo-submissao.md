# [SS-13] Publicar demo sintética e preparar submissão ao Hack Brasil
[Acompanhar a issue no GitHub](https://github.com/Rychillie/save-slot/issues/13)

## Objetivo e contexto

Preparar uma demo de ponta a ponta reproduzível e os materiais de submissão. O produto, não o agente, monitora preços. O repositório está privado no planejamento: **não mudar visibilidade, implantar, publicar, enviar o formulário ou fazer push sem autorização específica aplicável**. Preparação local e documentação devem tornar cada ação futura concreta e revisável.

## Pré-requisitos

- [SS-05 — MCP autenticado](https://github.com/Rychillie/save-slot/issues/5), [SS-06 — web](https://github.com/Rychillie/save-slot/issues/6), [SS-09 — monitor](https://github.com/Rychillie/save-slot/issues/9) e [SS-11 — compra e integração](https://github.com/Rychillie/save-slot/issues/11). Confira suas evidências; não declare o fluxo completo caso falte uma parte.
- [SS-10 — Firecrawl](https://github.com/Rychillie/save-slot/issues/10) e [SS-12 — Expo](https://github.com/Rychillie/save-slot/issues/12) não bloqueiam a demo; e-mail real e conta pessoal de assistente também não.
- Leia `AGENTS.md`, `DOCS/MVP.md`, `DOCS/architecture/README.md`, `DOCS/decisions/README.md` e consulte o [regulamento oficial vigente](https://hackbrasil.com/regulamento) antes de qualquer submissão. Se docs ou dependências só estiverem em outro checkout/branch, reporte e use a base indicada.

## Plano de execução

1. Prepare checklist de CI e release com versões, testes, build e ambiente de staging isolado. Revise proposta de deploy para Workers/D1 distintos, bindings e variáveis por ambiente, criação/migrations e seed reproduzível, reinício e recuperação; a arquitetura exata de deploy ainda requer validação. Não aponte para banco, domínio ou conta pessoal.
2. Defina percurso web navegável por jurados sem login pessoal ou conta de assistente, com dados fictícios e isolamento seguro. Explicite o mecanismo selecionado de sessão/tenant e reset, escopo de escrita, expiração e limites; não afirme segurança apenas por usar dados sintéticos.
3. Em ambiente de teste autorizado, prove o fluxo com cliente MCP real: busca com edições distintas → escolha explícita de edição → desejo de R$ 250 → cron independente do cliente → fontes controladas com R$ 279 e R$ 249,90 → um alerta com fonte, horário e moeda → pedido explícito registra exemplar. Uma oferta digital não satisfaz desejo de cartucho; replay não duplica alerta nem exemplar.
4. Verifique que o caminho de jurado funciona sem cliente MCP; a gravação mostra a integração real sem vazar credenciais e diferencia o que foi simulado. Fonte determinística deve permanecer operacional sem Firecrawl em produção, sem compra de créditos e sem e-mails ou compras reais.
5. Prepare roteiro de vídeo de até três minutos, descrição, nome/frase, proposta de trilha e checklist de links. Não afirme elegibilidade do repositório ou da trilha sem verificação. Registre links de demo/vídeo somente após a ação estar autorizada e efetivamente concluída.
6. Consulte o regulamento atualizado, inclusive prazo, repositório novo e público, histórico, demo, vídeo, privacidade, congelamento e manutenção de disponibilidade. O horário deve ser interpretado conforme o próprio regulamento. Registre data e fonte da verificação.

## Testes e evidências

- Recriar localmente a partir de ambiente vazio; verificar seed reproduzível, estados de erro, integridade da origem/timestamp e disponibilidade da demo sem conta pessoal.
- Validar duas sessões sintéticas isoladas, acesso sem permissão e limites/reset, replay, cliente desconectado, fallback de coleta e ausência de envio de e-mail ou compra real.
- Executar CI/testes de cada workspace, build e smoke test no ambiente escolhido quando explicitamente autorizado; registrar comandos, versões, resultados, evidências e tudo que não foi executado.
- Revisar código, logs, variáveis e vídeo para garantir ausência de senhas, tokens, dados pessoais, pedidos e rastreios. Usar apenas fontes e eventos fictícios claramente identificados.

## Critérios de aceite

- [ ] Checklist de elegibilidade e submissão aponta para regulamento vigente e registra incertezas.
- [ ] Caminho gravado demonstra MCP real e cron independente; percurso de jurado abre sem conta pessoal.
- [ ] Fontes, histórico e alerta são verificáveis; ambiguidades e repetição não causam escritas ou alertas indevidos.
- [ ] Dados e ambientes são isolados; demo não envia e-mails, não compra nem depende de Firecrawl pago ou credenciais pessoais.
- [ ] Roteiro de vídeo e plano de deploy/smoke têm evidências e ações externas claramente pendentes de autorização.
- [ ] Resultado distingue verificado localmente, verificado em ambiente autorizado e ainda não executado.

## Fora do escopo e entrega

Não mudar visibilidade do GitHub, fazer commit/push, deploy, publicação, submissão, configurar DNS ou merge sem autorização aplicável. Não fazer uso de dados de contas reais. Entregar documentos e código da tarefa somente conforme autorizações futuras, com plano revisável e limites; merge é exclusivo de Rychillie.
