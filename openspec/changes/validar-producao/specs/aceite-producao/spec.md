# Spec Delta

## Purpose

Publicar a coleção autorizada e verificar a mesma evidência em clientes externos. Demonstrar atualização, proteção de acesso e recuperação no endereço definitivo.

## ADDED Requirements

### Requirement: Consulta externa

A produção SHALL servir a coleção escolhida pelo proprietário via HTTPS autenticado fora do ambiente de desenvolvimento.

#### Scenario: Aceite dos clientes

- **WHEN** Codex, Claude e HTTP executam as referências na mesma publicação
- **THEN** os retornos originais confirmam fontes esperadas e commit comum nos positivos e nenhum trecho nos negativos, com respostas geradas coerentes

### Requirement: Continuidade

Uma alteração publicada na principal da base SHALL atualizar a consulta sem interromper a leitura da última revisão válida em falha.

#### Scenario: Recuperação observada

- **WHEN** o proprietário publica B sobre A, repete B, observa falha parcial de C e republica A
- **THEN** os clientes observam B idêntica na repetição e durante a falha, depois A com os resultados conhecidos

### Requirement: Revogação real

A produção SHALL manter as demais integrações disponíveis durante a revogação.

#### Scenario: Teste externo

- **WHEN** uma integração é revogada e chamadas sem autorização são repetidas nos dois transportes
- **THEN** as chamadas são recusadas e clientes ainda autorizados continuam consultando a revisão ativa
