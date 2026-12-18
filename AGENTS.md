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
- O CI usa Node.js 24 e executa `npm ci`, `npm run check` e `npm run check:worker` em `apps/effective-context`.
- Na etapa 8, `npm run check` também usa Git e PostgreSQL temporário na porta local 55438 para verificar a reconstrução e a ativação com dados fictícios. Consulte o README da aplicação para os papéis de carga e leitura.
- Na etapa 9, `npm run check:publication` roda o ensaio de publicação de fixtures usado no GitHub Actions. Use `npm run publish:fixtures` no job de carga de fixtures, com os metadados do evento e o banco de validação descritos no README da aplicação.
- Use OpenSpec para planejar, aplicar e validar cada etapa. O Marco 1 e a preparação do índice usam esse fluxo. Na etapa 8, conferimos as sete skills do projeto em `.agents/skills` (instalação em `358de55`, CLI 2.4.1, alvo Codex). Elas contêm instruções e referências, sem scripts próprios, e declaram apenas `Bash(openspec:*)`. Ao atualizar a CLI, revise as alterações nos arquivos e permissões antes de reutilizá-las.
