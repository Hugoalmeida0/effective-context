# Design

## Context

O cliente do SDK em check-worker.ts só demonstra o transporte local. Ver [proposta](proposal.md) e [critérios](specs/interoperabilidade/spec.md).

## Goals / Non-Goals

Distinguir evidência da ferramenta da síntese do modelo. HubSpot é investigativo.

## Decisions

Usar perfis limpos e identidades distintas na mesma revisão de validação. Comparar MCP com um cliente HTTP independente do SDK. Em HubSpot escolher a superfície disponível e reutilizar /search ou /mcp para evitar contrato paralelo.

## Risks / Trade-offs

Interface oculta a chamada → inspecionar retorno autorizado no cliente ou marcar inconclusivo. Não aceitar texto gerado como prova nem guardar capturas sensíveis.
