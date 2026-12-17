# Orientações para agentes

- Use Node.js 24 e npm para a aplicação.
- Mantenha a busca no modelo, a validação de transporte nos controllers e a formatação dos resultados na apresentação.
- Use apenas dados fictícios em testes e exemplos. Não copie documentos da base de conhecimento para fixtures ou logs.
- Registre a origem e a revisão em cada resultado de consulta.
- Consulte o PRD em .docs/prd-001-effective-context.md antes de alterar as fronteiras do projeto.
- A aplicação Effective Context consulta contexto com evidências de origem e revisão. No Marco 1 a aplicação lê exclusivamente as fixtures em `apps/effective-context/fixtures/`. Os documentos reais ficam no [repositório da base de conhecimento](https://github.com/Hugoalmeida0/effective-context-knowledge).
- Siga o [roteiro de desenvolvimento](.docs/plano-de-desenvolvimento.md). Os comandos da aplicação passam a estar disponíveis à medida que as etapas forem implementadas.
- Em `apps/effective-context`, use `npm ci` para instalar as dependências, `npm run check` para verificar os tipos e rodar os testes, `npm run fixture:read` para ler o exemplo e `npm run fixture:verify` para verificar o modelo de documentos. Use `npm run search -- "automação"` para consultar as fixtures.
- Use `npm run dev` para iniciar o Worker MCP local e `npm run check:worker` para verificar o transporte e a paridade com a CLI.
