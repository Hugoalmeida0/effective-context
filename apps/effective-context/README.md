# Aplicação

Serviço Effective Context em Node.js 24 e TypeScript com busca local em documentos fictícios.

## Formato publicado na etapa 8

Cada coleção identifica ambiente, repositório e SHA completo do commit Git. O importador lê os arquivos Markdown UTF-8 da árvore desse commit sob a pasta de fixtures, inclusive subpastas. A origem de cada documento inclui o caminho relativo ao repositório. Um H1 na primeira linha fornece o título e o corpo deve ter conteúdo.

O nome sem `.md` define o ID (letras minúsculas ASCII e números em grupos separados por hífen). O nome deve ser único na coleção inteira. Editar o texto ou mover o arquivo entre pastas preserva o ID. Renomear o arquivo remove o ID antigo e introduz outro na próxima ativação.

`parseFixture` continua calculando `revision` local com SHA-256 do conteúdo normalizado. O índice guarda esse valor em `content_hash` e o commit da coleção em `commit_sha`. A escolha de `revision` no contrato remoto fica para `expor-consulta-remota`. A CLI e o Worker MCP continuam lendo as fixtures locais.

## Preparação e ativação

A migração em `supabase/migrations` cria o esquema privado `context_index` e dois papéis sem login. Em um banco novo, aplique a migração com um administrador e conceda `context_loader` ao publicador e `context_reader` ao serviço de consulta. Use conexões distintas.

1. Na carga Node.js, chame `prepare(client, directory, snapshot)` de `src/model/index-import.ts` com uma conexão dedicada, a raiz do checkout e `{ environment, repository, commitSha }`. O chamador fornece a identidade do repositório. O importador lista a árvore Git e lê cada blob pelo identificador. Uma falha reverte a transação. Uma árvore lida com sucesso sem Markdown na pasta confirma a exclusão total.
2. Chame `activate(client, snapshot)` separadamente. O banco confere a quantidade de caminhos únicos gravados e muda o ponteiro do ambiente em uma transação. Para recuperar uma coleção preparada, ative sua chave novamente. A política de ordenação e reexecução do pipeline pertence à etapa 9.
3. Com o papel leitor, `readPublished(client, environment)` de `src/model/published.ts` consulta a visão em uma única instrução. Antes da primeira ativação retorna `null`. Após exclusão total retorna a identidade da coleção com `documents: []`.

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
