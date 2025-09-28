## Why
Atualmente, os simulados só podem ser criados através da interface do usuário ou usando o simulado de exemplo. Não existe uma forma de importar simulados a partir de arquivos JSON, o que limita a capacidade de os usuários compartilharem simulados ou migrarem dados de outras fontes.

## What Changes
- Adicionar funcionalidade para importar simulados a partir de arquivos JSON
- Criar um componente de interface para upload de arquivos JSON
- Implementar validação da estrutura do JSON para garantir compatibilidade
- Adicionar um botão de importação na página de gerenciamento de simulados
- Criar um exemplo de estrutura JSON para os usuários

## Impact
- Affected specs: simulado-import
- Affected code: components/simulado-import.tsx, lib/json-validator.ts, components/dashboard.tsx
