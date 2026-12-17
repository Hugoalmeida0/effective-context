# Design

## Context

A lista fixa de fixtures não acompanha inclusões e remoções no Git. Ver [proposta](proposal.md) e [critérios](specs/publicacao-git/spec.md).

## Goals / Non-Goals

Validar com fixtures da aplicação. Ativar o gatilho da base apenas na etapa 13.

## Decisions

Separar a versão do publicador do SHA de dados. Usar Actions com Node 24 e npm ci. Registrar intenção por ambiente antes da carga, verificar a ponta da principal e reservar geração monotônica em transação. Ativar somente se a geração ainda for atual. Deduplicar eventos e reexecuções pelo identificador original. Recuperação manual cria nova geração auditada mesmo com SHA antigo.

## Risks / Trade-offs

Cancelamento de job não garante ordem → testar finalização invertida, repetição após recuperação e disputa com nova intenção. Preservar o último ponteiro em erro.
