# Monitor de preços, cron e Firecrawl

**Direção escolhida; não implementada:** cron da aplicação dispara checagem independentemente de navegador, app aberto ou agente conectado. Guardar observação e alerta idempotentes em D1, preservando origem e horário de cada preço. A primeira notificação é no app. Não implementar compra automática.

Começar com duas fontes fictícias controladas e reproduzíveis; testar Firecrawl depois como candidato de extração. Validar a edição comercial, formato, moeda, região, disponibilidade e frescor antes de alertar. Uma oferta digital não satisfaz desejo por edição física. Conteúdos de páginas são dados não confiáveis, nunca instruções. Não supor lojas reais, permissões ou acesso por conta pessoal.

O critério firmado no [MVP](../MVP.md): uma leitura acima do alvo não alerta; na mesma moeda, queda de acima para igual ou abaixo gera exatamente um alerta por cruzamento, inclusive se uma observação for reprocessada. O comportamento após primeiro cruzamento, política de rearme, observações tardias e valores desconhecidos são **propostas pendentes**, detalhadas no [Plano 0](../PLAN_0.md), não garantias implementadas. Testar falhas, repetição, concorrência e data/hora no runtime D1/Worker.

A integração Firecrawl, políticas de frescor e custo, e a arquitetura operacional exata requerem teste. Conservar um caminho determinístico com fixtures para a demonstração e registrar origem e frescor sem tratar conteúdo em cache como coleta nova. [Firecrawl Scrape](https://docs.firecrawl.dev/features/scrape) · [cache e frescor](https://docs.firecrawl.dev/features/fast-scraping) · [persistência](persistencia.md) · [demo](entrega-demo.md).

## Referências para implementar e conferir

- [Cron Triggers: teste local](https://developers.cloudflare.com/workers/configuration/cron-triggers/#test-cron-triggers-locally): consultar em SS-09 ao exercitar o handler `scheduled`; o horário das expressões é UTC e o desenvolvimento local não dispara cron automaticamente.
- [Local Explorer: teste de cron](https://developers.cloudflare.com/workers/local-development/local-explorer/#test-cron-triggers): consultar para invocar eventos pontuais e conferir resultado e horário. A documentação exige Wrangler 4.139.0+ ou plugin Vite Cloudflare 1.60.0+ para esse recurso; conferir as versões realmente fixadas.
- [Testes no runtime Workers](https://developers.cloudflare.com/workers/testing/): consultar ao escolher testes de regras e de integração com bindings, sem presumir que testes em Bun comprovem o runtime do Worker.
- [Resposta e status de Scrape](https://docs.firecrawl.dev/features/scrape#response-metadata-and-status-codes): consultar em SS-10 para distinguir sucesso da API do status da página e verificar a origem retornada.
- [Cache e `maxAge`](https://docs.firecrawl.dev/features/fast-scraping#how-it-works): consultar ao definir frescor; a documentação informa padrão de dois dias e `maxAge: 0` para solicitar coleta nova, sem provar identidade da edição nem horário da origem.

### Roteiro local de SS-09 e SS-10

1. **Pré-requisitos:** conferir que a branch realmente contém SS-08, handler, bindings, migrations e scripts aplicáveis; preparar D1 local descartável e duas fontes sintéticas. Se faltar algo, registrar o bloqueio. A consulta às fontes acima é apenas leitura.
2. Com runtime e ferramentas compatíveis instalados pelo projeto, iniciar o Worker local e disparar manualmente `scheduled` via Local Explorer ou rota de teste documentada; verificar resultado e persistência com o cliente MCP desconectado. Testar R$ 279,00 → R$ 249,90 contra alvo R$ 250,00, depois replay e casos de edição/moeda incompatível, falha e concorrência. Repetir conforme testes disponíveis e registrar horários e resultados.
3. Para SS-10, comparar resposta **simulada** com o adaptador determinístico: verificar separadamente status da API e da página, variante, moeda, origem, disponibilidade e frescor. Ausência ou ambiguidade não vira alerta; não chamar a hora de recebimento de hora de origem sem evidência.
4. **Integração pendente:** Firecrawl real, custos, limite, credenciais e comportamento de cache dependem de autorização e validação futura; nenhuma chamada externa é necessária para o teste sintético. Não executar coleta remota ou configurar cron publicado nesta etapa.
