# Meu Financeiro

Web app de finanças pessoais: registre receitas e despesas, acompanhe o resumo
do mês, filtre os lançamentos e exporte em CSV.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
shadcn/ui · Recharts · Supabase (Auth + PostgreSQL + RLS) · Vercel

## Funcionalidades

- Landing page
- Cadastro e login com e-mail e senha, com rotas protegidas
- Dashboard do mês: Receita Total, Despesa Total, Saldo e gráfico de pizza por categoria
- Criar, editar e excluir transações
- Filtros por mês/ano e categoria, busca por descrição e paginação
- Exportação das transações filtradas em `.csv` (padrão do Excel em português)
- Layout responsivo
- Cada usuário acessa somente os próprios dados (Row Level Security)

## Como rodar

Requisitos: Node.js 22 ou superior e uma conta no [Supabase](https://supabase.com).

### 1. Instalar as dependências

```bash
npm install
```

### 2. Configurar o Supabase

1. Crie um projeto no painel do Supabase.
2. Abra o **SQL Editor**, cole o conteúdo de
   [`supabase/migrations/20261201000000_create_transactions.sql`](supabase/migrations/20261201000000_create_transactions.sql)
   e execute. Isso cria a tabela `transactions` e as políticas de segurança.
3. Em **Authentication > URL Configuration**:
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** adicione `http://localhost:3000/auth/callback`
4. Confirmação de e-mail (em **Authentication > Sign In / Providers > Email**):
   - Para testes ou aula, você pode desativar **Confirm email**: o cadastro já entra direto.
   - Para uso real, mantenha ativada e configure um servidor SMTP próprio, pois o
     envio padrão do Supabase é bastante limitado. O link de confirmação deve ser
     aberto no mesmo navegador usado no cadastro.

### 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha com os dados de
**Project Settings > API Keys**:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Use somente a chave **publishable** (ou a antiga `anon`). Nunca coloque a chave
`secret`/`service_role` no app: ela ignora o Row Level Security.

### 4. Iniciar

```bash
npm run dev
```

Acesse <http://localhost:3000>.

## Comandos

| Comando             | O que faz                                    |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                  |
| `npm run build`     | Build de produção                            |
| `npm start`         | Executa o build                              |
| `npm test`          | Testes das regras de negócio e do RLS        |
| `npm run typecheck` | Checagem de tipos                            |
| `npm run lint`      | ESLint                                       |

Os testes de RLS executam a migração real em um PostgreSQL embutido
([PGlite](https://pglite.dev)), sem precisar de Docker nem de um projeto Supabase.

## Deploy na Vercel

1. Envie o projeto para um repositório no GitHub.
2. Na [Vercel](https://vercel.com/new), importe o repositório.
3. Cadastre as duas variáveis de ambiente do passo 3 e faça o deploy.
4. No Supabase, em **Authentication > URL Configuration**, troque a **Site URL**
   pelo endereço da Vercel e adicione `https://seu-app.vercel.app/auth/callback`
   às **Redirect URLs**.

A partir daí, cada push na branch principal publica uma nova versão.

## Estrutura

```
src/
  app/
    page.tsx              Landing page
    (auth)/               Login, cadastro e ações de autenticação
    (app)/dashboard/      Resumo do mês e gráfico
    (app)/transacoes/     Lista, filtros, ações e exportação CSV
    auth/callback/        Confirmação de e-mail
  components/             Componentes da interface (ui/ = shadcn/ui)
  lib/                    Regras de negócio, validação e acesso ao Supabase
  proxy.ts                Renovação de sessão e proteção de rotas
supabase/migrations/      Esquema do banco e políticas RLS
tests/                    Testes automatizados
```

## Decisões de projeto

- **Categorias por tipo:** receitas usam Salário, Freelance e Outros; despesas usam
  as demais e Outros. Para mudar, edite `src/lib/categories.ts` (e a migração, se
  criar uma categoria nova).
- **Valores:** gravados como `numeric(12,2)` e somados em centavos.
- **Mês atual:** calculado no fuso `America/Sao_Paulo`.
