# Tasks

## 1. Consultar a mesma revisão via MCP remoto e JSON HTTPS em validação

- [ ] 1.1 Configurar Worker de validação restrito, com leitor de índice sem escrita. Separar o ponto de entrada local e verificar npm run check:worker.
- [ ] 1.2 Conectar search MCP e POST /search ao serviço comum. Documentar URL, método, JSON, erros, limite padrão e origem por commit com exemplo fictício.

## 2. Documentar e testar a equivalência dos resultados e erros

- [ ] 2.1 Rodar cliente SDK e HTTP em validação sobre a mesma revisão. Comparar lista completa, empate, limite explícito e padrão, vazio, entrada inválida e indisponibilidade do índice.
- [ ] 2.2 Publicar nova revisão e remover uma fixture sem recompilar o Worker. Conferir atualização nos dois canais e ausência de fallback local.
