# SimuCNU

Sistema de simulados para concursos públicos.

## Configuração do Supabase

Para que o sistema funcione corretamente, é necessário configurar as variáveis de ambiente do Supabase:

1. Crie um arquivo `.env.local` na raiz do projeto
2. Adicione as seguintes variáveis de ambiente:

```bash
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase_aqui
```

### Onde encontrar essas informações:

1. Acesse o [painel do Supabase](https://app.supabase.com/)
2. Selecione seu projeto
3. Vá para "Settings" > "API"
4. Copie a "Project URL" para `NEXT_PUBLIC_SUPABASE_URL`
5. Copie a "anon public key" para `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Configuração do Banco de Dados

Execute o script SQL em `supabase-schema.sql` no editor SQL do Supabase para criar as tabelas necessárias.

## Instalação

```bash
# Instalar dependências
pnpm install

# Executar o projeto
pnpm dev
```

## Importação de Simulados

O sistema permite importar simulados a partir de arquivos JSON. Para isso:

1. Clique em "Importar Simulado via JSON"
2. Selecione um arquivo JSON no formato correto
3. Revise os dados na pré-visualização
4. Clique em "Confirmar Importação"

### Formato do JSON

O arquivo JSON deve seguir o formato do exemplo `simulado-example.json`. Os campos obrigatórios são:

- `title`: Título do simulado
- `subject`: Matéria/Assunto
- `difficulty: Dificuldade (easy, medium, hard, mixed)
- `timeLimit`: Tempo limite em minutos
- `questions`: Array de questões

Cada questão deve conter:

- `question`: Texto da questão
- `options`: Array de opções
- `correctAnswer`: Índice da resposta correta
- `difficulty`: Dificuldade da questão (easy, medium, hard)
