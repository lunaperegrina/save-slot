# Ordem de entrega, validação e demo

**Direção atual, ainda não implementada.** A ordem abaixo orienta tarefas; não pressupõe que recursos já existam. O Plano 0 registra um cronograma anterior e não substitui esta ordem.

1. **Fundação API + contratos:** Bun Workspaces, Hono Worker, D1/Drizzle, Better Auth, migrations e dois usuários sintéticos. Fixar DTOs mínimos de sessão/coleção no `core` e provar `list_collection` via OAuth com cliente real. Avaliar compatibilidade de versões no Worker antes do lockfile.
2. **Web mínimo:** cadastro/login, conexão do agente, status da conexão e coleção. Pode avançar com mocks após estabilidade do contrato. Validar e-mails de conta quando iniciar testes de cadastro real, se o método escolhido os exigir.
3. **Fatia principal:** busca e escolha de edição → wishlist via MCP → cron → queda sintética de R$ 279,00 para R$ 249,90 → um alerta para alvo R$ 250,00 → registro explícito de compra. Demo web sem login pessoal, com ambiente/dados fictícios isolados. A expansão das rotas não precede a prova de autenticação.
4. **Web mais completo e companion:** Expo pode ter shell, navegação e leitura com mocks em paralelo; integrar login e leitura depois do contrato de sessão. Push, edição e paridade com web não bloqueiam o hackathon. Notícias e logística ficam após o MVP.

A demonstração deve distinguir jogo/edição/exemplar, não gravar escolha ambígua, preservar fonte e horário e mostrar comprado sem marcar jogado ou entregue. A repetição da observação e do comando não duplica alerta nem exemplar; uma segunda cópia explicitamente pedida continua possível. A experiência dos jurados não depende de conta de assistente, dados pessoais, compra automática ou envio real de e-mail. Gravação pode mostrar um cliente MCP real quando validado.

**Pendente:** método de login, provedor OAuth do MCP, isolamento de escritas públicas, infraestrutura e topologia exata do deploy, custos e limites das integrações. Testar sem prometer disponibilidade. Antes de submeter, verificar o [regulamento oficial](https://hackbrasil.com/regulamento), elegibilidade do repositório, prazo, demo e vídeo. Push, publicação, deploy e merge exigem autorização aplicável; merges são exclusivos de Rychillie. Ver [MCP](mcp.md), [web](web.md), [mobile](mobile.md), [monitor](monitor-firecrawl.md) e [e-mail](email.md).

## Referências para preparar a entrega

- [Regulamento Hack Brasil, itens 6 e 7](https://hackbrasil.com/regulamento): consultar antes da submissão para elegibilidade do repositório, materiais, acesso à demo e vídeo; regras e prazo devem ser reconferidos no momento da entrega.
- [Workers: variáveis por ambiente](https://developers.cloudflare.com/workers/configuration/environment-variables/): consultar ao planejar valores públicos de cada ambiente, conferindo configuração e bindings efetivos.
- [Workers: segredos](https://developers.cloudflare.com/workers/configuration/secrets/): consultar ao separar credenciais de configuração pública; planejar o tratamento sem colocar valores em repositório, logs, navegador ou vídeo.
- [Workers Previews: recursos e isolamento](https://developers.cloudflare.com/workers/previews/resources/): consultar antes de considerar uma prévia de branch; verificar cada recurso, pois uma prévia não implica isolamento universal.
- [Version URLs e recursos de produção](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/): consultar antes de escolher a forma de testar uma versão. Uma Version URL usa recursos da versão existente e pode alcançar produção; não equivale automaticamente a um ambiente isolado.

### Checklist de preparação local

1. **Leitura e pré-requisitos:** comparar as evidências de SS-05, SS-06, SS-09 e SS-11 com os scripts e versões da branch disponível. Se uma etapa faltar, indicar o bloqueio em vez de afirmar fluxo completo; SS-10 e SS-12 não bloqueiam a demo.
2. Em ambiente local reproduzível, preparar dados fictícios, reset e roteiro: escolher edição sem resolver ambiguidade por conta própria, observar queda, verificar um alerta e registrar compra explícita sem inferir entrega ou progresso. Registrar testes, falhas e o que só foi simulado.
3. Antes de qualquer ambiente remoto futuro, revisar separação de recursos, bindings, segredos, isolamento das sessões, acesso sem login pessoal, expiração e reset; documentar quais verificações dependem de conta e quais ainda não foram executadas. Planejar contingência sem prometer disponibilidade.
4. Reunir para revisão nome, descrição, trilha, links de repositório e demo, além do vídeo de até três minutos acessível sem login. Conferir requisitos vigentes e elegibilidade no regulamento; preparar não significa publicar. Push, mudança de visibilidade, deploy e submissão continuam sujeitos à autorização aplicável; merge é exclusivo de Rychillie.
