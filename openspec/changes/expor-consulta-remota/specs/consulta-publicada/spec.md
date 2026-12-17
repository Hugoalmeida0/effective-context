# Spec Delta

## Purpose

Consultar a mesma revisão via MCP remoto e JSON HTTPS em validação. Documentar e testar a equivalência dos resultados e erros.

## ADDED Requirements

### Requirement: Contrato único

Os dois transportes SHALL consultar o mesmo serviço e produzir results ordenados com id, title, snippet, source e revision do commit publicado.

#### Scenario: Paridade externa em validação

- **WHEN** um cliente autorizado no ambiente descobre search via Streamable HTTP e repete a consulta por HTTPS JSON
- **THEN** ordem, limite e campos coincidem, a origem localiza o arquivo no repositório e todos os itens apontam ao mesmo commit

### Requirement: Entradas e ausência

Os controllers SHALL exigir query com palavra e limit inteiro positivo seguro, padrão cinco, distinguindo erro de ausência.

#### Scenario: Sem ocorrência

- **WHEN** a consulta válida não encontra evidência
- **THEN** ambos devolvem results vazio sem trechos

### Requirement: Rejeição coerente

Cada transporte SHALL reportar erro próprio sem resultados em entradas inválidas.

#### Scenario: Dados inválidos

- **WHEN** query é vazia ou só pontuação ou limit é zero, fracionário ou texto
- **THEN** HTTP devolve 400 e MCP indica erro
