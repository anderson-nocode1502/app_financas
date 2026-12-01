-- Transações financeiras com Row Level Security:
-- cada usuário só enxerga e altera os próprios registros.

create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  description text not null check (char_length(btrim(description)) between 1 and 120),
  amount      numeric(12, 2) not null check (amount > 0),
  date        date not null,
  type        text not null check (type in ('receita', 'despesa')),
  category    text not null check (
    category in (
      'Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde',
      'Educação', 'Salário', 'Freelance', 'Outros'
    )
  ),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index transactions_user_date_idx on public.transactions (user_id, date desc);

-- Mantém updated_at em dia
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

-- Permissões: visitantes anônimos não têm acesso algum
revoke all on public.transactions from anon, authenticated;
grant select, insert, update, delete on public.transactions to authenticated;

alter table public.transactions enable row level security;

create policy "Usuário lê as próprias transações"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Usuário cria as próprias transações"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Usuário atualiza as próprias transações"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Usuário exclui as próprias transações"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);
