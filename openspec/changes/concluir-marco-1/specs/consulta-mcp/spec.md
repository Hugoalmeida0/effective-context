# Spec Delta

## Purpose

Permitir que um cliente MCP consulte as mesmas fixtures fictícias e receba as mesmas evidências da CLI em um Worker local.

## ADDED Requirements

### Requirement: Descoberta via Streamable HTTP

O Worker local SHALL expor a ferramenta de busca via MCP Streamable HTTP para inicialização de um cliente, descoberta e chamada da ferramenta.

#### Scenario: Descoberta da ferramenta

- **WHEN** um cliente MCP inicializa a conexão com o Worker local e lista as ferramentas
- **THEN** a lista inclui a ferramenta de busca com parâmetros de consulta e limite

### Requirement: Paridade com a CLI

A ferramenta MCP SHALL devolver a mesma lista estruturada que a CLI produz para as mesmas fixtures, consulta e limite, incluindo a ordem e todos os campos de evidência.

#### Scenario: Resultado com evidência

- **WHEN** o cliente chama a ferramenta com a mesma consulta válida e o mesmo limite da CLI
- **THEN** as listas retornadas são iguais, incluindo identificador, título, trecho, origem e revisão

#### Scenario: Consulta sem correspondência

- **WHEN** o cliente consulta um assunto ausente nas fixtures
- **THEN** a ferramenta devolve uma lista vazia

### Requirement: Validação de entrada MCP

A ferramenta MCP SHALL aplicar as mesmas regras de consulta e limite da CLI e reportar entradas inválidas como erros ao cliente.

#### Scenario: Chamada inválida

- **WHEN** o cliente envia uma consulta em branco ou um limite que não é um inteiro positivo
- **THEN** a chamada retorna um erro MCP e não produz uma lista de resultados
