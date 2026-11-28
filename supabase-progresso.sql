-- Rodado no projeto Supabase "Cacto UGC" (qpbqiclywkrxaxpejzxg) em 27/11/2026
-- Progresso de cada pessoa no app Cacto UGC (gotas, tarefas, closet...)
create table if not exists public.progresso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.progresso enable row level security;

grant select, insert, update on public.progresso to authenticated;
revoke all on public.progresso from anon;

-- Cada pessoa só enxerga e mexe no próprio progresso
create policy "ler o proprio progresso" on public.progresso
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar o proprio progresso" on public.progresso
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "atualizar o proprio progresso" on public.progresso
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
