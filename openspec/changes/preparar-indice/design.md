# Design

## Context

O SHA-256 de cada fixture em document.ts não identifica uma publicação inteira. Ver [proposta](proposal.md) e [critérios](specs/indice-derivado/spec.md).

## Goals / Non-Goals

Preservar parseFixture e seu hash local. A fonte publicada continua editável só no Git.

## Decisions

Usar snapshots imutáveis no Postgres por ambiente, repositório e SHA com chave única por ID. Reaproveitar H1, corpo e nome estável. Guardar caminho relativo e hash de conteúdo separados do commit. Conferir o inventário completo antes de trocar o ponteiro ativo em transação. Uma leitura fixa esse ponteiro para evitar misturar versões durante a troca.

## Risks / Trade-offs

Inventário truncado → comparar com a árvore Git e distinguir erro de leitura de coleção vazia. Manter o snapshot anterior para reversão.
