# Aplicação

Serviço Effective Context em Node.js 24 e TypeScript com busca local em documentos fictícios.

## Formato publicado na etapa 8

Cada coleção identifica ambiente, repositório e SHA completo do commit Git. O importador lê os arquivos Markdown UTF-8 da árvore desse commit sob a pasta de fixtures, inclusive subpastas. A origem de cada documento inclui o caminho relativo ao repositório. Um H1 na primeira linha fornece o título e o corpo deve ter conteúdo.

O nome sem `.md` define o ID (letras minúsculas ASCII e números em grupos separados por hífen). O nome deve ser único na coleção inteira. Editar o texto ou mover o arquivo entre pastas preserva o ID. Renomear o arquivo remove o ID antigo e introduz outro na próxima ativação.

`parseFixture` continua calculando `revision` local com SHA-256 do conteúdo normalizado. O índice guarda esse valor em `content_hash` e o commit da coleção em `commit_sha`. A escolha de `revision` no contrato remoto fica para `expor-consulta-remota`. A CLI e o Worker MCP continuam lendo as fixtures locais.

## Preparação e ativação

A migração em `supabase/migrations` cria o esquema privado `context_index` e dois papéis sem login. Em um banco novo, aplique a migração com um administrador e conceda `context_loader` ao publicador e `context_reader` ao serviço de consulta. Use conexões distintas.

1. Na carga Node.js, chame `prepare(client, directory, snapshot)` de `src/model/index-import.ts` com uma conexão dedicada, a raiz do checkout e `{ environment, repository, commitSha }`. O chamador fornece a identidade do repositório. O importador lista a árvore Git e lê cada blob pelo identificador. Uma falha reverte a transação. Uma árvore lida com sucesso sem Markdown na pasta confirma a exclusão total.
2. Chame `activate(client, snapshot)` separadamente ao exercitar a API de baixo nível. O banco confere a quantidade de caminhos únicos gravados e muda o ponteiro do ambiente em uma transação. Para o ambiente gerenciado pelo workflow, faça a ativação e a recuperação pelo publicador, que também verifica a geração.
3. Com o papel leitor, `readPublished(client, environment)` de `src/model/published.ts` consulta a visão em uma única instrução. Antes da primeira ativação retorna `null`. Após exclusão total retorna a identidade da coleção com `documents: []`.

## Publicação de fixtures no GitHub Actions

O workflow **Publicação de fixtures** usa o SHA do push na `main` como revisão de dados. O código do publicador é fixado no SHA do evento e o índice lê apenas o diretório de fixtures da árvore do SHA de dados. A carga fica no workflow reutilizável **Carga de fixtures**. Em PRs, o ensaio cria um PostgreSQL descartável e exercita o mesmo comando de publicação com Git e documentos fictícios.

Para habilitar a publicação persistente, aplique as migrações em ordem em um PostgreSQL de validação dedicado às fixtures. No GitHub, configure o ambiente `validacao-fixtures` para permitir implantações da `main` e cadastre nele o segredo `FIXTURE_DATABASE_URL` com a conexão do login que herda `context_loader`. A consulta usa um login separado com `context_reader`. O ponteiro e o histórico das execuções ficam nesse banco entre runs.

O publicador usa `GITHUB_RUN_ID` para deduplicar tentativas do mesmo evento e `GITHUB_RUN_NUMBER` do workflow **Publicação de fixtures** para ordenar intenções. A trava transacional por ambiente protege o registro e a troca do ponteiro. A preparação é independente e reutiliza coleções completas. A publicação automática também verifica a ponta da `main` antes da reserva e da ativação. Uma nova intenção invalida as anteriores e uma falha mantém o último ponteiro ativo.

Após o workflow chegar à `main`, o proprietário pode usar **Run workflow** na aba **Actions**, selecionar `main` e informar o SHA completo de um commit do histórico dessa branch em `revisao`. A recuperação registra uma nova intenção com esse SHA de dados e a versão corrente do publicador. Use **Re-run jobs** para repetir o mesmo evento. Uma falha do publicador indica o SHA de dados, o SHA do publicador e a etapa no resumo e na anotação do job. Para receber avisos na conta, acompanhe o repositório e habilite as notificações de falha. [Configuração de notificações do GitHub Actions](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-github-actions-notifications)

Execute `npm run check:publication` para repetir localmente os cenários de publicação, reexecução, exclusão na busca, atraso, falha parcial e recuperação. O cenário de falha usa um gatilho do PostgreSQL de teste para interromper a gravação e verificar que o resumo omite o detalhe interno.

## Execução local

`npm run check` usa Git e `embedded-postgres` para criar um repositório fictício e clusters PostgreSQL 17 descartáveis em 127.0.0.1:55438. Deixe essa porta livre. O teste aplica a migração de `supabase/migrations` e usa `pg` (tipado por `@types/pg`) como cliente do importador e das duas sessões de teste. Não requer credenciais externas.

Execute em `apps/effective-context`:

```powershell
npm ci
npm run typecheck
npm run fixture:read
npm run fixture:verify
npm run check
```

O Node.js 24 executa o exemplo diretamente a partir do arquivo TypeScript. O compilador verifica os tipos em um comando separado.

## Formato da fixture

- **Identificador** vem do nome do arquivo sem `.md`. Mantenha o nome estável ao editar o documento. Use letras minúsculas, números e hífens.
- **Título** vem da primeira linha, que deve começar com `# `.
- **Corpo** é o Markdown depois do título. Deve conter texto.
- **Origem** é o caminho da fixture relativo à raiz do repositório.
- **Revisão** é o SHA-256 do Markdown em UTF-8 após remover o BOM inicial e normalizar quebras de linha CRLF para LF. Editar o corpo muda a revisão.

O exemplo de leitura usa a fixture fictícia em `fixtures/criterios-de-automacao.md`.

## Busca local

```powershell
npm run search -- "automação"
npm run --silent search -- "documentação" --limit 1
```

Use `--silent` para encaminhar apenas o JSON a outro programa. A busca usa as duas fixtures fictícias, ignora diferenças de caixa e acento e aceita um limite inteiro positivo, com padrão de cinco. Cada resultado tem identificador, título, trecho, origem e revisão. Uma consulta sem correspondência retorna `[]`.

## MCP no Worker local

Execute `npm run dev` e aponte um cliente MCP Streamable HTTP para `http://127.0.0.1:8787/mcp`. A ferramenta `search` aceita `query` e o parâmetro opcional `limit`. O resultado estruturado contém a lista em `results`.

Execute `npm run check:worker` para iniciar e encerrar um Worker de teste em uma porta local livre. O comando inicializa um cliente MCP, descobre a ferramenta, compara as respostas com a CLI e verifica a rejeição de entradas inválidas.
