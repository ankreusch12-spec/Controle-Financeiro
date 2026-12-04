-- Assistente Financeiro: tabela única, cada linha pertence a uma usuária.
-- Rode uma vez no Supabase: SQL Editor > New query > cole tudo > Run.

create table if not exists public.registros (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  colecao       text not null check (colecao in ('dividas', 'gastos', 'historico', 'financas')),
  id            text not null check (char_length(id) between 1 and 100),
  dados         jsonb not null check (jsonb_typeof(dados) = 'object' and octet_length(dados::text) < 65536),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, colecao, id)
);

-- Ninguém sem login enxerga nada; com login, cada pessoa só vê e altera as próprias linhas.
alter table public.registros enable row level security;
alter table public.registros force row level security;

revoke all on public.registros from anon, public;
grant select, insert, update, delete on public.registros to authenticated;

drop policy if exists "ver as proprias"      on public.registros;
drop policy if exists "criar as proprias"    on public.registros;
drop policy if exists "alterar as proprias"  on public.registros;
drop policy if exists "apagar as proprias"   on public.registros;

create policy "ver as proprias"     on public.registros for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar as proprias"   on public.registros for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "alterar as proprias" on public.registros for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar as proprias"  on public.registros for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.registros_tocar() returns trigger
language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;

drop trigger if exists registros_tocar on public.registros;
create trigger registros_tocar before update on public.registros
for each row execute function public.registros_tocar();

-- Botão "Excluir minha conta": apaga o login da própria pessoa (e, em cascata, todos os registros dela).
create or replace function public.excluir_minha_conta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'sem login';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
revoke all on function public.registros_tocar() from public, anon, authenticated;
