# Tasks

## 1. Publicar automaticamente o commit de origem pelo GitHub Actions

- [ ] 1.1 Configurar CI Node 24 com npm ci, npm run check e npm run check:worker na aplicação. Manter comandos disponíveis documentados em AGENTS.md.
- [ ] 1.2 Criar fluxo reutilizável de carga e gatilho na principal para fixtures. Fixar repositório autorizado, commit de dados e versão do publicador. Verificar inclusão, edição e remoção pela leitura ativa.

## 2. Proteger a ativação contra repetição e atraso e permitir recuperação explícita

- [ ] 2.1 Implementar controle de geração, repetição e recuperação manual autorizada. Inverter a conclusão de A/B, repetir B e concluir execução antiga após recuperar A. Conferir revisão e IDs.
- [ ] 2.2 Induzir erro após primeira gravação. No navegador ou Playwright, Codex abre Actions, confere SHA, etapa e aviso sanitizado ao proprietário, reexecuta e aciona recuperação. Comparar ponteiro antes e depois.
