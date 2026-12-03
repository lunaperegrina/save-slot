# 001 — Produto e recorte

**Estado da direção:** definida nos documentos de produto. **Implementação:** não demonstrada neste checkout.

## Contexto

SaveSlot é o nome de trabalho de um catálogo de games para colecionadores. O assistente que a pessoa já utiliza consulta e atualiza o catálogo por MCP; construir outro chatbot não é pré-requisito. O aplicativo, e não o cliente MCP, é responsável pelo monitoramento de preços.

## Direção definida

A primeira entrega procura uma edição comercial exata, salva um desejo com preço-alvo e moeda, acompanha ofertas verificáveis, mostra alerta ao cruzar o alvo e registra exemplar somente após pedido explícito. Jogo, edição e exemplar são entidades distintas; uma coletânea pode conter vários jogos e uma edição pode ter várias ofertas. Compra, recebimento físico e progresso são fatos diferentes. Não haverá compra nem ação financeira automática.

O alvo ambíguo deve ser apresentado com opções antes de qualquer escrita. Uma oferta digital não satisfaz o desejo físico apenas por título parecido. Uma indicação de compatibilidade com mais de um console não duplica por si só a edição verificada. Observações preservam fonte e horário; reprocessamento de observação ou comando não pode duplicar registros ou alertas.

Primeiras capacidades MCP do produto: buscar jogo/edição, consultar coleção, salvar desejo e registrar compra. A prova inicial de infraestrutura é mais estreita: `list_collection` autenticado; expansão de escrita e demais rotas depende do progresso das entregas, sem inferir que já existam. O primeiro alerta de preço é exibido no próprio app.

Jogatinas, notícias, remessas e consolidação por redirecionador ficam depois da primeira fatia; a lista dos 100 jogos não é requisito do MVP. A demo não depende de login pessoal e usa somente dados sintéticos reproduzíveis.

## Proposto ou pendente

Detalhes do schema, fontes reais, evidências de identidade da edição e evolução das funcionalidades requerem validação. O texto de catálogo, fluxo e critérios existentes está em [produto](../PRODUCT.md), [MVP](../MVP.md) e [modelo de dados](../DATA_MODEL.md).

## Implementado e evidência

Os documentos são o registro atual; não comprovam app, ferramentas MCP, banco ou monitor funcionando. Verificar a implementação e testes antes de atualizar este campo.
