# Design

## Context

Testes em validação não demonstram a disponibilidade da coleção escolhida pelo proprietário. Ver [proposta](proposal.md) e [critérios](specs/aceite-producao/spec.md).

## Goals / Non-Goals

Restringir a verificação à coleção autorizada. Não versionar perguntas privadas, resultados brutos ou documentos.

## Decisions

Fixar janela de publicação e comparar retornos diretamente nas interfaces com matriz privada do proprietário. Usar alteração reversível autorizada e falha controlada antes da ativação. Registrar apenas identificadores de casos, execução, revisão autorizada e conclusão por cliente em local restrito.

## Risks / Trade-offs

Impacto sobre dados ativos → acordar ponto de retorno, interromper em divergência e restaurar revisão e acessos aprovados. Evitar que a próxima execução desfaça a recuperação.
