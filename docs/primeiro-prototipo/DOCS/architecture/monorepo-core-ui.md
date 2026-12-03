# Monorepo, core e UI

**Direção escolhida; não implementada.** A organização abaixo expressa responsabilidades esperadas, não arquivos existentes. A topologia exata de implantação permanece sujeita a teste.

```text
apps/
  api/       Hono + Cloudflare Workers: auth, HTTP, MCP e tarefas agendadas
  web/       TanStack Start + Vite em outro Worker: cadastro, conexão de agente e catálogo
  mobile/    React Native + Expo: companion de consulta
packages/
  core/      contratos Zod, tipos inferidos e regras puras de domínio
  ui/        entradas web e native; tokens puros só quando úteis às duas
  emails/    base para React Email e entrega server-only via Resend
  i18n/      base portátil para traduções compartilhadas
```

Bun Workspaces gerencia dependências e scripts com um lockfile. O runtime de produção é Cloudflare Workers, não Bun. Não iniciar com Turbo; considerar somente se houver necessidade concreta de cache ou orquestração.

`core` não importa React, Hono, Drizzle ou bindings Cloudflare. Zod valida entradas HTTP, argumentos MCP e dados externos nas fronteiras. Contratos públicos são DTOs, não tipos de tabelas. As operações do domínio e os exemplos sintéticos devem preservar jogo, edição e exemplar como entidades distintas. Uma identidade ambígua não autoriza escrita.

`ui` reúne o design system em um pacote com entradas separadas: web usa shadcn/ui e CSS, native usa React Native sem dependências web no grafo. Tokens compartilhados devem ser livres de plataforma. `emails` terá os templates e a camada de envio server-only; a API mantém os gatilhos, a configuração de execução e seus segredos. `i18n` prepara o reuso de traduções sem acoplar os catálogos a um framework. As duas últimas bases não significam envio real, catálogo de traduções pronto ou biblioteca i18n escolhida.

## Referências para SS-01 e SS-02

- [Bun Workspaces](https://bun.com/docs/pm/workspaces): consulte ao declarar pacotes e resolver dependências entre eles pelo protocolo `workspace:`.
- [Lockfile do Bun](https://bun.com/docs/pm/lockfile): consulte para revisar o lockfile e a reprodução de instalações com a versão fixada do Bun.
- [Resolução de módulos TypeScript](https://www.typescriptlang.org/docs/handbook/modules/reference#paths-should-not-point-to-monorepo-packages-or-node_modules-packages): consulte quando um import de pacote irmão funcionar no typecheck mas falhar no runtime; `paths` não substitui resolução real de pacotes.
- [Zod: schemas, parse e tipos](https://zod.dev/basics): consulte para validar entradas e derivar DTOs de schemas, usando a documentação da versão efetivamente instalada.
- [Expo em monorepos](https://docs.expo.dev/guides/monorepos/): consulte ao verificar o consumo dos pacotes compartilhados pelo mobile e a configuração do bundler para a versão Expo presente.

**Roteiro:** confira primeiro a branch, os manifests, a versão de Bun e o lockfile realmente disponíveis; se SS-01 estiver em outro worktree, não a recrie silenciosamente. Com a base autorizada, verifique a resolução de imports entre workspaces e a instalação congelada; rode os scripts de tipos e testes que de fato existirem. Em SS-02, cubra entrada válida, inválida e variantes sintéticas com o mesmo título; confira que `core` não importa infraestrutura ou UI e que web e mobile consomem contratos sem componentes DOM no React Native. Registrar o que rodou e o que falta; documentação consultada não prova integração.

A configuração de shadcn/ui está em andamento na SS-01: confira seu resultado quando disponível, sem presumir componentes, versões ou decisão de implementação. Ver também [API](api.md), [web](web.md) e [mobile](mobile.md).
