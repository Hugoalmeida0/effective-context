# Design

## Context

`parseFixture` já produz `ContextDocument` com corpo, origem e SHA-256. O exemplo lê um Markdown com `node:fs/promises` e o parser usa `node:crypto`. Os testes existentes verificam o documento, incluindo normalização de BOM e CRLF. A motivação e o escopo estão em [proposal.md](proposal.md).

## Goals / Non-Goals

- Compartilhar a consulta e a projeção dos resultados entre CLI e MCP, com validação na fronteira de cada transporte.
- Usar a coleção fictícia como entrada comum. O armazenamento, a publicação e a API HTTPS de produto ficam para o Marco 2.

## Decisions

1. **Busca sobre documentos carregados.** Reusar `ContextDocument` e manter a busca independente do filesystem e dos transportes. A comparação por palavras inteiras pode ser prevista com duas fixtures. Uma comparação por substrings incluiria palavras que só contêm o termo. Normalizar caixa e diacríticos e usar letras e números Unicode para delimitar as palavras. Contar cada termo distinto uma vez por campo, com pesos 2 e 1. Repetições no corpo deixariam a pontuação mais sensível ao comprimento do documento.
2. **Validação e apresentação compartilhadas.** Cada controller interpreta a própria entrada e aplica as mesmas regras de consulta e limite. Na CLI, usar consulta posicional e `--limit <inteiro>`. No MCP, receber `query` e `limit` no esquema da ferramenta. Adotar cinco como limite padrão. A apresentação projeta `id`, `title`, `snippet`, `source` e `revision`. Extrair um trecho determinístico do corpo, priorizando a primeira passagem com uma palavra da consulta. Se a correspondência estiver apenas no título, usar a abertura do corpo. Uma única projeção reduz divergências de formato e evidência.
3. **Carregamento por ambiente.** A CLI lê as duas fixtures do disco. O Worker recebe os mesmos arquivos como texto incluído no bundle e fornece ao parser os mesmos caminhos de origem. Usar o filesystem também no Worker acoplaria o protótipo ao suporte de APIs Node do runtime. Verificar primeiro se `node:crypto` funciona na configuração local de Workers e se gera a mesma revisão. Se for necessário adaptar o cálculo, preservar o SHA-256 e a normalização já testada.
4. **Verificação em duas camadas.** Usar o runner de testes existente no Node para checar busca e CLI com `npm run check`. Em `npm run check:worker`, iniciar um Worker local, usar um cliente MCP do SDK para inicializar, listar e chamar a ferramenta, comparar a lista estruturada com a CLI e encerrar o processo ao final, inclusive em caso de falha. Invocar diretamente o controller em Node deixaria sem cobertura a compatibilidade com o runtime de hospedagem.

## Risks / Trade-offs

- **SDK e runtime de Workers.** Validar primeiro a inicialização do transporte e a revisão de uma fixture no runtime local, antes de ligar a ferramenta completa.
- **Fixtures incluídas no bundle.** Rodar a comparação com a CLI após qualquer mudança nas fixtures para detectar diferenças de conteúdo, origem ou revisão.
- **Busca por termos literais.** A normalização cobre variações de caixa e acento. A qualidade para paráfrases será avaliada pelas consultas de aceitação previstas no PRD.
