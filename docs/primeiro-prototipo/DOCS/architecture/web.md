# Aplicação web

**Direção escolhida; não implementada.** TanStack Start + Vite em Worker separado fornece SSR e Server Functions para cadastro, login, conexão do agente, status e coleção. A demo evolui para escolha de edição, wishlist, histórico de preços e alerta no app, sem chatbot próprio. O navegador dos jurados não deve exigir conta pessoal nem conta de assistente.

A web pode iniciar com mocks sintéticos após estabilizar contratos do core; a integração de conta segue validação da API. Para chamadas internas, avaliar Service Binding preservando sessão do usuário e, quando aplicável, cookies de ida e resposta. O binding não substitui autenticação ou autorização. Não depender de React Server Components experimentais. Componentes e tokens seguem [limites de UI](monorepo-core-ui.md); não forçar componentes DOM no mobile.

A interface deve distinguir edição física/digital e exibir opções quando a identidade for ambígua. Preço e alerta exibem fonte e horário; compra registrada não marca jogo como jogado ou entregue. Isolamento e modo público da demo permanecem por decidir e testar. [TanStack Start no Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/) · [identidade](identidade.md) · [API](api.md) · [entrega](entrega-demo.md).

## Referências para implementar e verificar

Consulte estas fontes junto à [SS-06](../tasks/SS-06.md), comparando-as com as versões e arquivos realmente presentes na branch de trabalho:

- [Server Functions do TanStack Start](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions): ao decidir o que roda no servidor e como validar chamadas da interface.
- [Plugin Vite para Workers](https://developers.cloudflare.com/workers/vite-plugin/): ao verificar SSR e execução local no runtime `workerd` efetivamente configurado.
- [Service Binding HTTP](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/): ao encaminhar requisições entre Workers; o binding por si só não autentica a pessoa.
- [shadcn/ui em TanStack Start](https://ui.shadcn.com/docs/installation/tanstack): ao conferir CSS, aliases e componentes de uma base existente; o guia oferece opções, não uma decisão de implementação para este projeto.
- [Detecção de classes Tailwind](https://tailwindcss.com/docs/detecting-classes-in-source-files): quando estilos de componentes compartilhados não aparecerem; conferir fontes e sintaxe compatíveis com a versão usada.

**Roteiro local:**

1. Antes de usar geradores ou comandos de documentação externa, inspecionar workspaces, versões, aliases, CSS e scripts da revisão escolhida. A configuração de shadcn/ui está em andamento na SS-01; não presumir conclusão nem recriar ou alterar a fundação em outra branch.
2. Com os pré-requisitos locais disponíveis, usar fixtures sintéticas e executar os scripts existentes para build, tipos e testes. Conferir SSR, navegação, foco, tamanho de tela pequeno e estados vazio/erro/expiração sem apresentar mocks como integração real.
3. Quando API e sessão estiverem disponíveis, testar cookies na ida e resposta, logout e isolamento de duas contas sintéticas pelo caminho de SSR/binding efetivamente escolhido. Sem essa prova, registrar sessão e comunicação entre Workers como pendentes; leitura dos guias não comprova integração.
