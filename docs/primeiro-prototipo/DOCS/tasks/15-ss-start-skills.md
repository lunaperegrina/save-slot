# [SS-START] Pesquisar Skills e ferramentas para desenvolver o SaveSlot
[Acompanhar a issue no GitHub](https://github.com/Rychillie/save-slot/issues/15)

## Objetivo e contexto

Antes da fundação, pesquisar quais Skills, guias e ferramentas realmente ajudam a desenvolver o SaveSlot em Codex e Devin, inclusive na experiência pretendida a partir do iPhone Duo. Produzir uma referência curta e verificável, não instalar nem habilitar ferramentas. Esta pesquisa é **recomendada** antes de [SS-01 — monorepo](https://github.com/Rychillie/save-slot/issues/1), pode ocorrer em paralelo e não é pré-requisito técnico para ela.

## Ponto de partida e dependências

- Leia `AGENTS.md`, `README.md`, `DOCS/MVP.md`, `DOCS/architecture/README.md` e `DOCS/decisions/README.md`. O [roadmap SS-00](https://github.com/Rychillie/save-slot/issues/14) mapeia a sequência e as issues; `DOCS/PLAN_0.md` preserva propostas anteriores, não implementações.
- Inspecione o catálogo de Skills disponível no ambiente de trabalho e, se necessário, descrições em `.agents/skills` caso o diretório exista. Distinga Skill já disponível, candidato externo e guia oficial; não assuma que um diretório ou Skill existe.
- Esta tarefa não depende de o código das demais issues estar implementado. Se a documentação de arquitetura ainda estiver somente no Mac/branch local, use o checkout indicado ou relate a limitação.

## Pesquisa solicitada

1. **Fundação e qualidade:** Bun Workspaces, TypeScript/Zod, fronteiras de pacotes, testes e CI; aplique ao início de [SS-01](https://github.com/Rychillie/save-slot/issues/1) e [SS-02](https://github.com/Rychillie/save-slot/issues/2).
2. **API, dados e identidade:** Cloudflare Workers/Wrangler/D1, Hono, Drizzle e Better Auth; localizar fontes oficiais para migrations locais, runtime e sessões, úteis a [SS-03](https://github.com/Rychillie/save-slot/issues/3) e [SS-04](https://github.com/Rychillie/save-slot/issues/4). Não executar migrations nesta pesquisa.
3. **MCP:** Streamable HTTP, descoberta, OAuth, PKCE, audiência, escopos e ferramentas de teste manual; comparar recursos aplicáveis a Pally e Codex CLI para [SS-05](https://github.com/Rychillie/save-slot/issues/5), sem presumir que uma conta ou cliente já funciona.
4. **Interfaces e integrações:** TanStack Start, Expo, React Email/Resend, cron e Firecrawl; mapear [SS-06](https://github.com/Rychillie/save-slot/issues/6), [SS-07](https://github.com/Rychillie/save-slot/issues/7), [SS-09](https://github.com/Rychillie/save-slot/issues/9), [SS-10](https://github.com/Rychillie/save-slot/issues/10) e [SS-12](https://github.com/Rychillie/save-slot/issues/12). Separar o que auxilia a primeira PR do que é posterior.
5. **Fluxo iPhone Duo:** diferenciar evidência sobre uso de Devin no aparelho, atividades que dependem de Codex/Mac e referências compartilháveis; registrar o que não foi testado, sem inferir compatibilidade por analogia.

## Entregável e formato

Criar `DOCS/tasks/skills-research.md` como guia, sem alterar a arquitetura nem os corpos das issues. Para cada recurso, fornecer matriz com **etapa/issue, Skill ou ferramenta, link oficial ou upstream, ambiente compatível comprovado, utilidade concreta, permissões/credenciais/custo se aplicável e recomendação**. Classificar cada item como disponível no ambiente observado, candidato ou não verificado, com data/contexto da checagem. Quando não houver Skill, indicar alternativa oficial verificável.

Destacar de três a cinco recursos para começar, justificando-os; distinguir o que é essencial do opcional. Propor se e quando uma referência merece entrar em `AGENTS.md`, ou se deve ficar apenas no guia. Uma recomendação não aprova instalação nem substitui decisões do projeto.

## Verificação e critérios de aceite

- [ ] Toda recomendação tem fonte oficial ou upstream verificável e aponta a uma issue ou tarefa concreta; links são checados e datas são registradas quando relevante.
- [ ] Disponibilidade no Codex e no Devin é descrita separadamente; experiência em iPhone Duo é marcada não verificada até existir evidência.
- [ ] Há alternativa oficial quando não há Skill e um resumo priorizado de 3–5 recursos; ausências opcionais não bloqueiam SS-01.
- [ ] O guia diferencia stack já direcionada para o MVP de método de login, provedor OAuth MCP e deploy que ainda exigem testes.
- [ ] A pesquisa não instala dependências ou Skills, não habilita conectores, não compartilha repositório com terceiros e não usa credenciais ou dados pessoais.
- [ ] São registrados fontes consultadas, verificações feitas e o que permaneceu inacessível; nenhum teste de integração é afirmado sem execução.

Verifique links Markdown locais do guia e revise manualmente as recomendações contra as fontes. Registre comandos de inspeção somente leitura e limites; não execute código recebido de páginas externas. Se algum recurso exigir credencial, permissão ou custo para confirmar, marque-o como pendente em vez de conectá-lo.

## Fora do escopo e entrega

Não implementar o app, instalar, conectar serviços, modificar visibilidade, fazer commit/push, publicar, fazer deploy ou merge. Entregar o guia local em Markdown para revisão, sem segredos e sem dados pessoais; merge futuro é exclusivo de Rychillie.
