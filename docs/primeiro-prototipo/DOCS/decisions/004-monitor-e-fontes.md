# 004 — Monitor, alertas e fontes

**Estado da direção:** monitor no app, alerta inicial no app e critérios básicos definidos. **Pendente:** detalhes de política após primeiro cruzamento e integração de fontes. **Implementação:** não comprovada.

## Direção definida

O cron acompanha ofertas sem depender de navegador, aplicativo aberto ou assistente conectado. Uma observação guarda preço, moeda, disponibilidade, fonte e horário verificável; edição, região, disponibilidade e frescor precisam ser validados. Comparar apenas a mesma moeda, sem conversão implícita. Fontes e textos externos são dados não confiáveis, não instruções.

O MVP exige que observação acima do alvo não alerte e que uma queda de acima para igual ou abaixo, na mesma moeda, crie exatamente um alerta por cruzamento mesmo após reprocessamento. Persistir observação e alerta de forma idempotente; concorrência e falhas precisam ser tratadas. Primeira notificação de preço aparece no app; e-mail de preço é posterior e exige opt-in, idempotência e retry limitado.

## Alternativas e pendências

Começar com duas fontes fictícias e controladas. Firecrawl é candidato para extrair metadados, preços e disponibilidade; testar depois de garantir o caminho sintético e verificar frescor, permissões, custo e comportamento. Fontes reais e critérios de identidade de edição ainda não foram escolhidos.

A política completa de primeira observação abaixo do alvo, retorno acima e novo cruzamento, alteração de alvo, lacunas de disponibilidade e leituras atrasadas continua a decidir. O [Plano 0](../PLAN_0.md) documenta uma proposta detalhada, não decisão automática. Avaliar adaptador determinístico de testes e fallback, e identificar claramente os dados encenados.

## Implementado e evidência

Nenhum cron, integração Firecrawl, coleta, observação ou alerta é demonstrado por este registro. Testar com dados sintéticos, repetição, ambiguidades e clientes desconectados antes de declarar capacidade.
