-- Girls' Education Party: analytics tables.
-- Run in the Supabase SQL editor. The browser uses the anon key, which can
-- only INSERT: nobody can read the data back from the site.

create table if not exists public.citizen_cards (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  gep_id text not null,
  name text not null check (char_length(name) <= 80),
  state text check (char_length(state) <= 40),
  card_color text,
  slogan text,
  has_photo boolean default false,
  has_signature boolean default false,
  session_id uuid
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 60),
  props jsonb default '{}'::jsonb,
  session_id uuid,
  path text
);

alter table public.citizen_cards enable row level security;
alter table public.events enable row level security;

create policy "anon can insert cards" on public.citizen_cards
  for insert to anon with check (true);
create policy "anon can insert events" on public.events
  for insert to anon with check (true);

-- Dashboard views. security_invoker keeps RLS on, so anon sees nothing.
create or replace view public.cards_per_day with (security_invoker = true) as
  select date_trunc('day', created_at) as day, count(*) as cards
  from public.citizen_cards group by 1 order by 1;

create or replace view public.cards_per_state with (security_invoker = true) as
  select coalesce(state, 'Not given') as state, count(*) as cards
  from public.citizen_cards group by 1 order by 2 desc;
