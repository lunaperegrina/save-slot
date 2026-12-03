# @save-slot/ui

Os pontos públicos são separados por plataforma:

- `@save-slot/ui/web/components/*` e `@save-slot/ui/web/styles/globals.css`: componentes shadcn/ui e estilos Tailwind para a web.
- `@save-slot/ui/native`: componentes React Native, sem imports de DOM, CSS ou Radix. O `NativeText` é usado pelo Hello World do Expo.

Não há export raiz nem tokens compartilhados entre plataformas nesta fundação. O `bun run typecheck` da raiz verifica este pacote.
