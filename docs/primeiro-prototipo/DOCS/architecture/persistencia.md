# Persistência: D1 e Drizzle

**Direção escolhida; não implementada.** Cloudflare D1 (SQLite) com Drizzle ORM é acessado pelo binding do Worker. O [modelo conceitual](../DATA_MODEL.md) descreve entidades e relações, ainda não um schema implementado. Jogo, edição e exemplar são diferentes; edição pode conter vários jogos, desejo pode ter várias ofertas e oferta pode ter várias observações.

Manter schema e migrations versionados em `apps/api`; gerar com Drizzle Kit, revisar o SQL e aplicar com Wrangler. Testar criação do zero em D1 local e em ambiente isolado, com dados sintéticos. SQL histórico dependente de PostgreSQL ou outro schema não é migration. Não aplicar mudanças por `push` no banco remoto nem presumir suporte a transações interativas. Para operações atômicas simples, avaliar constraints e D1 batch; testar falha, repetição e concorrência no runtime efetivo antes de declarar garantias.

Observações preservam fonte e horário. Reprocessar a mesma observação ou comando não pode gerar duplicação; uma segunda compra explicitamente pedida deve ser possível. A estratégia concreta de chaves, recibos e auditoria é parte da implementação, não uma capacidade já existente. Preço é comparado na mesma moeda; não converter silenciosamente. Testar isolamento por usuário nas leituras e escritas, pois uma coluna de dono ou FK sozinha não garante autorização.

**Pendente:** schema físico, mecanismos de atomicidade adequados às operações, versão das dependências e evidência de testes no D1; não executar migrations ao planejar. [Drizzle no D1](https://orm.drizzle.team/docs/connect-cloudflare-d1) · [Migrations D1](https://developers.cloudflare.com/d1/reference/migrations/) · [API](api.md) · [identidade](identidade.md).

## Referências para SS-03

Consulta de documentação, sem exigir conta ou modificar banco:

- [Drizzle Kit: gerar SQL](https://orm.drizzle.team/docs/drizzle-kit-generate): ao conferir `schema`, saída e snapshots produzidos pela versão adotada; exemplos atuais podem usar RC e layout diferente do instalado.
- [Wrangler: migrations D1](https://developers.cloudflare.com/d1/reference/migrations/): ao configurar descoberta, listar e aplicar migrations. Por padrão, a busca cobre `.sql` no topo de `migrations_dir`; para saída em subdiretórios, confira suporte e `migrations_pattern` na versão escolhida.
- [Dados locais do Workers](https://developers.cloudflare.com/workers/local-development/local-data/): ao alinhar configuração, diretório de trabalho e persistência entre comandos Wrangler e o Worker/Vite; `--persist-to` personalizado precisa apontar para o mesmo local.
- [Drizzle: binding D1 no Worker](https://orm.drizzle.team/docs/sqlite/connect-cloudflare-d1): ao validar que o cliente recebe o binding D1 do ambiente Workers, sem confundir execução local com D1 remoto.
- [Requisitos do Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/): ao conferir a versão de Node suportada pela versão instalada. Bun gerencia o workspace, mas não demonstra por si só compatibilidade da CLI ou equivalência entre runtime Bun e Workers.

**Roteiro local, quando SS-01 e ferramentas estiverem disponíveis:**

1. Confira as versões reais de Node, Bun, Wrangler e Drizzle, os scripts, o arquivo de configuração e o binding; use apenas banco local descartável e fixtures sintéticas.
2. Gere a migration pelo script efetivamente configurado e revise SQL e snapshots. Compare o diretório de saída e a estrutura real com `migrations_dir` e, se necessário e suportado, `migrations_pattern`; não trate um resultado vazio como prova de que tudo foi aplicado.
3. Usando a mesma configuração, nome de banco, diretório de trabalho e caminho de persistência do Worker, liste as migrations locais com o Wrangler instalado (`wrangler d1 migrations list <DATABASE> --local`). A listagem mostra apenas migrations pendentes: em banco vazio, compare-a com todos os arquivos esperados antes de aplicar; num banco já usado, confronte também o histórico da tabela de migrations configurada. Se usar persistência personalizada, indique o mesmo caminho nos comandos locais e no servidor de desenvolvimento: `--persist-to` no Wrangler ou `persistState` no plugin Vite.
4. Aplique localmente, verifique schema e seed pela API em execução, reinicie o Worker e confirme que ele lê os mesmos dados. Liste e aplique novamente no mesmo banco: não deve haver migration pendente nem duplicação; confira o histórico na tabela configurada (`d1_migrations` por padrão). Em um diretório local novo e vazio, repita a sequência para provar criação do zero, sem apagar dados existentes.
5. Registre comandos reais, versões, saída e falhas. Conta, token e API D1 remota não são pré-requisitos dessa prova local; integração e atomicidade em produção permanecem por validar.

## Recorte implementado em SS-03

No worktree da SS-03, o schema D1 mínimo e sua migration Drizzle ficam em `apps/api`; o roteiro e as limitações estão em [apps/api/README.md](../../apps/api/README.md). A referência de dono é opaca e provisória, sem FK nem autorização: SS-04 deve vinculá-la à identidade única e provar isolamento antes de expor coleção. A associação de pelo menos um jogo por edição depende de uma futura operação de criação; a tabela isolada permite estado intermediário sem vínculo. Constraints e D1 batch são candidatos para atomicidade futura, não evidência de transações interativas ou concorrência segura.
