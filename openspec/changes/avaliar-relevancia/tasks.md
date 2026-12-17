# Tasks

## 1. Fixar referências e medir acertos e falsos positivos antes de escolher a recuperação

- [ ] 1.1 Acordar e versionar matriz fictícia com limite, revisão, fonte esperada e evidência por caso positivo. Incluir busca direta, paráfrase relevante, ausência com palavras comuns e termo exclusivo antes e depois de remoção.
- [ ] 1.2 Medir a busca atual por caso, incluindo “qual o preço de telescópios”. Registrar falsos positivos e omissões antes de decidir sobre embeddings.

## 2. Corrigir lacunas comprovadas na consulta publicada e repetir a avaliação

- [ ] 2.1 Ajustar seleção textual publicada conforme falhas, verificar trecho pertinente e preservar os testes locais de pontuação e desempate.
- [ ] 2.2 Se a lacuna relevante persistir, documentar evidência, validar autorização de processamento e testar vetores reconstruíveis por revisão em Workers AI e pgvector. Caso contrário documentar dispensa.
- [ ] 2.3 Repetir matriz em MCP e JSON e bloquear aceite se faltar fonte esperada ou houver trecho em negativo. Manter referências reais sob controle privado do proprietário.
