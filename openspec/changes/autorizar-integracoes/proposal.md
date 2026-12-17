# Proposal

## Why

O Worker local não distingue integrações nem controla acesso. PRD 001 · M3, etapa 11 · Acesso e Dependências · aceite 5.

## What Changes

- Autorizar apenas leitura em ambas as entradas com uma política comum.
- Isolar segredos por ambiente e permitir revogação individual.

## Capabilities

### New Capabilities

- `acesso-leitura` — Autorizar apenas leitura em ambas as entradas com uma política comum.

### Modified Capabilities

## Impact

Worker, provedor de identidade se necessário e configuração por integração. Depende de expor-consulta-remota.
