# Spec Delta

## Purpose

Publicar automaticamente o commit de origem pelo GitHub Actions. Proteger a ativação contra repetição e atraso e permitir recuperação explícita.

## ADDED Requirements

### Requirement: Publicação pelo commit

O fluxo SHALL validar e publicar o inventário do SHA do evento da branch principal e informar falhas ao proprietário.

#### Scenario: Ciclo de vida

- **WHEN** pushes sucessivos incluem, editam e excluem uma fixture
- **THEN** cada sucesso expõe somente os dados daquele commit e a exclusão retira o ID da consulta

### Requirement: Ordem das ativações

O fluxo SHALL ser idempotente e bloquear ativações automáticas obsoletas.

#### Scenario: Execução atrasada

- **WHEN** B sucede A, termina primeiro e é reexecutada antes de A terminar
- **THEN** B continua ativa com resultados idênticos e sem duplicatas

### Requirement: Recuperação intencional

O fluxo SHALL preservar a revisão em erro e permitir republicação explícita de commit conhecido.

#### Scenario: Falha seguida de recuperação

- **WHEN** C falha parcialmente com B ativa e o proprietário manda recuperar A
- **THEN** a execução indica etapa e erro sem conteúdo, B permanece até A estar completa e uma repetição tardia de B não desfaz a recuperação
