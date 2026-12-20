-- Kjør i Supabase: SQL Editor → New query → lim inn → Run
-- 1) Bytt ut e-postene under med deres egne (små bokstaver)

create table if not exists public.members (email text primary key);
insert into public.members (email) values
  ('din@epost.no'),
  ('samboer@epost.no')
on conflict do nothing;
alter table public.members enable row level security;  -- ingen policies = ingen kan lese lista fra appen

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email'));
$$;

create table if not exists public.items (
  id   text primary key,
  name text not null,
  cat  text not null default 'Annet',
  st   text not null default 'har' check (st in ('har','lite','tom')),
  t    bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.items enable row level security;

drop policy if exists "medlemmer har full tilgang" on public.items;
create policy "medlemmer har full tilgang" on public.items
  for all to authenticated using (public.is_member()) with check (public.is_member());

-- Sanntid, så endringer dukker opp på begge telefonene med en gang
alter table public.items replica identity full;
alter publication supabase_realtime add table public.items;
