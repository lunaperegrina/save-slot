# Banco do SaveSlot

Esta branch implementa a camada de dados da arquitetura documentada na
`main`. O protótipo anterior está arquivado em
`docs/primeiro-prototipo/`; a `main` ainda não tem app ativo. O mapeamento
Drizzle está em `src/server/db/schema.ts` e as duas migrações SQL ficam em
`migrations/`. O SQL é a fonte de verdade para criar D1. Alterações futuras
devem atualizar o mapeamento e entrar em nova migração.

## Tabelas

| Tabela | Papel |
| --- | --- |
| `catalog_items` | Obra do tipo `game` ou `movie`. |
| `editions` | Produto comercial, com formato, meio, suporte opcional e região opcional. |
| `edition_items` | Conteúdo da edição, inclusive boxes e coletâneas. |
| `copies` | Exemplares ou licenças pessoais, com chave de operação idempotente. |
| `personal_states` | Progresso, avaliação de 1 a 10 e anotações por pessoa e obra. |
| `wishlist_items` | Desejo por obra ou edição, alvo em centavos e moeda. |
| `marketplace_listings` | ID de anúncio de fonte fictícia, Mercado Livre ou Amazon. |
| `wishlist_listings` | Associação candidata, verificada ou rejeitada de anúncio e desejo. |
| `offer_snapshots` | Observação identificada por evento, URL, preço, disponibilidade e horários. |
| `offer_monitor_states` | Última observação processada por desejo e anúncio. |
| `price_alerts` | Alerta no app ligado à observação causadora. |

`catalog_items.kind` distingue jogo e filme. O título não é chave única:
obras homônimas e remakes podem existir. A busca normaliza texto para mostrar
candidatos, mas escritas escolhem IDs persistentes após desambiguação.
`identity.ts` calcula o hash do comando a partir desses IDs. Um jogo de
Switch 2 pode ter `platform = nintendo-switch-2`; um filme em 4K Blu-ray
usa `platform = null`, `format = physical` e `medium = 4k-blu-ray`.
A aplicação deve usar códigos canônicos e criar pelo menos um vínculo em
`edition_items` para cada edição. Uma coletânea é um produto e uma cópia,
independentemente do número de obras incluídas.

`personal_states` resume a experiência de uma pessoa com a obra; não é
histórico de sessões. Os estados `not_started`, `in_progress`, `completed`,
`paused` e `dropped` servem para jogos e filmes. O serviço atualiza
`updated_at` em cada mudança.

## Identidade e desejos

O `owner_id` deve vir da sessão autenticada no servidor, nunca do cliente.
A `main` ainda não contém autenticação ativa. Não exponha dados pessoais até
integrá-la e testar isolamento. `UNIQUE(owner_id, operation_key)` em
`copies` impede que retry crie uma segunda cópia, mas aceita uma nova
operação explícita para outra cópia. O serviço compara `request_hash` no
conflito e deve agrupar a escrita do catálogo e da cópia atomicamente.

Um desejo sem `edition_id` serve à descoberta. **Para monitorar e alertar,
é necessário selecionar uma edição exata e um preço-alvo positivo.** A FK
composta impede associar uma obra à edição errada. O preço usa unidades
menores da moeda: `25000 BRL` significa R$ 250,00. Comprar uma cópia não
conclui automaticamente desejo nem progresso.

## Monitor de preços

A demo prevista na `main` começa com duas fontes `fixture`, controladas e
reproduzíveis. Um resultado só alerta após conferir edição, meio, região,
disponibilidade, moeda e frescor. O Worker deve exigir
`wishlist_listings.match_status = verified`, igualdade entre
`wishlist_items.edition_id` e `marketplace_listings.edition_id`, e moeda
igual entre alvo e observação. O texto e a URL da fonte são dados, não
instruções. `observed_at` representa a hora de origem verificada;
`received_at` é a hora de chegada ao banco.

`UNIQUE(listing_id, event_key)` impede replay da mesma leitura sem confundir
nova coleta de preço igual. `UNIQUE(wishlist_item_id, observation_id)`
impede duplicar um alerta da mesma leitura. A lógica de cruzamento ainda
pertence ao Worker: acima do alvo seguido de igual/abaixo, na mesma moeda.
Ele precisa atualizar `offer_monitor_states` e inserir o alerta
atomicamente, com controle de concorrência e ordenação por
`(observed_at, id)`. Baseline inicial, rearme e lacunas ainda são decisões
de produto pendentes na documentação da `main`. As constraints, sozinhas,
não implementam essa transição.

Para fontes fictícias, `expires_at` pode ser nulo e o histórico permanece.
Para fontes reais, a validade e a remoção precisam seguir regras do provedor.
O índice de expiração permite limpar com
`DELETE FROM offer_snapshots WHERE expires_at <= unixepoch()`.
**Não habilite snapshots/alertas persistentes da Amazon com este esquema**:
o alerta tem FK para a leitura e impediria apagá-la após vencer. Antes da
integração, defina o acesso e a retenção autorizados e ajuste o vínculo do
alerta. A Amazon direciona integrações novas à Creators API e limita cache
de conteúdo de produto. Mercado Livre deve usar sua API oficial de preços.

## Migração e verificação

Quando o Worker de `apps/api` existir, configure seu binding `DB` com
`migrations_dir: "migrations"`. Use Wrangler como aplicador único; não use
`drizzle-kit push` no banco remoto. Em D1 local novo e isolado, execute de
dentro de `apps/api` com Wrangler instalado no projeto:

```sh
wrangler d1 migrations list <DATABASE_NAME> --local --persist-to <TEST_DIR>
wrangler d1 migrations apply <DATABASE_NAME> --local --persist-to <TEST_DIR>
wrangler d1 migrations apply <DATABASE_NAME> --local --persist-to <TEST_DIR>
```

Confirme que a segunda aplicação não altera nada e use o mesmo caminho de
persistência ao iniciar o Worker. A pasta SQL não contém snapshots do Drizzle
Kit; crie uma baseline compatível antes de gerar migrações futuras com Kit.

```sh
python3 -m unittest discover -s apps/api/test -v
```

Os testes aplicam as duas migrações em SQLite temporário e exercitam FKs,
CHECKs, jogo/filme, wishlist, replays e alertas. Isso não comprova
concorrência no D1. Ainda faltam Worker, autenticação, MCP/web, coleta,
agendamento e validação no D1 local.

Referências: [MVP](../../../docs/primeiro-prototipo/DOCS/MVP.md),
[monitor](../../../docs/primeiro-prototipo/DOCS/architecture/monitor-firecrawl.md),
[migrações D1](https://developers.cloudflare.com/d1/reference/migrations/),
[preços Mercado Livre](https://developers.mercadolivre.com.br/pt_br/api-de-precos),
[Creators API](https://affiliate-program.amazon.com/creatorsapi/docs/) e
[políticas Amazon](https://affiliate-program.amazon.com/help/operating/policies).
