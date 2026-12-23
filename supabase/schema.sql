-- TTSC Takım: database tables and access rules for Supabase (Postgres).
-- Run once in the Supabase SQL editor. Every rule here mirrors js/store.js:
--   * only invited people get in (invites table); everyone else stays 'pending' and sees nothing
--   * coach <-> player notes and self ratings: only that player and the coaches
--   * board chat, members, fees, clubhouse: only board and admin
--   * roles can only be changed by an admin

-- ---------- people ----------
create table if not exists public.invites (
  email text primary key,
  role text not null default 'player' check (role in ('member', 'player', 'coach', 'board', 'admin')),
  name text not null,
  num int, pos text check (pos in ('TW', 'AB', 'MF', 'ST')), lang text not null default 'de',
  created_at timestamptz not null default now()
);

-- player-coach: a coach (or board member) who also plays has plays = true
alter table public.invites add column if not exists plays boolean not null default false;
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text not null default 'pending' check (role in ('pending', 'member', 'player', 'coach', 'board', 'admin')),
  num int, pos text check (pos in ('TW', 'AB', 'MF', 'ST')),
  lang text not null default 'de' check (lang in ('tr', 'de', 'en', 'fr')),
  title text,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists plays boolean not null default false;
-- tables made before the 'member' role existed: widen their role checks
alter table public.invites  drop constraint if exists invites_role_check;
alter table public.invites  add constraint invites_role_check check (role in ('member', 'player', 'coach', 'board', 'admin'));
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('pending', 'member', 'player', 'coach', 'board', 'admin'));

-- role of the signed-in person (security definer so policies can call it without recursion)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as
$$ select coalesce((select role from public.profiles where id = auth.uid()), 'none') $$;

create or replace function public.is_member() returns boolean language sql stable as $$ select public.my_role() in ('player', 'coach', 'board', 'admin') $$;
-- the whole club: the team plus 'member' (club members outside the team: matches, stats, games, club info; no chat, no availability, no replies)
create or replace function public.is_club()   returns boolean language sql stable as $$ select public.my_role() in ('member', 'player', 'coach', 'board', 'admin') $$;
create or replace function public.is_staff()  returns boolean language sql stable as $$ select public.my_role() in ('coach', 'board', 'admin') $$;
create or replace function public.is_coach()  returns boolean language sql stable as $$ select public.my_role() = 'coach' $$;
create or replace function public.is_board()  returns boolean language sql stable as $$ select public.my_role() in ('board', 'admin') $$;
create or replace function public.is_admin()  returns boolean language sql stable as $$ select public.my_role() = 'admin' $$;

-- new login: take name/role from the invite, otherwise 'pending'
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv public.invites;
begin
  select * into inv from public.invites where lower(email) = lower(new.email);
  insert into public.profiles (id, name, role, num, pos, lang, plays)
  values (new.id, coalesce(inv.name, split_part(new.email, '@', 1)), coalesce(inv.role, 'pending'), inv.num, inv.pos, coalesce(inv.lang, 'de'), coalesce(inv.plays, false));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- nobody but an admin may change a role
create or replace function public.guard_role() returns trigger language plpgsql as $$
begin
  if (new.role is distinct from old.role or new.plays is distinct from old.plays) and not public.is_admin() then raise exception 'only admins change roles'; end if;
  return new;
end $$;
drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role before update on public.profiles for each row execute function public.guard_role();

create table if not exists public.availability (
  player_id uuid primary key references public.profiles on delete cascade,
  status text not null default 'fit' check (status in ('fit', 'limited', 'injured')),
  updated_at timestamptz not null default now()
);

-- ---------- calendar ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('training', 'match', 'event')),
  title text, opponent text, home boolean,
  date date not null, time time not null, place text, note text,
  result_us int, result_them int,
  created_by uuid references public.profiles, created_at timestamptz not null default now()
);
alter table public.events add column if not exists fb_id text unique;
alter table public.events add column if not exists live jsonb;  -- live score from the fussball.de ticker (written by the notify function)  -- match id on fussball.de (filled by the daily import)
create table if not exists public.rsvps (
  event_id uuid references public.events on delete cascade,
  player_id uuid references public.profiles on delete cascade,
  status text not null check (status in ('yes', 'no')),
  reason text check (reason in ('work', 'school', 'sick', 'injured', 'family', 'travel', 'other')),
  text text, updated_at timestamptz not null default now(),
  primary key (event_id, player_id)
);
create table if not exists public.attendance (
  event_id uuid references public.events on delete cascade,
  player_id uuid references public.profiles on delete cascade,
  present boolean not null,
  primary key (event_id, player_id)
);
create table if not exists public.match_stats (
  event_id uuid references public.events on delete cascade,
  player_id uuid references public.profiles on delete cascade,
  minutes int not null default 0, goals int not null default 0, assists int not null default 0,
  yellow int not null default 0, red int not null default 0,
  primary key (event_id, player_id)
);

-- ---------- private development notes ----------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('coach', 'toCoach')),
  from_id uuid not null references public.profiles on delete cascade,
  to_id uuid references public.profiles on delete cascade,      -- the player for 'coach' notes, null for 'toCoach'
  event_id uuid references public.events on delete set null,
  good text[] not null default '{}', improve text[] not null default '{}', tags text[] not null default '{}',
  text text, text_lang text, translations jsonb not null default '{}',  -- filled by the translation step later
  created_at timestamptz not null default now()
);
create table if not exists public.self_ratings (
  player_id uuid references public.profiles on delete cascade,
  event_id uuid references public.events on delete cascade,
  rating int not null check (rating between 1 and 5),
  good text[] not null default '{}', improve text[] not null default '{}', text text,
  created_at timestamptz not null default now(),
  primary key (player_id, event_id)
);

-- ---------- chat ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('team', 'board')),
  from_id uuid not null references public.profiles on delete cascade,
  text text not null check (length(text) between 1 and 2000),
  text_lang text, translations jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists messages_channel_time on public.messages (channel, created_at);

-- ---------- board: members, fees, clubhouse ----------
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null, type text not null check (type in ('active', 'passive', 'support')),
  since int, user_id uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.fees (
  member_id uuid references public.members on delete cascade, year int not null, paid_on date,
  primary key (member_id, year)
);
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  title text not null, date date not null, time time, who text, note text,
  created_by uuid references public.profiles, created_at timestamptz not null default now()
);
create table if not exists public.repairs (
  id uuid primary key default gen_random_uuid(),
  title text not null, text text, status text not null default 'open' check (status in ('open', 'doing', 'done')),
  reported_by uuid references public.profiles, created_at timestamptz not null default now(), updated_at timestamptz
);

-- ---------- season statistics taken from fussball.de (per player name) ----------
-- Filled by the board (SQL editor); visible only to signed-in team members, never public.
create table if not exists public.season_stats (
  season text not null, name text not null,
  apps int not null default 0, minutes int not null default 0, goals int not null default 0,
  source text, updated_on date not null default current_date,
  primary key (season, name)
);

-- ---------- club logos (copied from fussball.de by the daily import, used in match graphics) ----------
create table if not exists public.club_logos (name text primary key, png text not null, updated_on date not null default current_date);

-- ---------- football-intelligence games (Omuz, Son Kare, Kör Nokta, Taktik "Sen karar ver") ----------
-- one row per finished game; seen only by the player and the coaches (like self ratings)
create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null default auth.uid() references public.profiles on delete cascade,
  game text not null check (game in ('omuz', 'sonkare', 'kornokta', 'taktik-karar')),
  level text check (level in ('easy', 'medium', 'hard')),
  score int not null default 0 check (score between 0 and 100000),
  accuracy int not null check (accuracy between 0 and 100),
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists game_results_player on public.game_results (player_id, created_at desc);

-- ---------- push notifications ----------
-- one row per phone/browser that allowed notifications
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references public.profiles on delete cascade,
  p256dh text not null, auth text not null,
  created_at timestamptz not null default now()
);
-- public settings the app reads (e.g. the VAPID public key)
create table if not exists public.app_config (key text primary key, value text not null);
-- secrets for the database itself; this schema is not reachable through the API
create schema if not exists private;
create table if not exists private.app_secrets (key text primary key, value text not null);
revoke all on schema private from public;

-- ---------- access rules ----------
alter table public.invites      enable row level security;
alter table public.profiles     enable row level security;
alter table public.availability enable row level security;
alter table public.events       enable row level security;
alter table public.rsvps        enable row level security;
alter table public.attendance   enable row level security;
alter table public.match_stats  enable row level security;
alter table public.notes        enable row level security;
alter table public.self_ratings enable row level security;
alter table public.messages     enable row level security;
alter table public.members      enable row level security;
alter table public.fees         enable row level security;
alter table public.bookings     enable row level security;
alter table public.repairs      enable row level security;
alter table public.season_stats enable row level security;
alter table public.push_subs    enable row level security;
alter table public.club_logos   enable row level security;
alter table public.app_config   enable row level security;
alter table public.game_results enable row level security;

drop policy if exists invites_admin on public.invites;
create policy invites_admin on public.invites for all using (public.is_admin()) with check (public.is_admin());
-- coaches and board may invite players (adding a player = inviting their email)
drop policy if exists invites_staff_read on public.invites;
create policy invites_staff_read on public.invites for select using (public.is_staff());
drop policy if exists invites_staff_add on public.invites;
create policy invites_staff_add on public.invites for insert with check (public.is_staff() and role = 'player');

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (public.is_member() or id = auth.uid());
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists profiles_admin on public.profiles;
create policy profiles_admin on public.profiles for update using (public.is_admin());

drop policy if exists avail_read on public.availability;
create policy avail_read on public.availability for select using (public.is_member());
drop policy if exists avail_own on public.availability;
create policy avail_own on public.availability for all using (player_id = auth.uid() or public.is_coach()) with check (player_id = auth.uid() or public.is_coach());

drop policy if exists events_read on public.events;
create policy events_read on public.events for select using (public.is_club());
drop policy if exists events_write on public.events;
create policy events_write on public.events for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists rsvps_read on public.rsvps;
create policy rsvps_read on public.rsvps for select using (public.is_member());
drop policy if exists rsvps_own on public.rsvps;
create policy rsvps_own on public.rsvps for all using (player_id = auth.uid()) with check (player_id = auth.uid() and public.is_member());

drop policy if exists att_read on public.attendance;
create policy att_read on public.attendance for select using (public.is_member());
drop policy if exists att_coach on public.attendance;
create policy att_coach on public.attendance for all using (public.is_coach()) with check (public.is_coach());
drop policy if exists stats_read on public.match_stats;
create policy stats_read on public.match_stats for select using (public.is_member());
drop policy if exists stats_coach on public.match_stats;
create policy stats_coach on public.match_stats for all using (public.is_coach()) with check (public.is_coach());

-- notes: the board never sees them
drop policy if exists notes_read on public.notes;
create policy notes_read on public.notes for select using (
  (kind = 'coach'   and (to_id = auth.uid() or public.is_coach())) or
  (kind = 'toCoach' and (from_id = auth.uid() or public.is_coach())));
drop policy if exists notes_write_coach on public.notes;
create policy notes_write_coach on public.notes for insert with check (kind = 'coach' and from_id = auth.uid() and public.is_coach());
drop policy if exists notes_write_player on public.notes;
create policy notes_write_player on public.notes for insert with check (kind = 'toCoach' and from_id = auth.uid() and public.my_role() = 'player' and to_id is null);

drop policy if exists self_read on public.self_ratings;
create policy self_read on public.self_ratings for select using (player_id = auth.uid() or public.is_coach());
drop policy if exists self_own on public.self_ratings;
create policy self_own on public.self_ratings for all using (player_id = auth.uid()) with check (player_id = auth.uid() and (public.my_role() = 'player' or (select plays from public.profiles where id = auth.uid())));

drop policy if exists msg_read on public.messages;
create policy msg_read on public.messages for select using ((channel = 'team' and public.is_member()) or (channel = 'board' and public.is_board()));
drop policy if exists msg_write on public.messages;
create policy msg_write on public.messages for insert with check (from_id = auth.uid() and ((channel = 'team' and public.is_member()) or (channel = 'board' and public.is_board())));
drop policy if exists msg_delete_own on public.messages;
create policy msg_delete_own on public.messages for delete using (from_id = auth.uid() or public.is_admin());

drop policy if exists members_board on public.members;
create policy members_board on public.members for all using (public.is_board()) with check (public.is_board());
drop policy if exists fees_board on public.fees;
create policy fees_board on public.fees for all using (public.is_board()) with check (public.is_board());
drop policy if exists bookings_board on public.bookings;
create policy bookings_board on public.bookings for all using (public.is_board()) with check (public.is_board());
drop policy if exists logos_read on public.club_logos;
create policy logos_read on public.club_logos for select using (public.is_club());
drop policy if exists push_own on public.push_subs;
create policy push_own on public.push_subs for all using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_club());
drop policy if exists config_read on public.app_config;
create policy config_read on public.app_config for select using (auth.uid() is not null);
-- the admin keeps the list of his own added games (links he tests first, then opens to everyone)
drop policy if exists config_admin_games on public.app_config;
create policy config_admin_games on public.app_config for all using (public.is_admin() and key in ('extra_games', 'awards', 'club_posters')) with check (public.is_admin() and key in ('extra_games', 'awards', 'club_posters'));

-- which game was opened by whom and when (any game); only the admin and the person see it
create table if not exists public.game_plays (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  game text not null check (length(game) between 1 and 40),
  at timestamptz not null default now()
);
alter table public.game_plays enable row level security;
drop policy if exists plays_read on public.game_plays;
create policy plays_read on public.game_plays for select using (player_id = auth.uid() or public.is_admin());
drop policy if exists plays_own on public.game_plays;
create policy plays_own on public.game_plays for insert with check (player_id = auth.uid() and public.is_club());
drop policy if exists season_read on public.season_stats;
create policy season_read on public.season_stats for select using (public.is_club());
drop policy if exists season_board on public.season_stats;
create policy season_board on public.season_stats for all using (public.is_board()) with check (public.is_board());
drop policy if exists games_read on public.game_results;
create policy games_read on public.game_results for select using (player_id = auth.uid() or public.is_coach() or public.is_admin());
drop policy if exists games_own on public.game_results;
create policy games_own on public.game_results for insert with check (player_id = auth.uid() and public.is_club());
drop policy if exists games_delete_own on public.game_results;
create policy games_delete_own on public.game_results for delete using (player_id = auth.uid());
drop policy if exists repairs_board on public.repairs;
create policy repairs_board on public.repairs for all using (public.is_board()) with check (public.is_board());

-- live updates for the chat and the calendar
do $$ begin
  alter publication supabase_realtime add table public.messages, public.rsvps, public.events, public.notes;
exception when duplicate_object then null; end $$;

-- the app needs read access for signed-in users
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- tell the API layer about new tables and columns right away
-- ---------- player ratings after a match ----------
-- Everyone in the club rates the players who played (1–10). Open from 100 minutes after kick-off (or once the
-- score is in) until three days after kick-off. Then the best average is player of the match; ties are broken by
-- goals, assists, minutes, then fewer cards (red counts double). Single ratings: only the rater, coaches and admin.
create table if not exists public.match_ratings (
  event_id uuid not null references public.events (id) on delete cascade,
  rater_id uuid not null references public.profiles (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (event_id, rater_id, player_id)
);
alter table public.match_ratings enable row level security;

create or replace function public.kickoff(e public.events) returns timestamptz language sql stable as $$
  select (e.date + coalesce(e.time, time '15:00'))::timestamp at time zone 'Europe/Berlin' $$;
create or replace function public.rating_open(eid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from events e where e.id = eid and e.type = 'match'
    and (now() >= public.kickoff(e) + interval '100 minutes' or e.result_us is not null)
    and now() < public.kickoff(e) + interval '3 days') $$;

-- reads profiles past their row security: a club member may not see the team's profiles but may rate the players
create or replace function public.plays_football(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles p where p.id = pid and (p.role = 'player' or p.plays)) $$;
drop policy if exists ratings_read on public.match_ratings;
create policy ratings_read on public.match_ratings for select using (rater_id = auth.uid() or public.is_coach() or public.is_admin());
drop policy if exists ratings_add on public.match_ratings;
create policy ratings_add on public.match_ratings for insert with check (
  rater_id = auth.uid() and public.is_club() and public.rating_open(event_id)
  and public.plays_football(player_id));
drop policy if exists ratings_change on public.match_ratings;
create policy ratings_change on public.match_ratings for update using (rater_id = auth.uid() and public.rating_open(event_id))
  with check (rater_id = auth.uid() and public.rating_open(event_id));

-- who can be rated: who played (coach's match report), else who said yes, else everyone who plays
create or replace function public.rating_candidates(eid uuid) returns table (player_id uuid, name text, num int)
language sql stable security definer set search_path = public as $$
  with st as (select ms.player_id from match_stats ms where ms.event_id = eid and ms.minutes > 0),
       rs as (select r.player_id from rsvps r where r.event_id = eid and r.status = 'yes')
  select p.id, p.name, p.num from profiles p
  where public.is_club() and (p.role = 'player' or p.plays)
    and case when exists (select 1 from st) then p.id in (select player_id from st)
             when exists (select 1 from rs) then p.id in (select player_id from rs)
             else true end
  order by p.num $$;

-- for everyone in the club: how many rated, and once closed the player(s) of the match and my own average (from 3 ratings)
create or replace function public.rating_summary()
returns table (event_id uuid, raters int, closed boolean, motm uuid, motm_name text, motm_avg numeric, my_avg numeric)
language sql stable security definer set search_path = public as $$
  with ev as (select e.id, now() >= public.kickoff(e) + interval '3 days' as closed from events e
              where e.type = 'match' and exists (select 1 from match_ratings r where r.event_id = e.id)),
  a as (select r.event_id, r.player_id, avg(r.rating) av, count(*) n from match_ratings r group by 1, 2),
  w as (select a.*, rank() over (partition by a.event_id order by round(a.av, 2) desc, coalesce(ms.goals, 0) desc, coalesce(ms.assists, 0) desc,
          coalesce(ms.minutes, 0) desc, coalesce(ms.yellow, 0) + 2 * coalesce(ms.red, 0) asc) rk
        from a left join match_stats ms on ms.event_id = a.event_id and ms.player_id = a.player_id)
  select ev.id, (select count(distinct r.rater_id)::int from match_ratings r where r.event_id = ev.id), ev.closed,
         w.player_id, p.name, round(w.av, 1),
         case when ev.closed then (select round(x.av, 1) from a x where x.event_id = ev.id and x.player_id = auth.uid() and x.n >= 3) end
  from ev left join w on w.event_id = ev.id and w.rk = 1 and ev.closed
          left join profiles p on p.id = w.player_id
  where public.is_club() $$;
revoke execute on function public.rating_summary() from anon;
revoke execute on function public.rating_candidates(uuid) from anon;

-- ---------- coach's tasks ----------
-- The coach (or admin) gives tasks to every player or to chosen ones, at any time: done/not done, or an amount
-- towards a target (e.g. 15 km). A player sees only his own tasks and answers; coaches and the admin see all.
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 80),
  body text check (length(body) <= 500),
  unit text check (length(unit) <= 12),
  target numeric check (target > 0),
  due date,
  players uuid[],                -- null = every player
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.task_done (
  task_id uuid not null references public.tasks (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric check (amount >= 0),
  note text check (length(note) <= 300),
  done_at timestamptz not null default now(),
  primary key (task_id, player_id)
);
alter table public.tasks enable row level security;
alter table public.task_done enable row level security;
drop policy if exists tasks_read on public.tasks;
create policy tasks_read on public.tasks for select using (public.is_coach() or public.is_admin()
  or (public.plays_football(auth.uid()) and (players is null or auth.uid() = any (players))));
drop policy if exists tasks_write on public.tasks;
create policy tasks_write on public.tasks for all using (public.is_coach() or public.is_admin()) with check (public.is_coach() or public.is_admin());
drop policy if exists task_done_read on public.task_done;
create policy task_done_read on public.task_done for select using (player_id = auth.uid() or public.is_coach() or public.is_admin());
drop policy if exists task_done_own on public.task_done;
create policy task_done_own on public.task_done for all using (player_id = auth.uid())
  with check (player_id = auth.uid() and public.plays_football(auth.uid())
    and exists (select 1 from public.tasks t where t.id = task_id and (t.players is null or auth.uid() = any (t.players))));

-- ---------- stories ----------
-- Photos for the club only, 24 hours. The picture is in the private storage bucket 'stories' under <user id>/<file>;
-- the app shows it through short-lived signed links. Expired stories are removed every hour by the notify function.
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null default '',
  path text not null check (path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'),
  caption text check (length(caption) <= 200),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create table if not exists public.story_views (
  story_id uuid not null references public.stories (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null default '', at timestamptz not null default now(),
  primary key (story_id, user_id)
);
create table if not exists public.story_reactions (
  story_id uuid not null references public.stories (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null default '', emoji text not null check (emoji in ('⚽', '🔥', '👏', '😂', '❤️')), at timestamptz not null default now(),
  primary key (story_id, user_id)
);
create table if not exists public.story_reports (
  story_id uuid not null references public.stories (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (story_id, user_id)
);
-- club stories (see 'club account and club album' below)
create or replace function public.can_post_club() returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from app_config c where c.key = 'club_posters' and c.value::jsonb ? auth.uid()::text) $$;
alter table public.stories add column if not exists club boolean not null default false;
alter table public.stories enable row level security;
alter table public.story_views enable row level security;
alter table public.story_reactions enable row level security;
alter table public.story_reports enable row level security;
-- the person's name is copied on (club members cannot read profiles)
create or replace function public.story_name() returns trigger language plpgsql security definer set search_path = public as $$
begin new.user_id := auth.uid(); select p.name into new.name from profiles p where p.id = new.user_id; new.name := coalesce(new.name, ''); return new; end $$;
drop trigger if exists stories_name on public.stories;
create trigger stories_name before insert on public.stories for each row execute function public.story_name();
drop trigger if exists story_views_name on public.story_views;
create trigger story_views_name before insert on public.story_views for each row execute function public.story_name();
drop trigger if exists story_reactions_name on public.story_reactions;
create trigger story_reactions_name before insert or update on public.story_reactions for each row execute function public.story_name();
create or replace function public.story_owner(sid uuid) returns uuid language sql stable security definer set search_path = public as $$
  select user_id from stories where id = sid $$;
drop policy if exists stories_read on public.stories;
create policy stories_read on public.stories for select using (public.is_club() and expires_at > now());
drop policy if exists stories_add on public.stories;
create policy stories_add on public.stories for insert with check (public.is_club() and split_part(path, '/', 1) = auth.uid()::text and (not club or public.can_post_club()));
drop policy if exists stories_delete on public.stories;
create policy stories_delete on public.stories for delete using (user_id = auth.uid() or public.is_admin());
-- views and reactions: the author sees them for his story, everyone sees his own
drop policy if exists story_views_read on public.story_views;
create policy story_views_read on public.story_views for select using (user_id = auth.uid() or public.story_owner(story_id) = auth.uid());
drop policy if exists story_views_add on public.story_views;
create policy story_views_add on public.story_views for insert with check (public.is_club() and user_id = auth.uid());
drop policy if exists story_reactions_read on public.story_reactions;
create policy story_reactions_read on public.story_reactions for select using (user_id = auth.uid() or public.story_owner(story_id) = auth.uid());
drop policy if exists story_reactions_own on public.story_reactions;
create policy story_reactions_own on public.story_reactions for all using (user_id = auth.uid()) with check (public.is_club() and user_id = auth.uid());
-- reports: anyone in the club can report a story once; only the admin reads them
drop policy if exists story_reports_read on public.story_reports;
create policy story_reports_read on public.story_reports for select using (public.is_admin() or user_id = auth.uid());
drop policy if exists story_reports_add on public.story_reports;
create policy story_reports_add on public.story_reports for insert with check (public.is_club() and user_id = auth.uid());
-- the private bucket (only where Supabase storage exists, not in the local test database)
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('stories', 'stories', false, 3000000, array['image/jpeg'])
      on conflict (id) do update set public = false, file_size_limit = 3000000, allowed_mime_types = array['image/jpeg'];
    drop policy if exists stories_obj_read on storage.objects;
    create policy stories_obj_read on storage.objects for select to authenticated using (bucket_id = 'stories' and public.is_club());
    drop policy if exists stories_obj_add on storage.objects;
    create policy stories_obj_add on storage.objects for insert to authenticated with check (bucket_id = 'stories' and public.is_club() and (storage.foldername(name))[1] = auth.uid()::text);
    drop policy if exists stories_obj_delete on storage.objects;
    create policy stories_obj_delete on storage.objects for delete to authenticated using (bucket_id = 'stories' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
  end if;
end $$;

-- ---------- profile photos ----------
-- Optional; the picture is in the private 'stories' bucket under the person's folder (avatar-<id>.jpg).
-- The whole club sees them through short-lived links. Anyone can remove their own at any time.
create table if not exists public.avatars (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  path text not null check (path ~ '^[0-9a-f-]{36}/avatar-[0-9a-f-]{36}\.jpg$'),
  updated_at timestamptz not null default now()
);
alter table public.avatars enable row level security;
drop policy if exists avatars_read on public.avatars;
create policy avatars_read on public.avatars for select using (public.is_club());
drop policy if exists avatars_own on public.avatars;
create policy avatars_own on public.avatars for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() and public.is_club() and split_part(path, '/', 1) = auth.uid()::text);

-- ---------- Düello progress (level, career, stat points, look). Seen by the club, only the owner writes ----------
create table if not exists public.duel (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  xp integer not null default 0 check (xp >= 0 and xp < 100000000),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 4000),
  updated_at timestamptz not null default now()
);
alter table public.duel enable row level security;
drop policy if exists duel_read on public.duel;
create policy duel_read on public.duel for select using (public.is_club());
drop policy if exists duel_own on public.duel;
create policy duel_own on public.duel for all using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_club());

-- ---------- club account and club album ----------
-- The admin and the people he names (app_config 'club_posters' = JSON list of user ids) post as the club:
-- club stories show the crest and the club's name, and every club story is also kept in the club album
-- (no 24-hour limit). The album feeds the presentation maker. Only club members see it.
create table if not exists public.album (
  id uuid primary key default gen_random_uuid(),
  path text not null check (path ~ '^[0-9a-f-]{36}/album-[0-9a-f-]{36}\.jpg$'),
  caption text check (length(caption) <= 200),
  day date not null default current_date,
  by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.album enable row level security;
drop policy if exists album_read on public.album;
create policy album_read on public.album for select using (public.is_club());
drop policy if exists album_add on public.album;
create policy album_add on public.album for insert with check (public.can_post_club() and split_part(path, '/', 1) = auth.uid()::text);
drop policy if exists album_delete on public.album;
create policy album_delete on public.album for delete using (public.is_admin() or by = auth.uid());

-- ---------- home slides (the admin's own: fanshop, press, news) ----------
-- Shown in the sliding part of the home screen next to the app's own slides. The picture is in the private
-- 'stories' bucket under the admin's folder (slide-<id>.jpg), so stories' hourly cleanup never touches it.
create table if not exists public.slides (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 80),
  sub text check (length(sub) <= 140),
  link text check (link ~ '^(https://|#/)'),
  path text check (path ~ '^[0-9a-f-]{36}/slide-[0-9a-f-]{36}\.jpg$'),
  until date,
  created_at timestamptz not null default now()
);
alter table public.slides enable row level security;
drop policy if exists slides_read on public.slides;
create policy slides_read on public.slides for select using (public.is_club() and (until is null or until >= current_date));
drop policy if exists slides_admin on public.slides;
create policy slides_admin on public.slides for all using (public.is_admin()) with check (public.is_admin());

-- ---------- badges ----------
-- Earned once and kept. The app works out what someone has earned from data they can see and saves it for them;
-- the whole club sees everyone's badges.
create table if not exists public.badges (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9_]{2,20}$'),
  at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.badges enable row level security;
grant select, insert on public.badges to authenticated;
drop policy if exists badges_read on public.badges;
create policy badges_read on public.badges for select using (public.is_club());
drop policy if exists badges_own on public.badges;
create policy badges_own on public.badges for insert with check (user_id = auth.uid() and public.is_club());

-- ---------- football-IQ league ----------
-- Weekly table (Monday to Sunday, Buchen time) for the whole club: per game the best result of the week counts,
-- accuracy × level (easy 1, medium 1.25, hard 1.5). Only names and points are shown, single results stay private.
create or replace function public.iq_board(d date) returns table (player_id uuid, name text, points int, games int, plays int)
language sql stable security definer set search_path = public as $$
  with r as (select g.player_id, g.game, max(g.accuracy * case g.level when 'hard' then 1.5 when 'medium' then 1.25 else 1 end) best, count(*) n
             from game_results g where (g.created_at at time zone 'Europe/Berlin')::date between d and d + 6 group by 1, 2)
  select r.player_id, p.name, round(sum(r.best))::int, count(*)::int, sum(r.n)::int
  from r join profiles p on p.id = r.player_id
  group by r.player_id, p.name order by 3 desc, 5 asc limit 50 $$;
revoke execute on function public.iq_board(date) from public, anon, authenticated;
create or replace function public.iq_week_board(d date) returns table (player_id uuid, name text, points int, games int, plays int)
language sql stable security definer set search_path = public as $$
  select * from public.iq_board(d) where public.is_club() $$;
revoke execute on function public.iq_week_board(date) from anon;

-- ---------- score prediction game (Tippspiel) ----------
-- Everyone in the club predicts TTSC matches until kick-off; others' tips show from kick-off on.
-- Points: exact 4, right goal difference 3, right outcome 2 (doubled with a joker; 3 jokers per season, July–June).
-- Bonus questions per season (set by board/admin), answered until they close, scored once the answer is set.
create table if not exists public.predictions (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text,
  us smallint not null check (us between 0 and 30),
  them smallint not null check (them between 0 and 30),
  joker boolean not null default false,
  at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create table if not exists public.bonus_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null check (length(question) between 3 and 200),
  choices text[],                -- null = free answer (number or text)
  points int not null default 5 check (points between 1 and 50),
  closes timestamptz not null,
  answer text,                   -- set by board/admin when known
  created_at timestamptz not null default now()
);
create table if not exists public.bonus_answers (
  question_id uuid not null references public.bonus_questions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text,
  answer text not null check (length(answer) between 1 and 80),
  at timestamptz not null default now(),
  primary key (question_id, user_id)
);
alter table public.predictions enable row level security;
alter table public.bonus_questions enable row level security;
alter table public.bonus_answers enable row level security;

-- the tipper's name goes with the tip, so the table works for club members who cannot read the team's profiles
create or replace function public.tip_name() returns trigger language plpgsql security definer set search_path = public as $$
begin new.name := (select name from profiles where id = new.user_id); return new; end $$;
drop trigger if exists predictions_name on public.predictions;
create trigger predictions_name before insert or update on public.predictions for each row execute function public.tip_name();
drop trigger if exists bonus_answers_name on public.bonus_answers;
create trigger bonus_answers_name before insert or update on public.bonus_answers for each row execute function public.tip_name();

create or replace function public.tip_open(eid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from events e where e.id = eid and e.type = 'match' and now() < public.kickoff(e)) $$;
create or replace function public.tip_started(eid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from events e where e.id = eid and now() >= public.kickoff(e)) $$;
-- at most 3 jokers per season (July to June)
create or replace function public.tip_jokers() returns trigger language plpgsql security definer set search_path = public as $$
declare d date; s date;
begin
  if not new.joker then return new; end if;
  select date into d from events where id = new.event_id;
  s := make_date(extract(year from d)::int - case when extract(month from d) < 7 then 1 else 0 end, 7, 1);
  if (select count(*) from predictions p join events e on e.id = p.event_id
      where p.user_id = new.user_id and p.joker and p.event_id <> new.event_id and e.date >= s and e.date < s + interval '1 year') >= 3
  then raise exception 'jokers used up'; end if;
  return new;
end $$;
drop trigger if exists predictions_jokers on public.predictions;
create trigger predictions_jokers before insert or update on public.predictions for each row execute function public.tip_jokers();

drop policy if exists tips_read on public.predictions;
create policy tips_read on public.predictions for select using (public.is_club() and (user_id = auth.uid() or public.tip_started(event_id)));
drop policy if exists tips_add on public.predictions;
create policy tips_add on public.predictions for insert with check (user_id = auth.uid() and public.is_club() and public.tip_open(event_id));
drop policy if exists tips_change on public.predictions;
create policy tips_change on public.predictions for update using (user_id = auth.uid() and public.tip_open(event_id)) with check (user_id = auth.uid() and public.tip_open(event_id));
drop policy if exists tips_delete on public.predictions;
create policy tips_delete on public.predictions for delete using (user_id = auth.uid() and public.tip_open(event_id));

drop policy if exists bonus_q_read on public.bonus_questions;
create policy bonus_q_read on public.bonus_questions for select using (public.is_club());
drop policy if exists bonus_q_write on public.bonus_questions;
create policy bonus_q_write on public.bonus_questions for all using (public.is_board()) with check (public.is_board());
create or replace function public.bonus_open(qid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bonus_questions q where q.id = qid and now() < q.closes) $$;
drop policy if exists bonus_a_read on public.bonus_answers;
create policy bonus_a_read on public.bonus_answers for select using (public.is_club() and (user_id = auth.uid() or not public.bonus_open(question_id)));
drop policy if exists bonus_a_own on public.bonus_answers;
create policy bonus_a_own on public.bonus_answers for all using (user_id = auth.uid() and public.bonus_open(question_id))
  with check (user_id = auth.uid() and public.is_club() and public.bonus_open(question_id));

notify pgrst, 'reload schema';

-- (these read tables made further up, so they stay at the end)
-- ---------- what the club tips (no names): win / draw / loss counts for one match, from TTSC's view ----------
create or replace function public.tip_split(e uuid) returns table (w int, d int, l int, n int)
language sql stable security definer set search_path = public as $$
  select count(*) filter (where p.us > p.them)::int, count(*) filter (where p.us = p.them)::int, count(*) filter (where p.us < p.them)::int, count(*)::int
  from predictions p where p.event_id = e and public.is_club() $$;
revoke execute on function public.tip_split(uuid) from public, anon;
grant execute on function public.tip_split(uuid) to authenticated;

-- ---------- team of the week: the best-rated player per position after the rating window has closed ----------
-- Only names and positions come out, never the averages (single ratings and averages stay private).
-- lines = goalkeepers, defenders, midfielders, forwards (from the club's formation); empty places are filled
-- with the next best players who played, whatever their position.
create or replace function public.team_of_week(e uuid, lines int[] default '{1,4,5,1}') returns table (player_id uuid, name text, pos text, slot int)
language sql stable security definer set search_path = public as $$
  with ok as (select 1 from events x where x.id = e and now() >= public.kickoff(x) + interval '3 days' and public.is_club()),
  a as (select r.player_id, avg(r.rating) av, count(*) n from match_ratings r where r.event_id = e group by 1 having count(*) >= 3),
  p as (select a.player_id, pr.name, coalesce(pr.pos, 'MF') pos, a.av, coalesce(ms.goals, 0) g, coalesce(ms.minutes, 0) mins
        from a join profiles pr on pr.id = a.player_id left join match_stats ms on ms.event_id = e and ms.player_id = a.player_id),
  r as (select p.*, row_number() over (partition by p.pos order by p.av desc, p.g desc, p.mins desc) rk,
          case p.pos when 'TW' then lines[1] when 'AB' then lines[2] when 'MF' then lines[3] else lines[4] end cap from p),
  picked as (select r.player_id, r.name, r.pos, r.av from r where r.rk <= r.cap),
  need as (select greatest(0, lines[1] + lines[2] + lines[3] + lines[4] - (select count(*) from picked))::int k),
  extra as (select p.player_id, p.name, 'EX'::text pos, p.av from p where p.player_id not in (select player_id from picked) and p.pos <> 'TW'
            order by p.av desc limit (select k from need)),
  allp as (select * from picked union all select * from extra)
  select allp.player_id, allp.name, allp.pos, (row_number() over (order by case allp.pos when 'TW' then 0 when 'AB' then 1 when 'MF' then 2 when 'EX' then 3 else 4 end, allp.av desc))::int
  from allp where exists (select 1 from ok) $$;
revoke execute on function public.team_of_week(uuid, int[]) from public, anon;
grant execute on function public.team_of_week(uuid, int[]) to authenticated;


-- ideas and bug reports from anyone in the club; only the admin reads them (and the sender his own)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  kind text not null check (kind in ('idea', 'bug')),
  text text not null check (char_length(text) between 1 and 1000),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists feedback_read on public.feedback;
create policy feedback_read on public.feedback for select using (public.is_admin() or user_id = auth.uid());
drop policy if exists feedback_add on public.feedback;
create policy feedback_add on public.feedback for insert with check (public.is_club() and user_id = auth.uid());
drop policy if exists feedback_done on public.feedback;
create policy feedback_done on public.feedback for update using (public.is_admin()) with check (public.is_admin());
grant select, insert, update on public.feedback to authenticated;

-- fixed search path for the role helpers (database security advisor)
alter function public.is_member() set search_path = public;
alter function public.is_club() set search_path = public;
alter function public.is_staff() set search_path = public;
alter function public.is_coach() set search_path = public;
alter function public.is_board() set search_path = public;
alter function public.is_admin() set search_path = public;
alter function public.guard_role() set search_path = public;
alter function public.kickoff(public.events) set search_path = public;
