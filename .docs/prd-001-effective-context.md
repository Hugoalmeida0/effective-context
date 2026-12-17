# PRD 001 — Effective Context

**Status** — Proposta para a primeira entrega em produção

**Referência** — [Arquitetura inicial RA-001](arqref-001-effective-context.svg)

## Objetivo

Permitir que uma pessoa mantenha seu contexto em uma única fonte e consulte a versão publicada em diferentes plataformas de IA. Cada resposta deve trazer evidência suficiente para encontrar o documento original e identificar a revisão consultada.

O primeiro produto é um serviço de leitura para um proprietário. A edição acontece na fonte. Independência de IA significa que o serviço funciona com qualquer cliente capaz de usar seu MCP remoto ou sua API HTTPS autenticada. Cada plataforma precisa oferecer um mecanismo compatível para chamar o serviço.

## Experiência esperada

1. O proprietário edita um documento Markdown e publica a alteração na branch principal do [repositório da base de conhecimento](https://github.com/Hugoalmeida0/effective-context-knowledge).
2. O pipeline valida a revisão e disponibiliza os documentos para consulta. Se a publicação falhar, a revisão anterior continua disponível e a execução informa o erro ao proprietário.
3. O proprietário pergunta, por exemplo, “Quais critérios uso para escolher uma ferramenta de automação?” no Codex ou no Claude.
4. O cliente consulta o Effective Context e recebe trechos relevantes, título, origem e revisão. Se a coleção não contiver informação relevante, recebe um resultado vazio explícito e consegue pedir esclarecimentos ao usuário.

## Escopo da primeira versão

| Área | Entregável |
| --- | --- |
| Fonte de verdade | Markdown no [repositório da base de conhecimento](https://github.com/Hugoalmeida0/effective-context-knowledge), com histórico e permissões próprios. Formato documentado para identificador estável, título, corpo e origem. Fixtures fictícias ficam no repositório da aplicação. |
| Publicação | GitHub Actions reage a alterações na branch principal do repositório de conhecimento e publica a partir de um commit identificável desse repositório. Reexecuções são idempotentes, exclusões desaparecem da consulta após publicação e uma execução atrasada não sobrescreve uma revisão mais recente. Deve ser possível republicar uma revisão anterior. |
| Consulta | Uma operação de busca textual com consulta e limite de resultados validado. Retorna lista ordenada com identificador, título, trecho, referência à fonte e revisão publicada. O mesmo contrato vale para MCP e HTTPS. |
| Integração | Uma ferramenta MCP de leitura via Streamable HTTP e um endpoint JSON HTTPS documentado para clientes que ofereçam chamadas HTTP. Ambos chamam o mesmo serviço de consulta. |
| Acesso | Identidade ou credencial revogável por integração e permissão exclusiva de leitura. Usar autenticação compatível com os clientes escolhidos e serviço de identidade gerenciado se OAuth for necessário. Credenciais ficam na configuração de segredos de cada ambiente. |
| Operação | Ambientes de validação e produção, publicação automatizada, monitoramento de disponibilidade, erros e revisão ativa, com instruções de diagnóstico, recuperação e revogação. Logs operacionais registram metadados da execução sem conteúdo dos documentos, consultas ou credenciais. |

Edição pelo agente, sincronização bidirecional, contas para múltiplos proprietários, painel web e ingestão automática de novas fontes ficam fora da primeira versão. A busca semântica passa a fazer parte da entrega se as consultas de aceitação mostrarem uma lacuna relevante na busca textual.

## Arquitetura e ambiente

- **Aplicação.** Node.js 24 LTS, TypeScript e npm como base local e de CI. Usar MVC com o modelo responsável pelos documentos e pela busca, controllers responsáveis pelas entradas MCP e HTTP, e a apresentação responsável pelo formato da resposta. A lógica de consulta e autorização tem uma implementação compartilhada pelos dois transportes.
- **Nuvem.** Cloudflare Workers é a opção inicial de hospedagem e Supabase Postgres é a opção inicial de armazenamento consultável, conforme a RA-001. O primeiro marco valida a compatibilidade do SDK MCP e das dependências com o runtime de Workers. O pipeline de ingestão roda em Node.js no GitHub Actions. O índice é derivado do Git e pode ser reconstruído. Workers AI e pgvector entram se a busca semântica for necessária.
- **Dependências.** Usar SDK MCP e bibliotecas mantidas para protocolo e autenticação. LangChain pode ser avaliado se reduzir código em uma etapa concreta de ingestão ou recuperação. Cada nova dependência deve ter um uso identificado e verificável.
- **Desenvolvimento com agentes.** Criar um `AGENTS.md` na raiz com propósito, fonte de verdade, responsabilidades, comandos efetivamente disponíveis, política de dados e verificação. Se houver desenvolvimento com Claude Code, referenciar essas regras a partir de `CLAUDE.md`. Começar sem skills próprias. Criar ou instalar uma skill somente quando houver um fluxo recorrente demonstrado e, ao reutilizar uma existente, verificar manutenção, scripts e permissões. O MCP do produto é necessário. MCPs auxiliares de desenvolvimento entram conforme o trabalho exigir.

## Plano de entrega

| Marco | O que produzir | Evidência para avançar |
| --- | --- | --- |
| **1. Base local** | Inicializar Git e o projeto, criar `AGENTS.md`, comandos de desenvolvimento e verificação, fixtures Markdown e a primeira consulta MVC. | Uma instalação limpa executa a busca, retorna origem e revisão e trata entrada inválida e resultado vazio. O protótipo de transporte executa no runtime de hospedagem escolhido. |
| **2. Publicação e consulta em nuvem** | Criar pipeline GitHub Actions, armazenamento derivado, endpoints MCP e HTTP e ambiente de validação na nuvem. | Publicar, atualizar e remover fixtures. Validar reexecução, concorrência, falha parcial e recuperação. Conferir que MCP e HTTP retornam resultados equivalentes. |
| **3. Acesso e interoperabilidade** | Integrar autenticação, configurar Codex e Claude e documentar o consumo HTTP. Investigar qual superfície dos agentes HubSpot pode fazer a chamada. | Executar consultas autenticadas a partir de Codex, Claude e um cliente HTTP independente. Confirmar que credenciais ausentes, inválidas ou revogadas não dão acesso. Registrar o resultado do teste HubSpot e o mecanismo necessário. |
| **4. Produção** | Verificar as permissões dos repositórios da aplicação e da base de conhecimento, provisionar o ambiente de produção, configurar publicação e monitoramento, documentar implantação, recuperação e gestão de acesso. | Publicar uma coleção escolhida pelo proprietário, repetir os testes de interoperabilidade no endereço de produção, verificar atualização por push na base de conhecimento e demonstrar recuperação de uma publicação com falha. |

## Critérios de aceite de produção

- O serviço responde por HTTPS a partir de fora do ambiente de desenvolvimento. A configuração de cada cliente pode ser refeita seguindo a documentação.
- Codex, Claude e um cliente HTTP comum consultam a mesma revisão de produção e encontram a fonte esperada para as consultas de referência. A verificação inspeciona o retorno da ferramenta, além da resposta gerada pelo modelo.
- A lista de consultas de referência cobre busca direta, paráfrases relevantes, informação ausente e documento removido. Cada consulta com resposta conhecida tem fontes esperadas registradas. As consultas sem evidência não retornam trechos apresentados como resposta.
- Publicação válida atualiza a revisão consultável. Repetição mantém os mesmos resultados, atualização incompleta preserva a revisão anterior e republicação recupera uma revisão conhecida.
- Acesso sem autorização é recusado nos dois transportes. Revogar uma integração preserva o acesso das demais. A documentação informa que os trechos retornados ficam disponíveis ao provedor de IA utilizado.
- O proprietário consegue identificar a revisão ativa, diagnosticar uma falha de publicação e revogar uma credencial seguindo as instruções operacionais.

## Decisões a validar

- **Fonte real.** Verificar as permissões antes de publicar dados reais e validar o acesso de leitura do pipeline ao [repositório da base de conhecimento](https://github.com/Hugoalmeida0/effective-context-knowledge).
- **HubSpot.** O aceite inicial exige interoperabilidade em Codex, Claude e HTTP. O suporte ao agente HubSpot será declarado quando a superfície escolhida conseguir fazer uma consulta autenticada de ponta a ponta. Se oferecer uma ação HTTP compatível, ela usa a API do produto. Se oferecer MCP remoto, usa o mesmo endpoint MCP.
- **Qualidade da busca.** Fechar as consultas de referência antes de decidir por embeddings. Usar as falhas observadas para justificar qualquer mudança no mecanismo de recuperação.

## Referências de integração

- [OpenAI — Implementação de servidor MCP](https://developers.openai.com/plugins/build/mcp-server)
- [Anthropic — Conectores personalizados com MCP remoto](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
- [HubSpot — MCP e opções de integração](https://developers.hubspot.com/ai-tools/mcp)
