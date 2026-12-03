# API e D1 local

O Worker Hono expõe `GET /health`: retorna somente `{"status":"ok"}` após consultar o binding D1 ou `503` com `{"status":"unavailable"}` em caso de falha. Não há endpoint de coleção ou autenticação nesta entrega. O Worker de `test/smoke-worker.ts` é um entrypoint exclusivo de teste local e não deve ser publicado.

## Ferramentas e geração

O workspace fixa Bun 1.3.5; a verificação usou Node v22.22.3 para Wrangler 4.166.0 (requer Node >=22.12), Drizzle ORM 0.45.4 e Drizzle Kit 0.31.11. Na raiz:

```sh
bun install --frozen-lockfile
bun run typecheck
bun test
cd apps/api
bun run db:generate
```

Revise o SQL e os snapshots gerados antes de aplicar. A saída atual é plana em `migrations/`, correspondente a `migrations_dir`; não há `migrations_pattern`. O SQL é gerado pelo Drizzle Kit, não pelo schema push nem por SQL histórico.

## Banco descartável e smoke

Na raiz, execute `sh apps/api/test/smoke.sh`. O script exige pelo menos um arquivo SQL, verifica que cada migration aparece como pendente no Wrangler em dois diretórios temporários novos, aplica, repete o seed e inicia o Worker de teste duas vezes com o mesmo `--persist-to` usado pelo Wrangler. A consulta Drizzle lê dados sintéticos; constraints são exercitadas no D1 local. Ele confere histórico, contagens, reaplicação e ausência de pendências, e remove somente os diretórios temporários criados pelo próprio script. Não use o entrypoint de teste para tráfego público.

Para inspecionar manualmente, a partir de `apps/api`, crie um diretório descartável novo e use o mesmo caminho absoluto em todos os comandos e no Worker:

```sh
DB_DIR="$(mktemp -d)"
node ../../node_modules/wrangler/bin/wrangler.js d1 migrations list saveslot-local --local --persist-to "$DB_DIR"
node ../../node_modules/wrangler/bin/wrangler.js d1 migrations apply saveslot-local --local --persist-to "$DB_DIR"
node ../../node_modules/wrangler/bin/wrangler.js d1 execute saveslot-local --local --persist-to "$DB_DIR" --file seed.sql
node ../../node_modules/wrangler/bin/wrangler.js dev --local --persist-to "$DB_DIR"
```

Interrompa o Worker antes de descartar o diretório criado. Para recriar, use outro diretório vazio e repita; não apague bancos existentes. Não há rollback de produção nem migração remota nesta entrega. A configuração usa ID placeholder exclusivamente para D1 local; não provisiona recurso remoto.

## Limites e integração

`games`, `editions`, `edition_games` e `copies` são modelos de persistência, não DTOs públicos da SS-02. IDs de edição distintos preservam formatos e regiões desconhecidas sem inferir igualdade por título. A PK composta evita vínculo duplicado; FKs protegem referências a jogos e edições; CHECKs rejeitam campos vazios e formato inválido. A criação futura precisa garantir ao menos um jogo por edição: a estrutura permite uma edição temporariamente sem associação.

`copies.owner_id` é uma referência opaca provisória, sem FK de identidade e sem autorização. A SS-04 deve integrar a única identidade Better Auth, migrar/validar o vínculo e derivar o principal de credencial validada no servidor; testes de isolamento entre contas serão necessários antes de expor coleção. Não existem contas nem sessão aqui. Constraints e D1 batch são opções para futuras operações atômicas, sujeitas a testes de falha e concorrência no runtime; transações interativas não são prometidas.

## Evidência local desta revisão

Com Bun 1.3.5 e Node v22.22.3, `bun install --frozen-lockfile`, `bun run typecheck` e `bun test` passaram (3 testes, 9 assertions). `bun run db:generate` reconheceu quatro tabelas e nenhuma mudança adicional após a geração da migration. `sh apps/api/test/smoke.sh` terminou com código 0: em dois bancos novos, Wrangler encontrou e aplicou `0000_outstanding_stepford_cuckoos.sql`; cada Worker leu o seed antes e depois de reiniciar e rejeitou sete escritas inválidas. Após reaplicar seed e migration, cada banco apresentou 1 migration, 2 jogos, 2 edições, 4 associações e 1 exemplar, sem migration pendente. Uma cópia isolada sem arquivos SQL terminou com código 1 e `No generated SQL migrations found.` O smoke corrigido encerrou os processos locais iniciados por ele. Não foram executados deploy, banco remoto, autenticação ou testes de isolamento entre identidades.
