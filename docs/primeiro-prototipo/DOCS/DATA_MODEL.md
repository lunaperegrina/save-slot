# Modelo de dados

Documento conceitual. Ainda não há schema, migrations ou banco implementados neste repositório. D1 foi escolhido como direção para o MVP; consulte a [arquitetura atual](ARCHITECTURE.md) e valide a integração antes de implementá-la.

| Conceito | O que representa | Exemplo |
| --- | --- | --- |
| Jogo | A obra no catálogo | Hades II |
| Edição | Uma versão comercial com formato e identidade verificáveis | Cartucho padrão de Hades II |
| Exemplar | Uma unidade ou licença registrada na coleção | Uma cópia comprada para a coleção |
| Desejo | O alvo do usuário e seu limite de preço | Cartucho padrão até R$ 250 |
| Oferta | Uma listagem que vende a edição | Cartucho na Loja A |
| Observação | Preço e disponibilidade verificados em um instante | R$ 249,90 às 15h, com URL da fonte |

Uma edição pode conter um ou mais jogos. Um desejo pode ter várias ofertas, e uma oferta pode ter várias observações. Compare preço-alvo e preço observado na mesma moeda no MVP; não converta implicitamente. Um exemplar comprado permanece separado das observações de preço e do progresso de jogo.

## Referências anteriores

O DBML anterior propunha seis Trackers centrais e duas tabelas de ligação. É referência de modelagem, não o schema implementado do SaveSlot nem prova do que existe no Pally. Comparar com os Trackers realmente usados quando a descrição chegar, sem importar dados pessoais.

Fora do MVP, remessas ligam exemplares a trechos logísticos sem alterar automaticamente a posse; chegada ao redirecionador não é entrega em casa. Jogatinas pertencem ao jogo e podem existir sem uma compra registrada.
