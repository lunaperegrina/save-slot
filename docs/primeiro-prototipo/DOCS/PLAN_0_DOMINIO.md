# Plano 0 — apêndice de referência de domínio

Este apêndice preserva ideias dos materiais fornecidos na conversa de planejamento. São **referências de domínio e possibilidades de evolução**, não contratos aprovados nem capacidades implementadas. Exceto pelo núcleo identificado em [Plano 0](PLAN_0.md) e nos documentos atuais do projeto, estes assuntos ficam fora da primeira fatia. O modelo amplo e o modelo enxuto para Trackers do Pally são referências, não migrations e não evidência do schema realmente em uso no Pally.

O primeiro material descreve um modelo amplo de 38 tabelas em nove grupos; o pedido posterior para Pally reduziu-o a seis tabelas centrais e duas associativas, com FKs reais e sem microtabelas de lookup. Essa redução não é uma restrição para o SaveSlot independente. O terceiro material é um conjunto de nove views para o schema amplo, não uma migration. O mapa conceitual das views fica em [referência SQL](PLAN_0_SQL_HISTORICO.md); o SQL literal está fora do repositório.

Os três anexos completos foram recuperados e preservados em uma cópia local fora do checkout; os originais e o link da conversa também permanecem no chat privado. Este apêndice reúne a parte reutilizável, sem links privados, perfis, contas, pedidos nem rastreios. Os exemplos ilustram a modelagem, não confirmam a composição atual de produtos nem descrevem compras reais.

## 1. Obra, versão, produto, posse e experiência

- **Jogo** é a obra canônica. Várias edições podem representar o mesmo jogo sem criar obras diferentes apenas pelo nome do produto.
- **Versão jogável** representa uma implementação do jogo em uma plataforma, como port ou remaster, quando for necessário distinguir isso. Um remake substancial pode ser outra obra relacionada ao original; a classificação deve ser verificada caso a caso.
- **Edição comercial** é o produto comercial identificável, com variante, plataforma, região e formato conhecidos. Nomes como Complete e Collector's frequentemente descrevem o produto, mas não autorizam classificar automaticamente uma versão; mesmo “Definitive” pode exigir investigação.
- **Composição prevista** descreve o que a edição anuncia: mídias, caixa, códigos, livros e conteúdos. **Exemplar ou licença** descreve uma unidade registrada na coleção. Seus componentes reais podem diferir do previsto: um usado pode estar incompleto, um código pode ter sido resgatado e um vendedor pode incluir um brinde extra.
- **Acesso** representa, numa evolução futura, a possibilidade efetiva de usar determinado conteúdo por mídia, licença, assinatura ou empréstimo. **Jogatina** representa uma experiência ou campanha e pode existir sem exemplar conhecido.
- Aliases e identificadores externos ajudam a buscar candidatos, mas nomes parecidos não provam igualdade. Identidade, região, versão, mídia e composição desconhecidas permanecem desconhecidas até haver evidência.

A mídia pode ser cartucho, disco, game-key card, código de download ou licença digital; não se limita a físico versus digital. Quando pertinente, distinguir conteúdo presente na mídia de conteúdo que exige download, preservando o estado desconhecido se não houver verificação. A compatibilidade de uma edição com outro console não cria outra edição comercial por si só.

## 2. Coletâneas, mídias e componentes

Uma edição pode conter vários jogos e um jogo pode aparecer em várias edições. A associação muitos-para-muitos é útil desde o núcleo; um inventário completo de componentes previstos e reais fica para depois.

Casos de referência:

1. **Um box, três mídias e três jogos:** uma aquisição gera um exemplar principal do box; cada mídia pode futuramente ter um componente real próprio. Registrar uma mídia como vendida ou emprestada não deve afirmar que o box inteiro saiu da coleção.
2. **Uma coletânea em uma mídia com três jogos:** uma mídia pode relacionar-se a três jogos, e a aquisição continua sendo uma só. Expansões e DLCs podem ser identificadas sem contar automaticamente como jogos-base. Concluir um dos jogos não conclui os demais.
3. **Edição de colecionador:** separar jogo, variante comercial, conteúdos jogáveis, objetos previstos e o que realmente está presente no exemplar. Um código usado ou um objeto ausente não altera retroativamente a definição comercial da edição.

Os materiais originais usavam como exemplos **Resident Evil Generation Pack** para um box com três mídias; **Tomb Raider I–III** e **IV–VI** para coletâneas em que uma mídia pode representar vários jogos; e **Dave the Diver Collector’s Edition** para distinguir jogo, DLCs, mídia e objetos da edição do conteúdo efetivamente presente em um exemplar. São referências de modelagem dos anexos, não uma confirmação independente da composição desses produtos.

Uma versão futura detalhada pode ligar componentes previstos a conteúdos jogáveis e componentes reais aos componentes previstos. Terá de verificar se o componente pertence à edição correta, impedir ciclos na hierarquia e coordenar mudanças de acesso quando uma mídia for emprestada ou vendida. Dependências de DLC e disponibilidade de um código exigem evidência própria.

## 3. Desejos, listas e critérios de conclusão

O desejo inicial do SaveSlot aponta para uma **edição exata** e um alvo de preço. Uma oferta de outra edição, mesmo com título parecido, não satisfaz o desejo.

O modelo amplo propunha listas reutilizáveis para wishlist, backlog, favoritos e desafios. Numa evolução, cada item poderia apontar exatamente para um jogo ou uma edição: “quero jogar esta obra” tem alvo diferente de “quero comprar esta edição”. Uma versão exigida é restrição; plataforma preferida não se transforma silenciosamente em obrigação. Cada tipo de lista precisa de critério e evidência de resolução adequados: uma aquisição não prova campanha concluída.

Uma meta de 100 indica a intenção da lista, não limita automaticamente a tabela a 100 linhas. Uma seleção exatamente de 100 precisaria de validação específica e candidatos adicionais poderiam ficar em outra lista. Esta funcionalidade é adiada.

## 4. Ofertas, fontes e observações

Uma edição pode ter várias ofertas e cada oferta, várias observações de preço e disponibilidade. Lojas são registros ou atributos de fonte, não uma coluna de banco por varejista. Quem vende uma chave e o serviço onde ela é ativada podem ser entidades diferentes.

A observação deve preservar preço, moeda, disponibilidade, fonte e instante verificável, sem sobrescrever silenciosamente o histórico. Disponibilidade e datas comerciais de uma oferta não podem ser inferidas só a partir do lançamento do jogo. Uma página ambígua permanece candidata até a edição ser identificada; mudança de variante exige revisão do vínculo. O monitor e a política de cruzamento do recorte inicial estão no Plano 0.

## 5. Marcos comerciais, compras e transporte

Separar fatos de três camadas: anúncio, abertura de pré-venda, lançamento e disponibilidade da edição/oferta; compra, linhas de pedido e pagamento; e transporte por remessas e eventos. Um produto pode estar em pré-venda, o pedido pago e nenhuma remessa enviada.

Datas comerciais podem ser estimativas, acontecimentos ou intervalos. “Terceiro trimestre” deve conservar intervalo, precisão, rótulo original, fonte e momento de observação, sem virar promessa de uma data exata. Revisões devem manter histórico e escopo; lançamento passado não prova envio imediato.

Uma compra por redirecionador pode ter dois trechos, loja → redirecionador e redirecionador → destino final. Um envio direto só precisa do trecho existente; reenvio não cria nova aquisição. Vários pedidos podem ser consolidados numa remessa e um pedido pode ser dividido em vários envios. “Entregue” refere-se ao destino daquele trecho, não necessariamente à casa do comprador. Entregas parciais e componentes transportados separadamente não provam que todo o pedido chegou e não podem contar a unidade completa e suas partes simultaneamente.

Pedidos, remessas, transportadoras, rastreios e logística detalhada ficam fora do MVP. Não colocar valores reais de pedidos ou rastreios no repositório ou na demo pública.

## 6. Custos, moedas e pagamentos

O preço de uma linha comprada pode incluir quantidade, valor unitário e desconto. Frete, tributos, seguro e taxas são fatos separados e podem pertencer ao pedido ou à remessa; parcelas e estornos são movimentos de pagamento, não custos que devam ser somados novamente ao preço.

Um frete que transporta cinco produtos é registrado uma vez. Um rateio gerencial opcional precisa reconciliar com o custo original e com os itens efetivamente relacionados. O preço de um box pertence ao box: atribuir valores individuais a seus jogos exige um rateio explícito, não uma invenção silenciosa. Valores em moedas diferentes não devem ser somados como se fossem a mesma moeda; quando a conversão efetiva não for conhecida, preservar moeda e valor originais.

Este domínio financeiro é referência para evolução; o MVP não integra compra, pagamento ou ação financeira automática.

## 7. Jogatinas e tempo

Uma jogatina é uma campanha ou experiência, incluindo um replay separado que não apaga o anterior. Sessões registram minutos incrementais. Marcos distintos podem representar campanha concluída, final verdadeiro, 100%, platina ou objetivo pessoal, sem inferir um marco de outro. Data desconhecida continua desconhecida. A plataforma jogada pode diferir da plataforma da versão por retrocompatibilidade, sem transformar a edição possuída.

Totais acumulados externos são snapshots, não incrementos: leituras sucessivas de 20 e 25 horas não são 45 horas. Uma fonte que espelha outra não deve ser somada novamente, e sessões também não devem ser somadas automaticamente a um acumulado que já pode incluí-las. A apresentação deve escolher fonte e escopo, preservando a proveniência. Se só houver total de uma coletânea, não distribuir horas entre jogos sem evidência. O modelo de referência não pressupõe API pública nem sincronização automática de qualquer serviço de terceiros.

Jogatinas, sessões, marcos e tempo externo são adiados.

## 8. Operações, auditoria e regras entre entidades

Operações futuras devem expressar intenções de domínio, em vez de conceder SQL irrestrito a um assistente. Exemplos conceituais incluem registrar uma compra, evento de remessa, conferência de exemplar, sessão, marco ou resolução de item de lista. Resolver IDs e escopo de dono, validar referências e executar efeitos e auditoria atomicamente. Mesma chave de idempotência com mesmo conteúdo retorna o resultado original; mesma chave com conteúdo diferente é conflito.

Controle otimista pode usar versão lida e incrementada na alteração; um valor default não atualiza a versão ou o horário sozinho. Auditoria de ator, operação, fonte e estados anterior/posterior não implementa desfazer automático: reversões complexas exigem operação compensatória validada contra o estado atual. Relações operacionais devem continuar explícitas, com FKs e restrições apropriadas; JSON pode guardar recibos e histórico, sem substituir relacionamentos.

Além de FKs e checks locais, uma implementação futura precisaria validar, entre outros pontos: todos os dados pessoais ligados pertencem ao mesmo dono; oferta, linha de compra e exemplar se referem à edição correta; unidades ativas não excedem silenciosamente a quantidade comprada; componentes, contas, versões e acessos são compatíveis; rateios reconciliam; eventos logísticos fora de ordem não substituem indevidamente o estado; revisão de marcos não forma ciclos; e evidência de conclusão corresponde ao objetivo da lista. Essas garantias não surgem automaticamente de um desenho conceitual.

## 9. Consultas, métricas e publicação

As nove views históricas cobrem conteúdo da edição, resumo de edição, coleção por exemplar, última observação de oferta, entregas pendentes, jogatinas, totais externos atuais, progresso de listas e vitrine. No núcleo, adaptar conteúdo da edição, coleção, última observação e wishlist/alertas; adiar as demais até existirem seus domínios e requisitos de acesso.

Agregações separadas evitam multiplicar componentes por jogos em joins. Produtos, mídias, títulos, versões e acessos são unidades de contagem diferentes. “Catalogado” não significa composição completa; ausência de cadastro não prova inexistência. Último acumulado externo por fonte e escopo não autoriza somar fontes espelhadas. Uma projeção pública futura deve usar allowlist explícita e excluir compra, custos, rastreios, localização, contas e notas privadas. Views e flags não substituem autorização; arquivos anexos e endpoints também precisam de proteção real.

## 10. Migração e comparação futuras com Pally

Não presumir o schema do tracker atual nem iniciar importação com base no rascunho. Após obter uma descrição autorizada da estrutura efetivamente usada, uma estratégia futura deve começar por backup imutável, IDs e valores originais, mapa para novos IDs e recibos idempotentes; manter dúvidas em staging até resolução.

Separar jogo, edição e exemplar antes de transformar registros; não agrupar pedidos apenas por mesma loja ou datas próximas. Quando não há compra identificável, pode existir exemplar sem pedido inventado. Links de lojas são ofertas candidatas até conferir plataforma, formato, região e variante. Eventos antigos só devem representar o que é conhecido, sem fabricar passos de transporte.

O significado de um campo legado chamado `occurred_at` não pode ser presumido: preservar o valor original e só vinculá-lo a compra, recebimento ou outro fato depois de confirmação. Snapshots agregados antigos são histórico, não base suficiente para reconstruir compras e remessas. Novas métricas devem distinguir produtos, mídias, jogos únicos, itens esperados e itens efetivamente em casa; totais históricos só são comparáveis quando suas definições forem compatíveis.

## 11. Alcance das verificações herdadas

Os materiais anteriores relatavam exercícios relacionais sintéticos em SQLite com FKs e views, mas não validação no parser oficial de DBML, importação no dbdiagram.io ou execução em PostgreSQL. Isso é relato sobre o trabalho anterior, não verificação feita neste checkout. Nenhuma tabela, view, SQL ou migração foi executada na preparação deste apêndice; a documentação não demonstra a existência de capacidades no tracker ou no SaveSlot.
