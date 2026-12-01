@AGENTS.md

# Meu Financeiro

App de finanças pessoais (Next.js + Supabase). Visão geral e configuração no `README.md`.

- Interface e mensagens em português do Brasil.
- Antes de concluir uma alteração: `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`.
- Toda página, Server Action ou rota com dados do usuário chama `requireUser()`; o isolamento é garantido pelo RLS.
- Mudanças no banco entram como nova migração em `supabase/migrations/`.
- As categorias de `src/lib/categories.ts` devem bater com a constraint do SQL.
- Valores são somados em centavos (`src/lib/money.ts`).
