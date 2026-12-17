# Design

## Context

O projeto não demonstra permissões da fonte, isolamento de produção ou diagnóstico pelo proprietário. Ver [proposta](proposal.md) e [critérios](specs/operacao-producao/spec.md).

## Goals / Non-Goals

Preparar produção sem liberar a coleção. A aplicação aparece pública no GitHub e a consulta de metadados da base retornou 404, insuficiente para inferir privacidade.

## Decisions

Separar Workers, bancos, identidades e segredos. Instalar na base um chamador mínimo do fluxo versionado da aplicação, com SHA do evento e leitura restrita. Manter execução real desabilitada até aprovação. Usar sondas HTTPS e eventos com lista permitida de ambiente, execução, etapa, status, duração e revisão ativa e candidata.

## Risks / Trade-offs

Exposição em traces ou erros → desabilitar captura de payload, cabeçalhos e consultas, verificar com marcadores fictícios. Suspender o gatilho e manter última revisão se perder acesso.
