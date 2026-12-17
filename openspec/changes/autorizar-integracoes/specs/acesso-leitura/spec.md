# Spec Delta

## Purpose

Autorizar apenas leitura em ambas as entradas com uma política comum. Isolar segredos por ambiente e permitir revogação individual.

## ADDED Requirements

### Requirement: Leitura autenticada

O serviço SHALL verificar a identidade e a permissão de leitura antes de servir MCP ou JSON.

#### Scenario: Negação

- **WHEN** uma chamada usa credencial ausente, inválida, revogada, de outro ambiente ou sem leitura
- **THEN** ambos recusam acesso sem consulta ao índice nem evidências

### Requirement: Independência

Cada integração SHALL possuir acesso somente de leitura revogável isoladamente e segredos restritos ao ambiente.

#### Scenario: Revogação

- **WHEN** o proprietário revoga A mantendo B válida
- **THEN** inclusive em conexão existente a próxima consulta de A falha, B ainda consulta a mesma revisão e nenhuma pode publicar ou editar
