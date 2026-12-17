# Tasks

## 1. Verificar acessos e preparar publicação da fonte em produção isolada

- [ ] 1.1 Codex confere no navegador as configurações de visibilidade, colaboradores, Actions e ambientes dos dois repositórios. Registrar aprovação de privacidade e provar leitura restrita da base pelo pipeline sem copiar conteúdo. Bloquear ingestão em qualquer dúvida.
- [ ] 1.2 Provisionar produção isolada e documentar implantação e reversão. Testar separação de segredos e acesso entre ambientes com dados fictícios.

## 2. Monitorar sem expor dados e ensaiar os procedimentos operacionais

- [ ] 2.1 Preparar chamador na principal da base com fluxo fixado, aprovação de ambiente e SHA de origem. Revisar o PR correspondente na base e validar passagem do SHA em ensaio fictício antes de habilitar.
- [ ] 2.2 Configurar sondas, alertas e revisão ativa. Codex abre monitoramento e Actions via navegador, simula indisponibilidade e falha parcial em validação, confere notificação e procura marcadores fictícios de corpo, consulta e segredo em logs e traces. Exigir zero ocorrências.
- [ ] 2.3 Entregar guia de publicação, diagnóstico, recuperação e gestão de acesso. Acompanhar o proprietário localizando revisão, corrigindo falha, republicando e revogando apenas uma integração em ensaio. Registrar resultado.
