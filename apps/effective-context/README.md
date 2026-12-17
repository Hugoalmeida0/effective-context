# Aplicação

Serviço Effective Context em Node.js 24 e TypeScript com busca local em documentos fictícios.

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
