-- Push notifications: database triggers call the edge function "notify".
-- Applied by .github/workflows/db.yml after schema.sql (needs pg_net; pg_cron for the daily reminder).
-- Safe to run again.

do $$ begin create extension if not exists pg_net; exception when others then raise notice 'pg_net not available: %', sqlerrm; end $$;

-- send one call per statement (adding 4 weekly trainings = one call), never per row
create or replace function public.notify_hook() returns trigger
language plpgsql security definer set search_path = public as $$
declare url text; secret text; rows jsonb;
begin
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return null; end if;
  -- past matches added by the fussball.de import are history, not news
  select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) into rows from new_rows r
  where tg_table_name <> 'events' or (to_jsonb(r) ->> 'date')::date >= current_date;
  if jsonb_array_length(rows) = 0 then return null; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', tg_table_name, 'rows', rows),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
  return null;
exception when others then
  raise warning 'notify_hook: %', sqlerrm;  -- a failed notification must never block saving
  return null;
end $$;

drop trigger if exists messages_notify on public.messages;
create trigger messages_notify after insert on public.messages referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists events_notify on public.events;
create trigger events_notify after insert on public.events referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists notes_notify on public.notes;
create trigger notes_notify after insert on public.notes referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists tasks_notify on public.tasks;
create trigger tasks_notify after insert on public.tasks referencing new table as new_rows for each statement execute function public.notify_hook();

-- the score of a match is in (fussball.de import or typed in): ask everyone who has not rated yet
create or replace function public.notify_rate() returns trigger
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  if old.result_us is not null or new.result_us is null or new.type <> 'match' or not public.rating_open(new.id) then return null; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return null; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'rate', 'rows', jsonb_build_array(to_jsonb(new))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
  return null;
exception when others then
  raise warning 'notify_rate: %', sqlerrm;
  return null;
end $$;
drop trigger if exists events_rate on public.events;
create trigger events_rate after update of result_us on public.events for each row execute function public.notify_rate();

-- Monday morning: last week's winner of the football-IQ league, to the whole club
create or replace function public.notify_iq_week() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text; w record;
begin
  select * into w from public.iq_board(((now() at time zone 'Europe/Berlin')::date - 7 - (extract(isodow from now() at time zone 'Europe/Berlin')::int - 1))) limit 1;
  if w is null then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'iqweek', 'rows', jsonb_build_array(jsonb_build_object('name', w.name, 'points', w.points, 'player_id', w.player_id))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_iq_week() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-iq-week', '0 8 * * 1', 'select public.notify_iq_week()');  -- Monday 09:00 in Buchen (winter)
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;

-- prediction game: every hour, matches kicking off in 23–24 hours → remind everyone who has not tipped yet
create or replace function public.notify_tips() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text; rows jsonb;
begin
  select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) into rows from events e
  where e.type = 'match' and public.kickoff(e) > now() + interval '23 hours' and public.kickoff(e) <= now() + interval '24 hours';
  if jsonb_array_length(rows) = 0 then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'tipremind', 'rows', rows),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_tips() from public, anon, authenticated;
-- Monday: last week's best tipper (only weeks with a played match)
create or replace function public.notify_tip_week() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text; w record; m date;
begin
  m := (now() at time zone 'Europe/Berlin')::date - 7 - (extract(isodow from now() at time zone 'Europe/Berlin')::int - 1);
  select p.user_id, p.name, sum((case when p.us = e.result_us and p.them = e.result_them then 4
      when p.us - p.them = e.result_us - e.result_them then 3
      when sign(p.us - p.them) = sign(e.result_us - e.result_them) then 2 else 0 end) * case when p.joker then 2 else 1 end)::int as points
    into w from predictions p join events e on e.id = p.event_id
    where e.result_us is not null and e.date between m and m + 6 group by 1, 2 order by 3 desc limit 1;
  if w is null or w.points = 0 then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'tipweek', 'rows', jsonb_build_array(jsonb_build_object('name', w.name, 'points', w.points, 'player_id', w.user_id))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_tip_week() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-tips', '5 * * * *', 'select public.notify_tips()');
  perform cron.schedule('ttsc-tip-week', '5 8 * * 1', 'select public.notify_tip_week()');  -- Monday 09:05 in Buchen (winter)
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;

-- daily reminder for unanswered trainings and matches in the next two days
create or replace function public.notify_reminders() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'reminders'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_reminders() from public, anon, authenticated;

do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-reminders', '0 16 * * *', 'select public.notify_reminders()');  -- 17:00 in Buchen (winter), 18:00 (summer)
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;

-- live score: every 2 minutes while a TTSC match with a fussball.de id runs (10 min before kick-off to 2 h 40 after),
-- the notify function reads the fussball.de ticker. Nothing is called when no match is on.
create or replace function public.notify_live() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text; rows jsonb;
begin
  select jsonb_agg(jsonb_build_object('id', e.id, 'fb_id', e.fb_id, 'home', e.home, 'opponent', e.opponent, 'live', e.live, 'result_us', e.result_us)) into rows
    from events e where e.type = 'match' and e.fb_id is not null
     and now() between public.kickoff(e) - interval '10 minutes' and public.kickoff(e) + interval '160 minutes'
     and (e.result_us is null or coalesce(e.live->>'phase', '') <> 'end');
  if rows is null then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'live', 'rows', rows),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret), timeout_milliseconds := 20000);
exception when others then
  raise warning 'notify_live: %', sqlerrm;
end $$;
revoke execute on function public.notify_live() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-live', '*/2 * * * *', 'select public.notify_live()');
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;

-- season awards announced by the admin (app_config 'awards'): one push to the whole club
create or replace function public.notify_awards() returns trigger
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  if new.key <> 'awards' or (tg_op = 'UPDATE' and old.value is not distinct from new.value) then return null; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return null; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'awards', 'rows', jsonb_build_array(new.value::jsonb)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
  return null;
exception when others then
  raise warning 'notify_awards: %', sqlerrm;
  return null;
end $$;
drop trigger if exists config_awards on public.app_config;
create trigger config_awards after insert or update on public.app_config for each row execute function public.notify_awards();

-- stories: a new one tells the club, a report tells the admin; expired ones are removed every hour (photo and row)
drop trigger if exists stories_notify on public.stories;
create trigger stories_notify after insert on public.stories referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists story_reports_notify on public.story_reports;
create trigger story_reports_notify after insert on public.story_reports referencing new table as new_rows for each statement execute function public.notify_hook();
create or replace function public.story_clean() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  if not exists (select 1 from stories where expires_at <= now()) then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'storyclean'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
exception when others then raise warning 'story_clean: %', sqlerrm;
end $$;
revoke execute on function public.story_clean() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-story-clean', '17 * * * *', 'select public.story_clean()');
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;


-- new join requests (someone signed in who was not invited) and ideas/bug reports: a push to the admins
drop trigger if exists profiles_notify on public.profiles;
create trigger profiles_notify after insert on public.profiles referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists feedback_notify on public.feedback;
create trigger feedback_notify after insert on public.feedback referencing new table as new_rows for each statement execute function public.notify_hook();
