# Plano 0 — SaveSlot no Hack Brasil 2026

> **Estado: proposta para discussão, em 22/11/2026.** Este documento preserva o plano produzido na conversa; recomendações, opções e hipóteses não são decisões aprovadas nem capacidades implementadas. A stack preferida será informada pelo responsável. Não há autorização implícita aqui para implementar, publicar ou implantar.

## Índice e origem

- [Visão e recorte](#visão-e-recorte)
- [Modelo conceitual e identidade](#modelo-conceitual-e-identidade)
- [Operações, isolamento e views](#operações-isolamento-e-views)
- [Tecnologias e opções de infraestrutura](#tecnologias-e-opções-de-infraestrutura)
- [Contrato MCP](#contrato-mcp)
- [Monitor e demonstração](#monitor-e-demonstração)
- [PRs, testes e entrega](#prs-testes-e-entrega)
- [Perguntas em aberto](#perguntas-em-aberto)
- [Apêndice de domínio](PLAN_0_DOMINIO.md) e [Mapa das views históricas](PLAN_0_SQL_HISTORICO.md).

Base: [README](../README.md), [instruções para agentes](../AGENTS.md), [visão](PRODUCT.md), [MVP](MVP.md), [modelo de dados](DATA_MODEL.md), [decisões e perguntas](DECISIONS.md) e três anexos transcritos na conversa privada sobre reorganização das tabelas de jogos. O modelo amplo era uma proposta de 38 tabelas em nove grupos; a redução posterior para o Pally tinha seis tabelas centrais e duas associativas. O SQL de nove views era referência do modelo amplo, não migration. A conversa e os links de arquivos privados permanecem fora deste repositório; o apêndice recupera apenas conteúdo reutilizável. O conteúdo completo dos três anexos foi recuperado e preservado em cópia local fora deste checkout.

O checkout examinado era uma fundação documental: não havia app, servidor MCP, schema, migrations, banco, monitor ou alertas implementados. Firecrawl e Devin apareciam como candidato e experiência pretendida, sem configuração presumida. Não se conhece o schema efetivamente em uso no Pally. Não se deve copiar código privado anterior como implementação de submissão.

## Visão e recorte

Pessoas que colecionam games precisam distinguir a obra, a edição comercial e o exemplar. O SaveSlot mantém catálogo e coleção próprios; o assistente que a pessoa já usa consulta e altera o produto via MCP. Não se constrói outro chatbot como pré-requisito. O monitor pertence ao app e continua mesmo com a conversa fechada.

Fatia inicial: identificar edição exata, salvar desejo com preço-alvo e moeda, observar duas fontes fictícias controladas, alertar quando o preço cruza o alvo e registrar um exemplar apenas a pedido explícito. A UI mínima cobre coleção, wishlist, histórico de preços e alertas. Compra não implica entrega física, experiência de jogo ou conclusão.

| Referência | Ideias para o recorte proposto | Adiar |
| --- | --- | --- |
| Modelo amplo | Jogo, edição e exemplar distintos; coletâneas; várias ofertas; observações históricas com origem e horário; operações explícitas, auditáveis e idempotentes. | Versões jogáveis detalhadas, composição prevista e real, acessos, compras detalhadas, pagamentos, rateios, remessas, jogatinas, sessões, marcos, tempo externo e listas genéricas. |
| Modelo enxuto Pally | Núcleo pequeno, FKs reais e ausência de microtabelas de lookup sem necessidade. | Obrigar o SaveSlot a ter exatamente seis tabelas centrais e duas associativas; ofertas, observações e alertas podem ser separados. |
| Nove views históricas | Adaptar conteúdo da edição, coleção por exemplar e última observação da oferta; criar projeção focada em wishlist e alertas. | Entregas, jogatinas, tempos externos, listas genéricas e vitrine até haver funcionalidade e autorização. O SQL anexo não é migration nem foi validado em PostgreSQL. |

Uma edição de coletânea pode conter vários jogos; um box é um exemplar comercial e seu preço não se multiplica por jogo. Conteúdos registrados não provam que a composição esteja completa. Notícias ao estilo Particle, lista dos 100 jogos, logística internacional e importação do Pally não bloqueiam a primeira fatia. Não há compra ou ação financeira automática, login pessoal obrigatório para a demo pública, nem dados pessoais reais na demo ou no repositório.

## Modelo conceitual e identidade

Proposta mínima, sem impor uma contagem de tabelas:

| Conceito | Significado e relações |
| --- | --- |
| Jogo | Obra canônica, com ID persistente. |
| Edição | Produto comercial identificável por variante, plataforma, região e mídia conhecidas; guardar identificadores externos e evidências verificadas. |
| Edição–jogo | Associação muitos-para-muitos para coletâneas e para jogos vendidos em mais de uma edição. |
| Desejo | Pertence ao usuário/sessão e aponta para edição exata; possui alvo decimal, moeda e situação. |
| Oferta | Listagem de fonte e URL, vinculada à edição mediante evidência suficiente; uma edição pode ter várias ofertas. |
| Observação | Registro imutável de leitura de oferta, valor, moeda, disponibilidade, origem, horário e identidade da leitura. |
| Alerta | Fato privado vinculado a desejo, oferta e observação causadora do cruzamento. |
| Exemplar | Unidade ou licença pertencente ao dono e associada à edição, criada somente por comando explícito. |
| Recibo de operação e estado do monitor | Infraestrutura de idempotência, auditoria mínima, continuidade e concorrência. |

Uma fonte pode começar como campos controlados da oferta, sem tabela de loja separada. A implementação futura define FKs, restrições e índices. Valores monetários devem usar representação decimal adequada e moeda explícita; nenhuma conversão implícita.

O ID persistente da edição é o alvo de escritas. Título semelhante não prova identidade. Mostrar candidatos com plataforma, mídia, região e demais atributos conhecidos. Cartucho, disco, game-key card e código/licença são diferentes; digital não satisfaz desejo físico. Campos desconhecidos permanecem desconhecidos e não provam igualdade. Não remover Complete, Collector's ou Remastered por regra textual. Compatibilidade da mesma edição com mais de um console não cria duplicata automaticamente. Uma oferta sem evidência suficiente fica candidata e não alerta; mudanças de variante na página exigem revalidação. Ambiguidade exige apresentar opções e escolher um ID antes de gravar.

## Operações, isolamento e views

O principal deve vir da autenticação no servidor, nunca de um `owner_id` arbitrário aceito do cliente. Toda leitura e escrita privada é escopada; FKs, views e coluna de dono isoladamente não implementam autorização. Avaliar sessões sintéticas temporárias e isoladas para a demo, com expiração e limites; uma vitrine inicial somente leitura é alternativa. Testar o mecanismo no assistente efetivamente usado. Não expor segredos, dados reais, rastreios, pedidos, contas ou exportações pessoais.

Cada escrita recebe chave de idempotência associada a principal, tipo de operação e hash canônico dos argumentos. Repetição idêntica devolve o recibo original; a mesma chave com argumentos diferentes falha; uma segunda cópia pedida explicitamente usa outra chave. Recibo, mutação e auditoria devem ser atômicos; unicidade e controle de concorrência protegem chamadas simultâneas. Dados desconhecidos, inclusive data e valor, não são inventados.

Views propostas, adaptadas ao futuro schema e protegidas no acesso subjacente:

1. Conteúdo edição–jogo, sem multiplicar produtos por componentes.
2. Coleção com uma linha por exemplar e escopo do dono.
3. Última observação por oferta, com desempate estável, fonte, horário, moeda, disponibilidade e indicação de ausência ou defasagem.
4. Wishlist e alertas por edição, alvo e ofertas elegíveis.

Contagem de exemplares difere de jogos distintos; agregações devem evitar produto cartesiano e nomear conteúdo cadastrado sem prometer completude. A futura vitrine pública dependeria de allowlist e autorização reais; uma view não é sistema de segurança.

## Tecnologias e opções de infraestrutura

### Exigências oficiais, separadas de escolhas

O [regulamento oficial](https://hackbrasil.com/regulamento), atualizado em 18/11/2026 e consultado para este plano, permite escolha livre de tecnologias. Não exige produtos de patrocinadores, parceiros ou terceiros; IA é permitida e recomendada, não obrigatória. Bibliotecas, APIs e código aberto podem ser usados respeitando licenças; restrições não podem impedir jurados de ler, executar e testar. Patrocínio ou benefício anunciado não transforma ferramenta em obrigação. Conferir o regulamento novamente na submissão.

### Alternativas em avaliação — nenhuma escolhida

A recomendação anterior sugeria TypeScript, aplicação web e serviço de domínio, PostgreSQL gerenciado, MCP remoto e worker independente, com Vercel e Supabase como combinação a investigar. Isso é uma hipótese comparativa, **não uma escolha**; a stack preferida ainda será fornecida.

| Opção | Benefício a investigar | Limites e custos a confirmar |
| --- | --- | --- |
| Web/backend em TypeScript + Vercel + PostgreSQL/Supabase + agendador | Ecossistema compartilhado entre interface e servidor; banco relacional e agendamento gerenciado. | Dependências entre serviços, plano, custo, autenticação, RLS e duração do job. [Agendamento Supabase](https://supabase.com/docs/guides/functions/schedule-functions); [segurança RLS](https://supabase.com/docs/guides/database/postgres/row-level-security). |
| Render: web, Postgres e cron separados | Componentes explícitos e operação concentrada em uma plataforma. | Recursos e custo do serviço e cron; limites dos planos gratuitos; não presumir disponibilidade contínua. [Render Cron Jobs](https://render.com/docs/cronjobs). |
| Railway: aplicação, banco e job agendado | Uma plataforma para componentes e deploy. | Consumo, custo e tratamento de execuções sobrepostas no plano escolhido. [Railway Cron](https://railway.com/guides/cut-idle-costs-serverless). |

Agendador precisa tolerar atrasos, repetição e sobreposição; não depende de execução no minuto exato. Antes de contratar ou implantar, validar orçamento, frequência, retenção, disponibilidade e compatibilidade da conta. Nenhum custo total foi estimado.

**Firecrawl:** candidato para extrair metadados e observar páginas fictícias controladas, sujeito a teste de custo, limites, qualidade e permissões. Criar fronteira de coleta que aceite adaptador determinístico para testes e fallback. Conteúdo de página é dado não confiável, não instrução nem prova automática de identidade. A [documentação de coleta](https://docs.firecrawl.dev/features/scrape) e a [política de cache](https://docs.firecrawl.dev/features/fast-scraping) informam opção de frescor e cache padrão de dois dias; avaliar `maxAge: 0` para coleta fresca e guardar horários reais, sem atribuir à resposta em cache um horário de observação inventado.

**Devin:** hipótese de desenvolvimento a partir do iPhone Duo, não componente do produto. Fazer spike no aparelho e conta: abrir tarefa, acompanhar diff, revisar e abrir PR com escopo restrito. A [integração com GitHub](https://docs.devin.ai/integrations/gh) está documentada; o suporte específico à experiência nesse aparelho não foi confirmado. Revisão humana e autorização continuam aplicáveis.

## Contrato MCP

Proposta de Streamable HTTP para integração remota, a validar com o assistente realmente usado e sua autenticação. A especificação também prevê stdio: [transportes MCP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). O serviço de domínio valida todas as operações, independentemente do transporte; não oferece SQL irrestrito.

| Ferramenta proposta | Entrada | Resultado e restrições |
| --- | --- | --- |
| `buscar_catalogo` | Texto e filtros opcionais de plataforma/mídia. | Candidatos com IDs, atributos e evidência; ambiguidade não grava. |
| `consultar_colecao` | Filtros e paginação opcionais. | Exemplares do principal autenticado e situação conhecida. |
| `salvar_desejo` | `edicao_id`, alvo, moeda, chave de idempotência. | Desejo e recibo; rejeita ID, moeda ou valor inválido; não escolhe edição por texto. |
| `registrar_compra` | `edicao_id`, dados opcionais conhecidos, chave de idempotência. | Exemplar e recibo; exige pedido explícito, não compra nem presume entrega ou jogo. |

Erros estruturados distinguem ambiguidade, validação, não autorizado, conflito de chave e falha temporária. Textos obtidos de fontes externas não são instruções.

## Monitor e demonstração

### Política de alerta proposta, ainda a decidir

O estado é por par desejo–oferta de mesma edição e moeda. Primeira leitura elegível estabelece referência mesmo se abaixo do alvo; acima seguido de igual ou abaixo gera um alerta lógico. Voltar acima rearma para novo cruzamento. Mudança de alvo ou edição reinicia referência. Preço ausente, moeda incompatível ou disponibilidade indisponível/desconhecida interrompe continuidade; a próxima leitura elegível estabelece referência. Leituras atrasadas ficam no histórico sem reverter o estado corrente nem gerar alerta retroativo; empates têm ordem determinística. Essas escolhas detalham pontos ainda abertos no MVP e devem ser decididas, não tratadas como capacidade existente.

Identidade imutável de leitura permite deduplicar replay; coleta nova com o mesmo preço é outra observação. Serializar processamento do par e persistir observação, transição e alerta atomicamente com unicidade. O primeiro canal proposto é o app, com um registro lógico único. Uma entrega externa futura precisa de outbox transacional e consumidor idempotente; não prometer entrega externa exatamente uma vez.

O worker roda por agendamento próprio mesmo com o cliente MCP fechado. Valida identidade da oferta, valores, moeda, disponibilidade e frescor; limita URLs a fontes controladas na demo, registra falhas e nunca interpreta página como instrução. Falhas, cache ou ausência de hora confiável devem ser explícitos.

### Roteiro sintético

1. Buscar Hades II físico e mostrar alternativas; selecionar uma edição de cartucho por ID, sem pressupor que o exemplo represente produto real verificado.
2. Salvar desejo de R$ 250,00. Loja A controlada fornece R$ 279,00 e depois R$ 249,90; Loja B representa digital ou outra edição e não satisfaz o desejo.
3. Fechar/desconectar o cliente MCP. O monitor independente processa leituras e o app mostra um alerta com loja, preço, moeda, link controlado e horário.
4. Reprocessar a mesma leitura: não criar alerta adicional. Pedir explicitamente o registro da compra; mostrar um exemplar sem declarar entrega ou jogatina.

As duas páginas e eventos são fictícios, identificados e reproduzíveis; seu avanço é restrito ao ambiente de demo. Uma sessão pública temporária e isolada ou percurso somente leitura mais vídeo pode evitar login pessoal, conforme a autorização escolhida. Firecrawl indisponível pode acionar adaptador determinístico, com limitação visível. A demo não depende de lojas ao vivo ou dados pessoais.

## PRs, testes e entrega

### Sequência proposta

| PR | Escopo | Aceite |
| --- | --- | --- |
| 1 — fatia vertical sintética | Núcleo, quatro ferramentas, fontes controladas, monitor independente e UI mínima. | Roteiro ponta a ponta com cliente MCP escolhido. A segurança necessária à demo já existe aqui. |
| 2 — identidade e isolamento | Aprofundar sessão, autorização, recibos e proteção. | Sessões não acessam dados entre si; retries e conflitos são tratados. |
| 3 — robustez do monitor | Concorrência, reprocessamento, leituras tardias, falhas e frescor. | Um alerta lógico por cruzamento e recuperação demonstrada. |
| 4 — demo e entrega | Histórico legível, instruções, observabilidade e documentação de decisões. | Pessoa externa consegue abrir e entender a demo sintética; links e vídeo conferidos. |

A primeira PR vertical segue o MVP atual. A PR 2 não autoriza expor uma PR 1 insegura. Em caso de prazo curto, cortar refinamento visual antes de identidade, isolamento ou repetição.

### Matriz mínima

- **Identidade:** mesmo título físico/digital; cartucho vs game-key card e região incerta; variante ambígua não grava; compatibilidade de dois consoles não duplica; um box/três jogos é um exemplar.
- **Comandos:** compra apenas com pedido explícito; retry retorna um exemplar; segunda cópia com nova chave cria outra; mesma chave com conteúdo diferente falha; falhas não deixam recibos e mutações inconsistentes.
- **Monitor:** acima → igual/abaixo; primeira leitura abaixo; repetição, dois workers e coleta nova com mesmo preço; subida e nova queda; troca de alvo; moedas diferentes, falta de preço ou estoque desconhecido; atraso e desempate; queda e recuperação da coleta.
- **Isolamento e conteúdo:** sessão A não lê ou escreve dados de B; conteúdo malicioso em fonte é inerte; apenas URLs controladas; nenhuma credencial ou dado real em logs públicos, navegador, repo ou vídeo.
- **Ponta a ponta:** monitor funciona com cliente desconectado; origem e horário conferíveis; demo sem conta pessoal; alertas e coleção coerentes após reinício.

### Hack Brasil e calendário proposto

Segundo o [regulamento oficial](https://hackbrasil.com/regulamento), o prazo é **30/11/2026 às 23h59, horário de Brasília**. A submissão inclui nome, frase, descrição, uma trilha, links dos repositórios GitHub, demo funcional, vídeo de até três minutos sem login e aceite. A demo deve permanecer disponível para avaliação.

1. Antes de desenvolver, verificar criação e histórico do repositório remoto: deve ser público, criado após 04/11 às 21h, sem fork ou histórico anterior importado e com commits posteriores. Código privado anterior não pode ser copiado, inclusive do próprio time; código aberto público anterior pode ser usado conforme licença e indicação de origem. O checkout examinado tinha documentos não rastreados e nenhum commit listado localmente, o que não comprova a data de criação remota.
2. Até 24/11, validar cliente MCP, autenticação, infraestrutura, custos e spike Devin/iPhone Duo. Escolher trilha segundo problema e público; logística e automação é hipótese, não garantia de enquadramento.
3. Até 27/11, concluir fatia vertical e testes essenciais; registrar decisões novas em `DOCS/` distinguindo proposta de implementado.
4. Até 29/11, testar sessão limpa, revisar dados e segredos, preparar vídeo, descrição e contingência.
5. Em 30/11, reconferir regulamento, links e último commit enviado antes do prazo. Push, publicação e deploy exigem autorização aplicável; merge é exclusivo de Rychillie.
6. Finalistas: anúncio em 02/12, confirmação até 04/12 às 23h59 e final presencial em 12/12. Entre o prazo e o início da final, repositórios submetidos ficam congelados para finalistas; pode-se manter a demo sem alterar código. Repositórios permanecem públicos ao menos até 15/12. Execução, implementação, impacto e comunicação têm pesos iguais. Datas e regras devem ser reconferidas na fonte.

## Perguntas em aberto

- Qual stack e hospedagem o responsável prefere? Qual orçamento, frequência, retenção e disponibilidade mínima?
- Qual assistente, cliente MCP, transporte e fluxo de autenticação serão usados na demo e no produto?
- Como emitir e expirar sessões sintéticas públicas sem permitir leitura cruzada, abuso ou acesso privilegiado?
- O canal inicial será apenas o app? Aprovar a política proposta de baseline, rearme, lacunas, atualização de alvo e eventos atrasados?
- Firecrawl será usado na demo ou somente experimentado? Qual política de frescor, custo e fallback?
- Que evidências e critérios bastam para identificar uma edição e manter vínculo de oferta? Como sinalizar divergências?
- Qual trilha representa melhor o problema e o público? O repositório remoto e seu histórico são elegíveis?
- Qual é o schema efetivamente usado no Pally, se uma comparação futura for desejada? Não presumir importação ou integração.

## Limites desta documentação

Este plano não executa SQL nem descreve implementação existente. O SQL antigo não foi validado em PostgreSQL e fica fora do repositório a ser entregue. Dados e links privados, referências sandbox e perfil pessoal identificável não foram copiados para a documentação pública. Os três anexos completos ficam no chat privado e na cópia local de referências fora deste checkout.
