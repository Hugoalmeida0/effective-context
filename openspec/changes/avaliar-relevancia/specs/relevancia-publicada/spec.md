# Spec Delta

## Purpose

Fixar referências e medir acertos e falsos positivos antes de escolher a recuperação. Corrigir lacunas comprovadas na consulta publicada e repetir a avaliação.

## ADDED Requirements

### Requirement: Fontes esperadas

A consulta publicada SHALL recuperar a fonte esperada para cada pergunta direta e paráfrase acordada.

#### Scenario: Variação de vocabulário

- **WHEN** a matriz congelada é executada sobre a revisão de referência
- **THEN** cada caso positivo inclui a fonte prevista e trecho pertinente dentro do limite registrado

### Requirement: Ausência de evidência

A consulta SHALL retornar lista vazia para referências ausentes ou exclusivas de documento removido.

#### Scenario: Coincidência incidental

- **WHEN** uma pergunta ausente compartilha apenas palavras comuns com documentos disponíveis
- **THEN** ambos os transportes retornam results vazio sem texto apresentado como resposta
