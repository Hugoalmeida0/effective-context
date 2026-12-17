# Proposal

## Why

O modelo já lê uma fixture Markdown e identifica sua origem e revisão. Para concluir o Marco 1, falta transformar esses documentos em resultados de busca verificáveis e demonstrar que o mesmo contrato funciona na CLI e em um Worker local.

## What Changes

- Implementar busca textual determinística no modelo usando duas fixtures fictícias.
- Expor a busca na CLI com validação e resultados JSON que incluam evidências.
- Automatizar a checagem de tipos e os testes locais com `npm run check`.
- Expor a mesma consulta como ferramenta MCP Streamable HTTP e validar a paridade com a CLI no runtime local de Workers.

## Capabilities

### New Capabilities

- `busca-textual` cobre a ordenação, o limite, as evidências e o contrato da CLI.
- `consulta-mcp` cobre a descoberta da ferramenta, a validação de entrada e a equivalência com a CLI.

### Modified Capabilities

## Impact

O trabalho abrange as etapas 4 a 7 em `apps/effective-context`, incluindo o modelo de busca, os controllers, a apresentação, as fixtures, os testes e a configuração local de Workers. A etapa 7 prevê o SDK MCP e as ferramentas necessárias para executar o Worker local. O pipeline de publicação, o índice derivado, a API HTTP de produto, a autenticação e os documentos reais pertencem aos marcos posteriores.
