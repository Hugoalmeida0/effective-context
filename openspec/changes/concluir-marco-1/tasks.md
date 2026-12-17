# Tasks

## 1. Etapa 4 · Busca textual

- [x] 1.1 Adicionar uma segunda fixture fictícia que permita verificar diferença de pontuação e empate com a fixture existente. Registrar no teste as consultas e os identificadores esperados e verificar que ambas passam pelo parser atual.
- [x] 1.2 Implementar a busca sobre os documentos já carregados. Rodar testes do modelo que cubram peso de título e corpo, palavras inteiras, caixa e acentos, termos repetidos, empate com ordem de entrada invertida, limite e resultado vazio.

## 2. Etapa 5 · CLI

- [x] 2.1 Carregar a coleção de fixtures no ponto de entrada e ligar o controller e a apresentação à busca. Criar e documentar `npm run search -- "automação"` e o uso de `--limit`.
- [x] 2.2 Rodar testes pelo ponto de entrada da CLI que confirmem JSON com trecho, origem e revisão, o limite solicitado e o padrão, `[]` com sucesso e diagnóstico em stderr com status de erro para consulta ou limite inválido.

## 3. Etapa 6 · Verificações locais

- [x] 3.1 Criar `npm run check` para executar checagem de tipos e testes do documento, da busca e da CLI. Atualizar os comandos documentados no README da aplicação e no AGENTS.md e confirmar `npm ci` seguido de `npm run check` em uma instalação limpa.

## 4. Etapa 7 · MCP local em Workers

- [x] 4.1 Configurar o Worker local e o SDK MCP. Incluir as fixtures como texto e verificar que o cliente inicializa via Streamable HTTP e que uma fixture produz a mesma origem e revisão que em Node. Se o cálculo da revisão precisar de adaptação, rodar novamente `npm run fixture:verify`.
- [x] 4.2 Registrar a ferramenta de busca e usar a validação de entrada, a busca e a apresentação definidas no design. Verificar pelo cliente MCP a descoberta da ferramenta e uma chamada válida.
- [x] 4.3 Criar e documentar `npm run dev` e `npm run check:worker`. Rodar a verificação com um cliente MCP que inicializa, lista ferramentas, compara os resultados estruturados com a CLI para consulta com evidência e limite e consulta sem correspondência, rejeita consulta e limite inválidos e encerra o Worker.
- [x] 4.4 Confirmar a integração do marco com `npm ci`, `npm run check` e `npm run check:worker` a partir de uma instalação limpa com Node.js 24.
