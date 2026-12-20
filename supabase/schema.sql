-- Matlageret: kjør i Supabase SQL Editor
-- Tilgang: alle innloggede brukere. Legg inn brukere manuelt og slå AV "Allow new users to sign up".
create table if not exists public.items (
  id text primary key,
  name text not null,
  cat text not null default 'Annet',
  st text not null default 'har' check (st in ('har','lite','tom')),
  t bigint not null default 0
);
alter table public.items enable row level security;
grant select, insert, update, delete on public.items to authenticated;
drop policy if exists "innlogget" on public.items;
create policy "innlogget" on public.items for all to authenticated using (true) with check (true);
create or replace function public.is_member() returns boolean language sql stable as $$ select auth.role() = 'authenticated' $$;
alter table public.items replica identity full;
alter publication supabase_realtime add table public.items;
