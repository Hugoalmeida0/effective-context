# Spec Delta

## Purpose

Permitir a consulta local de fixtures Markdown fictícias com resultados ordenados e evidências que identifiquem o documento e a revisão consultada.

## ADDED Requirements

### Requirement: Ordenação e limite

A busca SHALL comparar palavras inteiras distintas da consulta com o título e o corpo, ignorando caixa e acentos. Cada palavra encontrada soma dois pontos no título e um no corpo. A busca SHALL ordenar os documentos com pontuação positiva por pontuação decrescente e, no empate, por identificador em ordem crescente, aplicando o limite ao final.

#### Scenario: Correspondência no título e no corpo

- **WHEN** uma palavra da consulta aparece apenas no título de uma fixture e apenas no corpo de outra
- **THEN** a fixture com correspondência no título aparece primeiro

#### Scenario: Empate com limite

- **WHEN** duas fixtures têm a mesma pontuação e o limite é um
- **THEN** o único resultado tem o primeiro identificador em ordem crescente, independentemente da ordem de carregamento

#### Scenario: Correspondência com normalização

- **WHEN** a consulta é `AUTOMACAO` e a fixture contém a palavra `automação`
- **THEN** a fixture é elegível para o resultado

#### Scenario: Assunto ausente

- **WHEN** nenhuma palavra da consulta coincide com palavras dos documentos
- **THEN** a busca retorna uma lista vazia

### Requirement: Evidência por resultado

Cada resultado SHALL incluir `id`, `title`, `snippet`, `source` e `revision`. O trecho SHALL vir do documento consultado. A origem SHALL identificar o caminho relativo ao repositório e a revisão SHALL identificar o conteúdo da fixture consultada.

#### Scenario: Resultado rastreável

- **WHEN** a busca encontra a fixture de critérios de automação
- **THEN** o resultado inclui seu identificador, título, trecho, caminho sob `apps/effective-context/fixtures/` e revisão SHA-256 da fixture

### Requirement: Contrato da CLI

A CLI SHALL aceitar uma consulta com ao menos uma palavra e um limite opcional inteiro positivo, com padrão de cinco resultados. Para uma entrada válida, SHALL emitir um array JSON em stdout. Para entrada inválida, SHALL emitir um diagnóstico em stderr e encerrar com status diferente de zero.

#### Scenario: Consulta válida

- **WHEN** o usuário executa `npm run search -- "automação"`
- **THEN** a CLI retorna resultados JSON com evidências e encerra com sucesso

#### Scenario: Consulta válida sem resultados

- **WHEN** a consulta trata de um assunto ausente nas fixtures
- **THEN** a CLI imprime `[]` e encerra com sucesso

#### Scenario: Entrada inválida

- **WHEN** a consulta está ausente ou em branco, contém apenas pontuação ou recebe um limite inválido
- **THEN** a CLI encerra com erro e escreve o diagnóstico em stderr
