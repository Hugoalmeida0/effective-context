# Spec Delta

## Purpose

Reproduzir configurações e comparar chamadas autenticadas de Codex, Claude e HTTP. Registrar o teste da superfície HubSpot e os limites do suporte.

## ADDED Requirements

### Requirement: Configuração reproduzível

Os guias SHALL permitir configurar Codex, Claude e HTTP do zero e informar que trechos retornados ficam disponíveis ao provedor de IA utilizado.

#### Scenario: Validação independente

- **WHEN** cada cliente autenticado consulta a mesma referência
- **THEN** o retorno bruto da ferramenta ou JSON contém a origem e revisão previstas e a resposta gerada respeita a evidência ou ausência

### Requirement: Suporte verificável

O registro HubSpot SHALL identificar superfície, mecanismo e resultado e só declarar suporte após consulta autenticada completa.

#### Scenario: Interface sem chamada compatível

- **WHEN** o agente não oferece MCP remoto nem ação HTTPS autenticada utilizável
- **THEN** a limitação fica registrada sem bloquear o aceite dos três clientes obrigatórios
