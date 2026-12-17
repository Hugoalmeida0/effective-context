# Design

## Context

A busca local aceita qualquer palavra em comum, inclusive “de” em uma pergunta sem evidência. Ver [proposta](proposal.md) e [critérios](specs/relevancia-publicada/spec.md).

## Goals / Non-Goals

Manter a ordenação local de concluir-marco-1. Avaliar a relevância no modelo publicado, compartilhado pelos transportes.

## Decisions

Congelar casos e limite antes de medir. Comparar fonte e trecho com a expectativa por caso. Isolar coincidências incidentais e testar ajuste textual mínimo. Se persistir lacuna relevante nas paráfrases acordadas, incluir recuperação semântica com Workers AI e pgvector após confirmar tratamento dos dados, mantendo filtros por revisão e evidências.

## Risks / Trade-offs

Ajuste excessivo → usar variações inéditas e repetir negativos. Desativar a variante que regredir e manter o aceite bloqueado enquanto houver falhas.
