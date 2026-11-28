-- Rodado no projeto Supabase "Cacto UGC" (qpbqiclywkrxaxpejzxg)
-- Respostas da pesquisa cactougc.com.br/pesquisa.html. Qualquer pessoa pode RESPONDER; ninguém de fora consegue LER.
create table if not exists public.pesquisa (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  origem text,
  respostas jsonb not null
);

alter table public.pesquisa enable row level security;

revoke all on public.pesquisa from anon, authenticated;
grant insert on public.pesquisa to anon, authenticated;
grant select, insert, update, delete on public.pesquisa to service_role;

create policy "qualquer um responde" on public.pesquisa
  for insert to anon, authenticated
  with check (pg_column_size(respostas) < 8000 and (origem is null or length(origem) < 30));
