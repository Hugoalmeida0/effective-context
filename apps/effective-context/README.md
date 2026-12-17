# Aplicação

Base do serviço Effective Context em Node.js 24 e TypeScript. As três primeiras etapas do roteiro preparam o ambiente e carregam um documento fictício.

Execute em `apps/effective-context`:

```powershell
npm ci
npm run typecheck
npm run fixture:read
npm run fixture:verify
```

O Node.js 24 executa o exemplo diretamente a partir do arquivo TypeScript. O compilador verifica os tipos em um comando separado.

## Formato da fixture

- **Identificador** vem do nome do arquivo sem `.md`. Mantenha o nome estável ao editar o documento. Use letras minúsculas, números e hífens.
- **Título** vem da primeira linha, que deve começar com `# `.
- **Corpo** é o Markdown depois do título. Deve conter texto.
- **Origem** é o caminho da fixture relativo à raiz do repositório.
- **Revisão** é o SHA-256 do Markdown em UTF-8 após remover o BOM inicial e normalizar quebras de linha CRLF para LF. Editar o corpo muda a revisão.

O exemplo usa a fixture fictícia em `fixtures/criterios-de-automacao.md`. A [etapa 4 do roteiro](../../.docs/plano-de-desenvolvimento.md#marco-1--busca-local) parte do documento carregado para implementar a busca.
