# Proposal

## Why

O SHA-256 de cada fixture em document.ts não identifica uma publicação inteira. PRD 001 · M2, etapa 8 · Fonte de verdade e Nuvem · aceite 4.

## What Changes

- Modelar uma coleção reconstruível por repositório e commit.
- Ativar apenas revisões completas e preservar a anterior em falhas.

## Capabilities

### New Capabilities

- `indice-derivado` — Modelar uma coleção reconstruível por repositório e commit.

### Modified Capabilities

## Impact

Modelo, importador Node e Supabase Postgres de validação. Depende de concluir-marco-1.
