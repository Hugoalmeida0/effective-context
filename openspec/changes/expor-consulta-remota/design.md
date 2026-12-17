# Design

## Context

worker.ts atende somente /mcp com Markdown embutido. Ver [proposta](proposal.md) e [critérios](specs/consulta-publicada/spec.md).

## Goals / Non-Goals

Manter o protótipo local e seu contrato de fixtures. Restringir validação a acesso controlado até a etapa 11.

## Decisions

Injetar leitor da revisão ativa no serviço comum do Worker. Controllers usam validateSearchInput. O modelo ordena e a apresentação projeta os cinco campos. Propor POST /search com {query, limit?} e {results} equivalente a structuredContent de /mcp. source identifica repositório e caminho. revision contém SHA do Git.

## Risks / Trade-offs

Índice indisponível → reportar erro operacional distinto de lista vazia, sem recorrer ao bundle. Reverter o Worker se perder paridade.
