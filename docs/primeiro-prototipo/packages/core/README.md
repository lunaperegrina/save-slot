# Core: contratos de leitura

`@save-slot/core` contém DTOs portáveis validados por Zod e tipos inferidos, sem tabelas ou dependências de servidor/UI. Exemplos para web e Expo:

```ts
import { collectionReadSchema, sessionSchema } from "@save-slot/core";
import { syntheticAccounts } from "@save-slot/core/fixtures";

const session = sessionSchema.parse(syntheticAccounts[0].session);
const collection = collectionReadSchema.parse(syntheticAccounts[0].collection);
```

Cada consumidor deve declarar `@save-slot/core` como dependência do workspace. Os dados em `fixtures` são inteiramente fictícios e fixos: duas pessoas e coleções separadas, sem segredos ou dados de coleção pessoal. O mesmo jogo possui edições física e digital distintas; uma coletânea contém dois jogos. A lista de plataformas expressa compatibilidade de uma edição, não cria edições adicionais.

IDs de usuário, jogo, edição e exemplar são strings não vazias com marcas TypeScript distintas. A validação de formato não comprova identidade. Uma edição referencia um ou mais jogos por `gameIds`; cada exemplar referencia uma edição por `editionId`. A leitura reúne entidades em listas separadas; seus schemas validam a forma, não a integridade das referências nem a completude de catálogo. `region: null` e `media: null` representam informação desconhecida, não correspondência entre edições. Ausência de informação nunca confirma identidade; a resolução de ambiguidades e a taxonomia de mídia e plataformas ficam para trabalho posterior.

`Session` contém apenas o usuário público e não é credencial nem prova de autenticação. Para SS-04, validar a sessão no servidor, derivar o principal da credencial validada e usar o DTO apenas como projeção pública; não aceitar um ID fornecido pelo cliente como autorização. Isolamento real entre contas exige testes de integração. Método de login, sessão no Worker/Expo e OAuth MCP continuam pendentes. Não há escrita, banco ou sessão real aqui.

`DomainError` é um código e uma mensagem independentes de transporte; adaptadores futuros definem o mapeamento HTTP/MCP. Os códigos não fixam detalhes de protocolo, respostas de autenticação ou políticas de divulgação de erros.
