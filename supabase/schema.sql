-- Girls' Education Party: campaign analytics.
--
-- Run this whole file once in the Supabase SQL editor (safe to re-run).
--
-- How access works:
--   * The site uses the project's publishable (anon) key. That key can only
--     INSERT rows into the three tables below; it can never read, change or
--     delete anything, so nobody can pull the data out through the site.
--   * You read the numbers in the Supabase dashboard (Table editor or SQL
--     editor), which runs as an admin and sees everything, including the
--     report_* views at the bottom.
--
-- Tables: visits, events, cards (membership cards), posters (campaign
-- posters). Reports: report_* views, with card_* and poster_* kept apart.
--
-- What is stored, and what isn't:
--   * Anonymous random ids for a browser (visitor) and a visit (session).
--     No IP address, no cookies, no fingerprinting.
--   * For membership cards: the name and state typed in, which the form tells
--     people we keep. For posters: only the position, never the name.
--   * Photos never leave the visitor's device and are never stored.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per visit (a browser tab session).
create table if not exists public.visits (
  session_id uuid primary key,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  is_returning boolean not null default false,
  landing_path text check (char_length(landing_path) <= 200),
  referrer_host text check (char_length(referrer_host) <= 120),
  utm_source text check (char_length(utm_source) <= 60),
  utm_medium text check (char_length(utm_medium) <= 60),
  utm_campaign text check (char_length(utm_campaign) <= 80),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  os text check (char_length(os) <= 20),
  browser text check (char_length(browser) <= 20),
  language text check (char_length(language) <= 20),
  timezone text check (char_length(timezone) <= 60),
  screen_width int check (screen_width between 0 and 10000)
);

-- Everything people do on the page, e.g. enter_party, section_view, save.
create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid,
  name text not null check (name ~ '^[a-z][a-z0-9_]{1,39}$'),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) <= 2000),
  path text check (char_length(path) <= 200)
);

-- Membership cards and campaign posters live in separate tables. Each row
-- is written once, the first time someone saves or shares it; every save and
-- share attempt is also an event (card_save, poster_share, ...).
create table if not exists public.cards (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid,
  first_action text not null check (first_action in ('save', 'share')),
  gep_id text check (char_length(gep_id) <= 20),
  name text check (char_length(name) <= 80),
  state text check (char_length(state) <= 40),
  card_color text check (char_length(card_color) <= 20),
  has_photo boolean not null default false,
  has_initials boolean not null default false
);

create table if not exists public.posters (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid,
  first_action text not null check (first_action in ('save', 'share')),
  position text check (char_length(position) <= 40),
  has_photo boolean not null default false,
  background_removed boolean not null default false
);

create index if not exists events_created_at_idx on public.events (created_at);
create index if not exists events_name_idx on public.events (name);
create index if not exists events_session_idx on public.events (session_id);
create index if not exists visits_created_at_idx on public.visits (created_at);
create index if not exists cards_created_at_idx on public.cards (created_at);
create index if not exists posters_created_at_idx on public.posters (created_at);

-- ---------------------------------------------------------------------------
-- Access: the site may insert, nothing else
-- ---------------------------------------------------------------------------

alter table public.visits enable row level security;
alter table public.events enable row level security;
alter table public.cards enable row level security;
alter table public.posters enable row level security;

revoke all on public.visits, public.events, public.cards, public.posters from anon, authenticated;
grant insert on public.visits, public.events, public.cards, public.posters to anon;

drop policy if exists "site can record visits" on public.visits;
create policy "site can record visits" on public.visits
  for insert to anon with check (created_at > now() - interval '5 minutes');

drop policy if exists "site can record events" on public.events;
create policy "site can record events" on public.events
  for insert to anon with check (created_at > now() - interval '5 minutes');

drop policy if exists "site can record cards" on public.cards;
create policy "site can record cards" on public.cards
  for insert to anon with check (created_at > now() - interval '5 minutes');

drop policy if exists "site can record posters" on public.posters;
create policy "site can record posters" on public.posters
  for insert to anon with check (created_at > now() - interval '5 minutes');

-- ---------------------------------------------------------------------------
-- Reports (read them in the dashboard; the site's key can't see them)
-- Times are bucketed in Lagos time.
-- ---------------------------------------------------------------------------

-- Rebuild the reports from scratch so re-running this file always works,
-- and clear out views from the earlier draft of this schema.
drop view if exists
  public.report_daily, public.report_funnel, public.report_sources,
  public.report_devices, public.report_sections, public.report_states,
  public.report_positions, public.report_creations, public.report_shares,
  public.report_cards, public.report_card_states, public.report_card_colours,
  public.report_card_shares, public.report_posters,
  public.report_poster_positions, public.report_poster_shares,
  public.report_background_removal, public.report_engagement,
  public.report_leave_button;

-- Headline numbers per day, with cards and posters kept apart.
create or replace view public.report_daily with (security_invoker = true) as
with v as (
  select (created_at at time zone 'Africa/Lagos')::date as day, visitor_id, is_returning
  from public.visits
),
e as (
  select (created_at at time zone 'Africa/Lagos')::date as day, name, session_id,
    props->>'result' as result
  from public.events
),
days as (
  select day from v union select day from e
)
select
  d.day,
  (select count(distinct visitor_id) from v where v.day = d.day) as visitors,
  (select count(*) from v where v.day = d.day) as visits,
  (select count(*) from v where v.day = d.day and is_returning) as returning_visits,
  (select count(distinct session_id) from e where e.day = d.day and name = 'enter_party') as entered,
  (select count(*) from public.cards c where (c.created_at at time zone 'Africa/Lagos')::date = d.day) as cards_made,
  (select count(*) from e where e.day = d.day and name = 'card_save' and result = 'saved') as card_saves,
  (select count(*) from e where e.day = d.day and name = 'card_share' and result in ('shared', 'link_copied')) as card_shares,
  (select count(*) from public.posters p where (p.created_at at time zone 'Africa/Lagos')::date = d.day) as posters_made,
  (select count(*) from e where e.day = d.day and name = 'poster_save' and result = 'saved') as poster_saves,
  (select count(*) from e where e.day = d.day and name = 'poster_share' and result in ('shared', 'link_copied')) as poster_shares
from days d
order by d.day desc;

-- How far visits get (all time). The last steps are split by cards and posters.
create or replace view public.report_funnel with (security_invoker = true) as
with s as (
  select
    v.session_id,
    bool_or(e.name = 'enter_party') as entered,
    bool_or(e.name = 'section_view' and e.props->>'section' = 'journey') as saw_journey,
    bool_or(e.name = 'section_view' and e.props->>'section' = 'citizen-card') as reached_builder,
    bool_or(e.name = 'card_builder_open') as opened_card,
    bool_or(e.name = 'card_save' and e.props->>'result' = 'saved') as saved_card,
    bool_or(e.name = 'card_share' and e.props->>'result' in ('shared', 'link_copied')) as shared_card,
    bool_or(e.name = 'poster_builder_open') as opened_poster,
    bool_or(e.name = 'poster_save' and e.props->>'result' = 'saved') as saved_poster,
    bool_or(e.name = 'poster_share' and e.props->>'result' in ('shared', 'link_copied')) as shared_poster
  from public.visits v
  left join public.events e on e.session_id = v.session_id
  group by v.session_id
),
steps as (
  select 1 as ord, 'Landed' as step, count(*) as visits from s
  union all select 2, 'Entered the party', count(*) filter (where entered) from s
  union all select 3, 'Reached the journey', count(*) filter (where saw_journey) from s
  union all select 4, 'Reached card section', count(*) filter (where reached_builder) from s
  union all select 5, 'Card: opened builder', count(*) filter (where opened_card) from s
  union all select 6, 'Card: saved', count(*) filter (where saved_card) from s
  union all select 7, 'Card: shared', count(*) filter (where shared_card) from s
  union all select 8, 'Poster: opened builder', count(*) filter (where opened_poster) from s
  union all select 9, 'Poster: saved', count(*) filter (where saved_poster) from s
  union all select 10, 'Poster: shared', count(*) filter (where shared_poster) from s
)
select step, visits,
  round(100.0 * visits / nullif((select visits from steps where ord = 1), 0), 1) as pct_of_landed
from steps
order by ord;

-- Where visits come from. Shares from the site come back tagged
-- utm_source=share with utm_medium card or poster.
create or replace view public.report_sources with (security_invoker = true) as
select
  coalesce(utm_source, referrer_host, 'Direct') as source,
  utm_medium as medium,
  utm_campaign as campaign,
  count(*) as visits,
  count(distinct visitor_id) as visitors
from public.visits
group by 1, 2, 3
order by visits desc;

-- Device, OS and browser mix.
create or replace view public.report_devices with (security_invoker = true) as
select device, os, browser, count(*) as visits
from public.visits
group by 1, 2, 3
order by visits desc;

-- How many visits reach each section.
create or replace view public.report_sections with (security_invoker = true) as
select props->>'section' as section, count(distinct session_id) as visits
from public.events
where name = 'section_view'
group by 1
order by visits desc;

-- ---- Membership cards ----

-- Totals for cards: made, saves, shares, photos, initials.
create or replace view public.report_cards with (security_invoker = true) as
select
  (select count(*) from public.events where name = 'card_builder_open') as builder_opens,
  (select count(*) from public.cards) as cards_made,
  (select count(*) from public.events where name = 'card_save' and props->>'result' = 'saved') as saves,
  (select count(*) from public.events where name = 'card_save' and props->>'result' = 'failed') as save_failures,
  (select count(*) from public.events where name = 'card_share' and props->>'result' in ('shared', 'link_copied')) as shares,
  (select count(*) from public.events where name = 'card_share' and props->>'result' = 'cancelled') as shares_cancelled,
  (select count(*) from public.cards where has_photo) as with_photo,
  (select count(*) from public.cards where has_initials) as with_initials,
  (select count(*) from public.visits where utm_source = 'share' and utm_medium = 'card') as visits_from_card_shares;

create or replace view public.report_card_states with (security_invoker = true) as
select coalesce(state, 'Not given') as state, count(*) as cards
from public.cards
group by 1
order by cards desc;

create or replace view public.report_card_colours with (security_invoker = true) as
select card_color, count(*) as cards
from public.cards
group by 1
order by cards desc;

create or replace view public.report_card_shares with (security_invoker = true) as
select props->>'method' as method, props->>'result' as result, count(*) as attempts
from public.events
where name = 'card_share'
group by 1, 2
order by attempts desc;

-- ---- Campaign posters ----

-- Totals for posters: made, saves, shares, photos, background removal.
create or replace view public.report_posters with (security_invoker = true) as
select
  (select count(*) from public.events where name = 'poster_builder_open') as builder_opens,
  (select count(*) from public.posters) as posters_made,
  (select count(*) from public.events where name = 'poster_save' and props->>'result' = 'saved') as saves,
  (select count(*) from public.events where name = 'poster_save' and props->>'result' = 'failed') as save_failures,
  (select count(*) from public.events where name = 'poster_share' and props->>'result' in ('shared', 'link_copied')) as shares,
  (select count(*) from public.events where name = 'poster_share' and props->>'result' = 'cancelled') as shares_cancelled,
  (select count(*) from public.posters where has_photo) as with_photo,
  (select count(*) from public.posters where background_removed) as background_removed,
  (select count(*) from public.visits where utm_source = 'share' and utm_medium = 'poster') as visits_from_poster_shares;

create or replace view public.report_poster_positions with (security_invoker = true) as
select initcap(trim(position)) as position, count(*) as posters
from public.posters
where coalesce(trim(position), '') <> ''
group by 1
order by posters desc;

create or replace view public.report_poster_shares with (security_invoker = true) as
select props->>'method' as method, props->>'result' as result, count(*) as attempts
from public.events
where name = 'poster_share'
group by 1, 2
order by attempts desc;

-- Background removal on poster photos: success rate and speed.
create or replace view public.report_background_removal with (security_invoker = true) as
select
  count(*) as attempts,
  count(*) filter (where (props->>'ok')::boolean) as succeeded,
  round(100.0 * count(*) filter (where (props->>'ok')::boolean) / nullif(count(*), 0), 1) as success_pct,
  percentile_cont(0.5) within group (order by (props->>'ms')::int) as median_ms
from public.events
where name = 'poster_background_removal';

-- ---- Whole site ----

-- Time actually spent on the page (tab visible), per visit.
create or replace view public.report_engagement with (security_invoker = true) as
select
  count(*) as visits_measured,
  percentile_cont(0.5) within group (order by (props->>'seconds')::int) as median_seconds,
  round(avg((props->>'seconds')::int)) as avg_seconds,
  round(avg((props->>'max_scroll')::int)) as avg_max_scroll_pct
from (
  select distinct on (session_id) session_id, props
  from public.events
  where name = 'page_exit'
  order by session_id, created_at desc
) last_exit;

-- Hero fun: how often people catch the Leave button, and how long they chase it.
create or replace view public.report_leave_button with (security_invoker = true) as
select count(*) as caught, round(avg((props->>'dodges')::int), 1) as avg_dodges
from public.events
where name = 'leave_caught';

-- Supabase gives the site's key access to new views by default; take it
-- back so reports are only readable from the dashboard.
revoke all on
  public.report_daily, public.report_funnel, public.report_sources,
  public.report_devices, public.report_sections,
  public.report_cards, public.report_card_states, public.report_card_colours,
  public.report_card_shares, public.report_posters,
  public.report_poster_positions, public.report_poster_shares,
  public.report_background_removal, public.report_engagement,
  public.report_leave_button
from anon, authenticated;

-- Tables from earlier drafts. Drop them once you're sure they're empty:
-- drop table if exists public.citizen_cards;
-- drop table if exists public.creations;
