# Spec Delta

## Purpose

Modelar uma coleção reconstruível por repositório e commit. Ativar apenas revisões completas e preservar a anterior em falhas.

## ADDED Requirements

### Requirement: Identidade da coleção

O índice SHALL validar Markdown, exigir IDs únicos e associar cada documento a repositório, caminho e commit de origem.

#### Scenario: Reconstrução

- **WHEN** o índice é reconstruído duas vezes do mesmo commit fictício
- **THEN** os IDs, títulos, corpos, origens e revisões coincidem e uma edição posterior preserva o ID com nome estável

### Requirement: Ativação indivisível

O armazenamento SHALL expor uma única revisão completa por ambiente a cada leitura.

#### Scenario: Carga interrompida

- **WHEN** com A ativa, B falha após a primeira gravação, contém Markdown inválido ou repete um ID
- **THEN** todas as leituras permanecem em A e nenhum fragmento de B é visível

### Requirement: Substituição integral

O índice SHALL substituir a coleção inteira inclusive quando o último arquivo for removido.

#### Scenario: Última exclusão

- **WHEN** uma revisão válida com inventário vazio confirmado substitui A
- **THEN** a revisão muda e a coleção fica vazia
