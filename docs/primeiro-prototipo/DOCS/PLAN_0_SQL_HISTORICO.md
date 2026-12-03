# Plano 0 — mapa das views históricas

O guia anterior propunha nove consultas para um modelo amplo. O SQL literal foi preservado fora deste checkout, junto dos anexos, para não levar código anterior ao repositório da submissão ([regulamento, item 6.2](https://hackbrasil.com/regulamento)). As descrições abaixo são referência de domínio, não migrations e não evidência de execução em PostgreSQL.

| View histórica | Ideia a preservar | Recorte |
| --- | --- | --- |
| `vw_edicoes_jogos` | Conteúdo canônico sem multiplicar jogos por componentes. | Adaptar no MVP. |
| `vw_edicoes_resumo` | Contar mídias e jogos separadamente, sem sugerir completude. | Depois, se a composição detalhada entrar. |
| `vw_colecao_resumo` | Uma linha por exemplar; comprado não significa recebido ou jogado. | Adaptar no MVP. |
| `vw_ofertas_atuais` | Última observação de cada oferta, com fonte e data, sem somar preços. | Adaptar no MVP; manter histórico separado. |
| `vw_entregas_pendentes` | Uma linha por trecho da remessa, não outra aquisição. | Adiado. |
| `vw_jogatinas_resumo` | Sessões e marcos independentes do tempo externo acumulado. | Adiado. |
| `vw_tempos_externos_atuais` | Último acumulado por fonte e escopo, sem somar espelhos. | Adiado. |
| `vw_listas_progresso` | Conclusão só com evidência compatível com a meta; compra não conclui campanha. | Adaptar ao fluxo de wishlist/alertas; listas genéricas ficam para depois. |
| `vw_vitrine_colecao` | Projeção pública por campos permitidos; não substitui autorização. | Adiado. |

Ao recriar uma projeção, filtrar pela identidade autorizada, usar parâmetros no driver e testar as contagens com coletâneas, múltiplas mídias e ofertas. Veja o [Plano 0](PLAN_0.md) e o [apêndice de domínio](PLAN_0_DOMINIO.md).
