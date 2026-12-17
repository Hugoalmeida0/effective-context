# Design

## Context

O Worker local não distingue integrações nem controla acesso. Ver [proposta](proposal.md) e [critérios](specs/acesso-leitura/spec.md).

## Goals / Non-Goals

Um proprietário, integrações independentes, nenhuma escrita pelo cliente.

## Decisions

Confirmar suporte dos clientes a credenciais revogáveis antes de selecionar o mecanismo. Se algum exigir OAuth, usar identidade gerenciada e biblioteca mantida. Validar escopo, ambiente e revogação por requisição antes do despacho, inclusive sessões MCP. Separar identidade de ingestão e leitura.

## Risks / Trade-offs

Tokens ainda válidos após revogação → consultar estado corrente por integração e negar em falha. Desabilitar a rota se a política não puder ser aplicada.
