# Tasks

## 1. Autorizar apenas leitura em ambas as entradas com uma política comum

- [ ] 1.1 Verificar mecanismos aceitos pelos três clientes e registrar escolha e manutenção das bibliotecas. Se OAuth for necessário, configurar provedor gerenciado e testar consentimento e retorno no navegador com Codex.
- [ ] 1.2 Provisionar segredos distintos em validação e política de leitura comum antes do despacho. Documentar emissão, configuração segura, rotação e revogação.

## 2. Isolar segredos por ambiente e permitir revogação individual

- [ ] 2.1 Testar nos dois transportes ausência, valor inválido, ambiente errado, escopo insuficiente e tentativa de escrita. Garantir que o índice não é acessado na recusa.
- [ ] 2.2 Com Playwright ou navegador, Codex revoga A na interface de gestão quando aplicável. Repetir em sessão aberta e nova e comprovar B válida sem alteração. Inspecionar logs sem expor valores.
