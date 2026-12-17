# Tasks

## 1. Modelar uma coleção reconstruível por repositório e commit

- [x] 1.0 Conferir a orientação de desenvolvimento com agentes do PRD. Registrar o uso recorrente do OpenSpec e a revisão de manutenção, scripts e permissões das skills instaladas. Se houver desenvolvimento com Claude Code, verificar que CLAUDE.md referencia AGENTS.md. Manter fora do escopo skills próprias e MCPs auxiliares sem uso demonstrado.

- [x] 1.1 Documentar formato publicado, unicidade de nome, efeito de renomear e distinção entre hash local e commit da fonte. Alinhar o progresso do roteiro às etapas 1–7 já entregues.
- [x] 1.2 Criar migrações no Postgres de validação, papéis separados de carga e leitura e importador TypeScript de inventário por commit. Justificar novas dependências pelo uso em teste.

## 2. Ativar apenas revisões completas e preservar a anterior em falhas

- [x] 2.1 Implementar ativação transacional e leitura consistente. Reconstruir do zero duas vezes e comparar documentos e origens.
- [x] 2.2 Testar inclusão, edição com ID estável, exclusão total confirmada, duplicata, Markdown inválido, interrupção e leitura concorrente durante a troca. Conferir ausência de versões mistas.
