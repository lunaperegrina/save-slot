# MVP

## Fluxo principal

1. Buscar um jogo e identificar a edição comercial exata, incluindo mídia e plataforma quando necessárias.
2. Registrar um desejo com preço-alvo e moeda via MCP. Para uma seleção ambígua, mostrar opções em vez de criar uma entrada.
3. Observar ofertas em duas páginas fictícias e controladas, com dados previsíveis. Firecrawl é o candidato para extrair preços, disponibilidade e metadados. A primeira demo não depende de lojas ao vivo.
4. Ao detectar uma queda que cruze o preço-alvo, gerar um alerta com loja, preço, moeda, link e horário da observação.
5. Com um pedido explícito, registrar a compra sob a edição correta, sem inferir entrega física ou progresso.

## Interface mínima

Coleção, wishlist e histórico de preços. Para MCP, começar com quatro capacidades: buscar jogos/edições, consultar coleção, salvar um desejo e registrar uma compra. O app, não o cliente MCP, executa a verificação periódica. O primeiro canal de alerta é o próprio app. Ver [arquitetura](ARCHITECTURE.md) para Workers, D1 e cron.

## Critérios de aceite

- Uma oferta digital não dispara alerta para um desejo por mídia física. Uma indicação de compatibilidade com mais de um console não duplica uma edição comercial verificada.
- Uma edição ambígua não produz escrita até ser desambiguada.
- Uma observação acima do alvo não gera alerta. Na mesma moeda, a queda de acima do alvo para o alvo ou abaixo dele gera exatamente um alerta por cruzamento, mesmo se a observação for reprocessada.
- Repetir a mesma operação de compra deixa um exemplar, mas não impede registrar uma segunda cópia quando o usuário pede de forma explícita.
- A interface distingue comprado de jogado e a origem do preço pode ser conferida.
- A demo pública abre sem login pessoal. Dados, ofertas e eventos encenados são claramente identificados como fictícios; nenhum segredo ou dado real entra no repositório ou no vídeo.

## Primeira PR e entrega da demo

A primeira PR prova a fundação descrita na [arquitetura](ARCHITECTURE.md): identidade, persistência e leitura da coleção por MCP. O recorte da demo completa é: edição exata em uma wishlist via MCP → duas observações controladas → um alerta → compra explícita registrada. Bastidor opcional: documentar o desenvolvimento com Devin pelo iPhone Duo, sem misturar esse vídeo com a demonstração do produto.
