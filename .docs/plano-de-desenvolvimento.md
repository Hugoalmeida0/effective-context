# Roteiro de desenvolvimento do Effective Context

O objetivo é aprender construindo uma parte pequena por vez. O [PRD](prd-001-effective-context.md) define o produto e os critérios de aceite. Este roteiro começa pela busca local e chega à publicação em produção.

**Progresso.** O [PR #2](https://github.com/Hugoalmeida0/effective-context/pull/2) entregou as etapas 1 a 7 do Marco 1. A etapa 8 foi concluída em PostgreSQL local com fixtures. A próxima é a 9, automatizar a publicação.

Ao trabalhar em uma etapa, comece prevendo o resultado, faça a menor alteração possível, execute a verificação e explique com suas palavras o que aconteceu. Deixe as próximas etapas em aberto até revisar a atual.

## Marco 1 · Busca local

| Etapa                            | O que construir e aprender                                                                                                                                                               | Como saber que terminou                                                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Conferir a base               | Rode `git status`, `node --version` e `npm --version`. Abra o `package.json` e a fixture. Identifique a raiz do repositório, a pasta da aplicação e o papel de cada arquivo.  | Você consegue localizar a aplicação e a fixture, confirmar Node.js 24 e explicar para que serve o manifesto npm.                                     |
| 2. Preparar o TypeScript         | Crie um programa mínimo e configure a checagem de tipos. Gere o lockfile e experimente uma instalação com `npm ci`.                                                                 | O programa roda após uma instalação limpa. Você consegue explicar a diferença entre executar o programa e verificar seus tipos.                    |
| 3. Ler uma fixture               | Leia um único Markdown fictício no modelo. Defina e documente o identificador estável, o título, o corpo, a origem e como calcular a revisão local.                                 | O modelo identifica cada campo e rejeita uma fixture malformada. Editar o corpo muda a revisão e preserva o identificador.                             |
| 4. Implementar a busca textual   | Receba documentos já carregados e compare palavras da consulta com título e corpo. Defina a ordem dos resultados e como aplicar o limite.                                              | Com duas fixtures fictícias, dá para prever a ordenação, testar um empate e comprovar que uma consulta sem correspondência produz uma lista vazia. |
| 5. Ligar a busca à CLI          | No controller, valide consulta e limite. Na apresentação, produza JSON com identificador, título, trecho, origem e revisão. Ligue as partes com `npm run search -- "automação"`. | A CLI devolve um resultado com evidências, devolve uma lista vazia para um assunto ausente e encerra com erro para entrada inválida.                  |
| 6. Automatizar as verificações | Crie `npm run check` para rodar a checagem de tipos e os testes da consulta. Use somente dados fictícios.                                                                             | Em uma instalação limpa, os testes cobrem resultado com evidência, ausência de correspondência, limite e entrada inválida.                        |
| 7. Validar o transporte MCP      | Exponha a mesma busca como ferramenta MCP Streamable HTTP com o SDK. Crie `npm run dev` e `npm run check:worker` para executar e verificar o protótipo no runtime local de Workers. | Um cliente inicializa a conexão, lista a ferramenta e consulta a fixture. A resposta coincide com a da CLI e a ferramenta rejeita entrada inválida.   |

### Etapas 1 a 7 concluídas

1. **Base conferida.** Git inicializado, Node.js 24.20.0 e npm 11.5.2. O manifesto e a fixture estão em `apps/effective-context`.
2. **TypeScript preparado.** Na pasta da aplicação, `npm ci` instala as dependências registradas no lockfile, `npm run typecheck` confere os tipos e `npm run fixture:read` executa o exemplo com Node.js 24.
3. **Fixture carregada.** O modelo lê título e corpo e associa identificador, origem e revisão. `npm run fixture:verify` verifica os campos, a rejeição de Markdown inválido e a mudança de revisão após editar o corpo. O [README da aplicação](../apps/effective-context/README.md) descreve o formato.

4. **Busca textual.** O modelo ordena as correspondências por relevância e aplica o limite.
5. **CLI.** `npm run search -- "automação"` retorna JSON com origem e revisão.
6. **Verificações.** `npm run check` confere tipos, modelo e CLI.
7. **MCP.** `npm run check:worker` verifica o transporte no Cloudflare Workers local e compara os resultados com a CLI.

## Marco 2 · Publicação e consulta em nuvem

Valide a publicação com fixtures e prepare o pipeline para ler a revisão de origem no repositório separado de conhecimento. [Repositório da base de conhecimento](https://github.com/Hugoalmeida0/effective-context-knowledge)

| Etapa                               | O que construir e aprender                                                                                                                                | Como saber que terminou                                                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 8. Preparar o índice derivado      | Modele documentos e revisões no armazenamento de validação. Separe a preparação de uma revisão da ativação para consulta.                         | Consulte uma revisão identificável. Uma importação incompleta mantém a revisão ativa disponível.                           |
| 9. Automatizar a publicação       | Crie o pipeline de GitHub Actions com fixtures. Exercite atualização, exclusão, reexecução, concorrência e republicação de uma revisão anterior. | Revisões atrasadas não sobrescrevem a atual, documentos excluídos somem da busca e uma revisão anterior pode ser republicada. |
| 10. Expor MCP e HTTP em validação | Conecte os dois controllers ao mesmo serviço de consulta e documente o contrato JSON. Configure o ambiente de validação.                               | A mesma consulta por MCP e HTTP devolve a mesma ordem, origem e revisão.                                                         |

### Evidência da etapa 8

Em `apps/effective-context`, `npm run check` executa o [teste de integração](../apps/effective-context/test/index.test.ts). Dois bancos novos reconstruíram o mesmo commit com documentos, origens e hashes idênticos. A revisão A continha `alfa` e `beta`. Com apenas um dos dois caminhos de B gravado, a ativação falhou e a leitura ainda retornou A integralmente. Uma interrupção após a primeira gravação também preservou A.

Na troca válida, o cursor aberto em A terminou em A. A leitura seguinte retornou o SHA de B, `alfa` editado e `gama`. A árvore vazia mudou o SHA e removeu os dois documentos. A reativação de A recuperou a coleção original. A validação usou PostgreSQL 17 local, sem acesso à base real ou implantação no Supabase.

## Marco 3 · Acesso e interoperabilidade

| Etapa                           | O que construir e aprender                                                                                                     | Como saber que terminou                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 11. Autorizar acesso de leitura | Centralize a autorização e configure credenciais revogáveis por integração nos dois transportes.                          | Credenciais ausentes, inválidas ou revogadas são recusadas. Revogar uma integração preserva as demais.     |
| 12. Validar os clientes         | Teste Codex, Claude e um cliente HTTP independente. Investigue como a superfície escolhida do HubSpot pode chamar o serviço. | Registre os retornos dos clientes e a revisão consultada. Documente o que foi possível verificar no HubSpot. |

## Marco 4 · Produção

| Etapa                        | O que construir e aprender                                                                                                                                          | Como saber que terminou                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 13. Preparar a operação    | Verifique a privacidade do repositório. Configure produção, segredos, monitoramento e instruções para publicação, diagnóstico, recuperação e revogação. | Uma execução com falha informa o erro, a revisão ativa é visível e os logs omitem conteúdo dos documentos, consultas e credenciais. |
| 14. Validar de ponta a ponta | Publique a coleção escolhida pelo proprietário. Rode as consultas de referência, observe uma atualização por push e ensaie uma recuperação.                 | Codex, Claude e HTTP consultam a mesma revisão por HTTPS. Uma falha preserva a revisão disponível e a recuperação é demonstrada.    |

A integração auxiliar com o GitHub MCP pode ficar para outra rodada. As etapas locais usam fixtures fictícias e podem ser executadas sem essa integração.
